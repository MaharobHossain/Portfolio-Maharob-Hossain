import calendar
import hashlib
import ipaddress
import json
import re
from collections import defaultdict
from datetime import datetime, timedelta
from urllib.parse import urlparse
from urllib.request import Request, urlopen

from django.core.cache import cache
from django.db.models import Avg, Count, F
from django.utils import timezone

from .models import ClickEvent, PageView, VisitorSession

COUNTRY_NAMES = {
    "BD": "Bangladesh",
    "US": "United States",
    "GB": "United Kingdom",
    "UK": "United Kingdom",
    "CA": "Canada",
    "AU": "Australia",
    "IN": "India",
    "PK": "Pakistan",
    "DE": "Germany",
    "FR": "France",
    "NL": "Netherlands",
    "SG": "Singapore",
    "AE": "United Arab Emirates",
    "SA": "Saudi Arabia",
    "MY": "Malaysia",
    "JP": "Japan",
    "BR": "Brazil",
    "IT": "Italy",
    "ES": "Spain",
    "SE": "Sweden",
}

BOT_REGEX = re.compile(
    r"(bot|crawl|spider|slurp|bingpreview|lighthouse|pingdom|uptime|headlesschrome|curl|wget|python-requests)",
    re.I,
)


def is_bot_request(request) -> bool:
    ua = request.META.get("HTTP_USER_AGENT", "")
    return not ua or bool(BOT_REGEX.search(ua))


def get_client_ip(request) -> str:
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return (request.META.get("REMOTE_ADDR") or "").strip()


def compute_visitor_hash(ip: str, user_agent: str) -> str:
    raw = f"{ip}|{user_agent}".encode("utf-8", errors="ignore")
    return hashlib.sha256(raw).hexdigest()


def parse_user_agent(ua: str) -> tuple[str, str, str]:
    """Return (device_type, browser, os_name) from User-Agent header."""
    lower = (ua or "").lower()

    if any(tok in lower for tok in ("ipad", "tablet", "playbook", "silk")):
        device_type = "Tablet"
    elif any(tok in lower for tok in ("mobile", "iphone", "ipod", "android", "blackberry", "opera mini")):
        device_type = "Mobile"
    else:
        device_type = "Desktop"

    if "edg/" in lower or "edge/" in lower:
        browser = "Edge"
    elif "opr/" in lower or "opera" in lower:
        browser = "Opera"
    elif "chrome/" in lower and "chromium" not in lower:
        browser = "Chrome"
    elif "firefox/" in lower:
        browser = "Firefox"
    elif "safari/" in lower and "chrome/" not in lower:
        browser = "Safari"
    else:
        browser = "Other"

    if "iphone" in lower or "ipad" in lower or "ipod" in lower:
        os_name = "iOS"
    elif "android" in lower:
        os_name = "Android"
    elif "windows" in lower:
        os_name = "Windows"
    elif "mac os" in lower or "macintosh" in lower:
        os_name = "macOS"
    elif "linux" in lower:
        os_name = "Linux"
    else:
        os_name = "Other"

    return device_type, browser, os_name


def normalize_referrer(referrer: str, current_host: str = "") -> str:
    raw = (referrer or "").strip()
    if not raw:
        return "Direct"
    try:
        parsed = urlparse(raw)
        host = (parsed.netloc or "").lower()
        if host.startswith("www."):
            host = host[4:]
        if not host or (current_host and host == current_host.lower().lstrip("www.")):
            return "Direct"
        return host[:150]
    except Exception:
        return "Direct"


def _is_private_ip(ip_str: str) -> bool:
    if not ip_str:
        return True
    try:
        addr = ipaddress.ip_address(ip_str)
        return addr.is_private or addr.is_loopback or addr.is_reserved
    except ValueError:
        return True


def resolve_geo_location(request, ip: str, visitor_hash: str) -> tuple[str, str]:
    """Resolve visitor (country, city) via CDN headers, cache, or lightweight IP lookup."""
    header_country = (
        request.META.get("HTTP_CF_IPCOUNTRY")
        or request.META.get("HTTP_X_VERCEL_IP_COUNTRY")
        or request.META.get("HTTP_X_COUNTRY_CODE")
        or ""
    ).strip().upper()
    header_city = (
        request.META.get("HTTP_CF_IPCITY")
        or request.META.get("HTTP_X_VERCEL_IP_CITY")
        or ""
    ).strip()

    if header_country and header_country not in {"XX", "T1"}:
        country = COUNTRY_NAMES.get(header_country, header_country)
        return country[:100], header_city[:100]

    if _is_private_ip(ip):
        return "Localhost", ""

    cache_key = f"geo_ip:{ip}"
    cached = cache.get(cache_key)
    if isinstance(cached, tuple) and len(cached) == 2:
        return cached

    prior = (
        VisitorSession.objects.filter(visitor_hash=visitor_hash)
        .exclude(country__in=["", "Unknown", "Localhost"])
        .values_list("country", "city")
        .first()
    )
    if prior:
        cache.set(cache_key, prior, timeout=60 * 60 * 24)
        return prior

    try:
        req = Request(
            f"https://ipwho.is/{ip}?fields=success,country,city",
            headers={"User-Agent": "Portfolio-Analytics/1.0"},
        )
        with urlopen(req, timeout=1.5) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
        if payload.get("success") and payload.get("country"):
            result = (str(payload["country"])[:100], str(payload.get("city") or "")[:100])
            cache.set(cache_key, result, timeout=60 * 60 * 24)
            return result
    except Exception:
        pass

    return "Unknown", ""


def record_page_view(request, session_id: str, path: str, referrer: str = "") -> VisitorSession | None:
    if is_bot_request(request) or not session_id or not path:
        return None

    clean_path = "/" + path.strip().lstrip("/")
    if len(clean_path) > 1:
        clean_path = clean_path.rstrip("/")
    clean_path = clean_path[:300]

    now = timezone.now()
    ip = get_client_ip(request)
    ua = request.META.get("HTTP_USER_AGENT", "")
    visitor_hash = compute_visitor_hash(ip, ua)

    session = VisitorSession.objects.filter(session_id=session_id).first()
    if session is None:
        device_type, browser, os_name = parse_user_agent(ua)
        country, city = resolve_geo_location(request, ip, visitor_hash)
        ref_source = normalize_referrer(referrer, request.get_host())
        session = VisitorSession.objects.create(
            session_id=session_id,
            visitor_hash=visitor_hash,
            country=country,
            city=city,
            device_type=device_type,
            browser=browser,
            os=os_name,
            referrer_source=ref_source,
            entry_path=clean_path,
            page_views_count=1,
            started_at=now,
            last_seen_at=now,
        )
    else:
        VisitorSession.objects.filter(pk=session.pk).update(
            page_views_count=F("page_views_count") + 1,
            last_seen_at=now,
        )

    PageView.objects.create(session=session, path=clean_path, created_at=now)
    return session


def record_click_event(request, session_id: str, label: str, target_path: str = "") -> None:
    if is_bot_request(request) or not session_id or not label:
        return

    session = VisitorSession.objects.filter(session_id=session_id).first()
    if session is None:
        session = record_page_view(request, session_id=session_id, path="/")
    if session is None:
        return

    now = timezone.now()
    VisitorSession.objects.filter(pk=session.pk).update(last_seen_at=now)
    ClickEvent.objects.create(
        session=session,
        label=label.strip()[:160],
        target_path=(target_path or "").strip()[:300],
        created_at=now,
    )


def record_session_ping(request, session_id: str, elapsed_seconds: int = 0) -> None:
    if is_bot_request(request) or not session_id:
        return
    session = VisitorSession.objects.filter(session_id=session_id).first()
    if session is None:
        return

    now = timezone.now()
    computed = max(0, int((now - session.started_at).total_seconds()))
    safe_duration = min(max(session.duration_seconds, elapsed_seconds, computed), 60 * 60 * 4)
    VisitorSession.objects.filter(pk=session.pk).update(
        last_seen_at=now,
        duration_seconds=safe_duration,
    )


def _get_range_bounds(range_key: str) -> tuple[str, datetime, datetime]:
    now_local = timezone.localtime()
    today_start = now_local.replace(hour=0, minute=0, second=0, microsecond=0)

    if range_key == "7d":
        return "7d", today_start - timedelta(days=6), now_local
    if range_key == "month":
        return "month", today_start.replace(day=1), now_local
    if range_key == "year":
        return "year", today_start.replace(month=1, day=1), now_local
    return "today", today_start, now_local


def _build_time_series(
    range_key: str,
    start_local: datetime,
    now_local: datetime,
    sessions,
    page_views,
) -> list[dict]:
    session_buckets: dict[str, set[str]] = defaultdict(set)
    view_buckets: dict[str, int] = defaultdict(int)

    if range_key == "today":
        keys = [f"{h:02d}" for h in range(24)]
        labels = {
            f"{h:02d}": (
                "12 AM" if h == 0 else f"{h} AM" if h < 12 else "12 PM" if h == 12 else f"{h - 12} PM"
            )
            for h in range(24)
        }
        full_labels = {
            f"{h:02d}": f"Today · {labels[f'{h:02d}']}"
            for h in range(24)
        }
        key_fn = lambda dt: timezone.localtime(dt).strftime("%H")
    elif range_key == "year":
        year = now_local.year
        keys = [f"{year}-{m:02d}" for m in range(1, 13)]
        labels = {f"{year}-{m:02d}": calendar.month_abbr[m] for m in range(1, 13)}
        full_labels = {f"{year}-{m:02d}": f"{calendar.month_name[m]} {year}" for m in range(1, 13)}
        key_fn = lambda dt: timezone.localtime(dt).strftime("%Y-%m")
    else:
        num_days = (now_local.date() - start_local.date()).days + 1
        keys = []
        labels = {}
        full_labels = {}
        for i in range(max(1, num_days)):
            day_dt = start_local + timedelta(days=i)
            key = day_dt.strftime("%Y-%m-%d")
            keys.append(key)
            labels[key] = f"{day_dt.strftime('%b')} {day_dt.day}"
            full_labels[key] = day_dt.strftime("%b %d, %Y")
        key_fn = lambda dt: timezone.localtime(dt).strftime("%Y-%m-%d")

    for s in sessions:
        k = key_fn(s.started_at)
        session_buckets[k].add(s.visitor_hash)

    for pv in page_views:
        k = key_fn(pv.created_at)
        view_buckets[k] += 1

    series = []
    for k in keys:
        series.append(
            {
                "key": k,
                "label": labels[k],
                "full_label": full_labels[k],
                "visitors": len(session_buckets.get(k, set())),
                "page_views": view_buckets.get(k, 0),
            }
        )
    return series


def build_analytics_report(range_key: str = "today") -> dict:
    normalized_range, start_local, now_local = _get_range_bounds(range_key)
    end_utc = now_local + timedelta(seconds=1)

    sessions_qs = VisitorSession.objects.filter(started_at__gte=start_local, started_at__lte=end_utc)
    views_qs = PageView.objects.filter(created_at__gte=start_local, created_at__lte=end_utc).select_related("session")
    clicks_qs = ClickEvent.objects.filter(created_at__gte=start_local, created_at__lte=end_utc)

    online_cutoff = timezone.now() - timedelta(minutes=5)
    online_now = (
        VisitorSession.objects.filter(last_seen_at__gte=online_cutoff)
        .values("visitor_hash")
        .distinct()
        .count()
    )

    sessions_list = list(sessions_qs)
    views_list = list(views_qs)

    unique_visitors = {s.visitor_hash for s in sessions_list}
    total_visitors = len(unique_visitors)
    prior_hashes = set(
        VisitorSession.objects.filter(started_at__lt=start_local, visitor_hash__in=unique_visitors)
        .values_list("visitor_hash", flat=True)
        .distinct()
    ) if unique_visitors else set()
    new_visitors = max(0, total_visitors - len(prior_hashes))

    total_visits = len(sessions_list)
    total_page_views = len(views_list)
    total_clicks = clicks_qs.count()

    avg_duration = sessions_qs.aggregate(avg=Avg("duration_seconds"))["avg"] or 0
    bounce_sessions = sum(1 for s in sessions_list if s.page_views_count <= 1)
    bounce_rate = round((bounce_sessions / total_visits) * 100) if total_visits > 0 else 0

    # Breakdowns
    page_counts: dict[str, int] = defaultdict(int)
    page_visitors: dict[str, set[str]] = defaultdict(set)
    for pv in views_list:
        page_counts[pv.path] += 1
        page_visitors[pv.path].add(pv.session.visitor_hash)

    most_viewed_pages = sorted(
        [
            {"path": path, "views": count, "visitors": len(page_visitors[path])}
            for path, count in page_counts.items()
        ],
        key=lambda item: (-item["views"], -item["visitors"], item["path"]),
    )[:10]

    clicked_rows = (
        clicks_qs.values("label", "target_path")
        .annotate(clicks=Count("id"))
        .order_by("-clicks", "label")[:10]
    )
    most_clicked = [
        {"label": row["label"], "target_path": row["target_path"] or "/", "clicks": row["clicks"]}
        for row in clicked_rows
    ]

    # Unique visitors per dimension
    source_visitors: dict[str, set[str]] = defaultdict(set)
    location_visitors: dict[str, set[str]] = defaultdict(set)
    device_visitors: dict[str, set[str]] = defaultdict(set)
    browser_visitors: dict[str, set[str]] = defaultdict(set)
    os_visitors: dict[str, set[str]] = defaultdict(set)

    for s in sessions_list:
        source_visitors[s.referrer_source or "Direct"].add(s.visitor_hash)
        location_visitors[s.country or "Unknown"].add(s.visitor_hash)
        device_visitors[s.device_type or "Desktop"].add(s.visitor_hash)
        browser_visitors[s.browser or "Other"].add(s.visitor_hash)
        os_visitors[s.os or "Other"].add(s.visitor_hash)

    traffic_sources = sorted(
        [{"name": k, "visitors": len(v)} for k, v in source_visitors.items()],
        key=lambda x: (-x["visitors"], x["name"]),
    )[:10]

    locations = sorted(
        [{"name": k, "visitors": len(v)} for k, v in location_visitors.items()],
        key=lambda x: (-x["visitors"], x["name"]),
    )[:10]

    devices = sorted(
        [{"name": k, "visitors": len(v)} for k, v in device_visitors.items()],
        key=lambda x: (-x["visitors"], x["name"]),
    )

    browsers_and_systems = sorted(
        [{"name": k, "kind": "Browser", "visitors": len(v)} for k, v in browser_visitors.items()]
        + [{"name": k, "kind": "Operating system", "visitors": len(v)} for k, v in os_visitors.items()],
        key=lambda x: (-x["visitors"], x["kind"], x["name"]),
    )[:10]

    return {
        "range": normalized_range,
        "summary": {
            "online_now": online_now,
            "visitors": total_visitors,
            "new_visitors": new_visitors,
            "page_views": total_page_views,
            "visits": total_visits,
            "clicks": total_clicks,
            "avg_visit_seconds": round(avg_duration),
            "bounce_rate": bounce_rate,
        },
        "visitors_over_time": _build_time_series(
            normalized_range, start_local, now_local, sessions_list, views_list
        ),
        "most_viewed_pages": most_viewed_pages,
        "most_clicked": most_clicked,
        "traffic_sources": traffic_sources,
        "locations": locations,
        "devices": devices,
        "browsers_and_systems": browsers_and_systems,
    }
