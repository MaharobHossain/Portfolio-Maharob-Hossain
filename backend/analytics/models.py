from django.db import models
from django.utils import timezone


class VisitorSession(models.Model):
    """Represents a single browsing session on the public portfolio."""

    session_id = models.CharField(max_length=64, unique=True, db_index=True)
    visitor_hash = models.CharField(max_length=64, db_index=True)
    country = models.CharField(max_length=100, default="Unknown")
    city = models.CharField(max_length=100, blank=True, default="")
    device_type = models.CharField(max_length=32, default="Desktop")
    browser = models.CharField(max_length=64, default="Other")
    os = models.CharField(max_length=64, default="Other")
    referrer_source = models.CharField(max_length=160, default="Direct")
    entry_path = models.CharField(max_length=300, default="/")
    page_views_count = models.PositiveIntegerField(default=0)
    duration_seconds = models.PositiveIntegerField(default=0)
    started_at = models.DateTimeField(default=timezone.now, db_index=True)
    last_seen_at = models.DateTimeField(default=timezone.now, db_index=True)

    class Meta:
        ordering = ["-started_at"]
        indexes = [
            models.Index(fields=["started_at", "visitor_hash"]),
        ]

    def __str__(self) -> str:
        return f"{self.country} · {self.device_type} · {self.session_id[:8]}"


class PageView(models.Model):
    """Stores individual page view events on public routes."""

    session = models.ForeignKey(
        VisitorSession,
        related_name="page_views",
        on_delete=models.CASCADE,
    )
    path = models.CharField(max_length=300, db_index=True)
    created_at = models.DateTimeField(default=timezone.now, db_index=True)

    class Meta:
        ordering = ["-created_at"]


class ClickEvent(models.Model):
    """Stores tracked link and button clicks across the public site."""

    session = models.ForeignKey(
        VisitorSession,
        related_name="click_events",
        on_delete=models.CASCADE,
    )
    label = models.CharField(max_length=160)
    target_path = models.CharField(max_length=300, blank=True, default="")
    created_at = models.DateTimeField(default=timezone.now, db_index=True)

    class Meta:
        ordering = ["-created_at"]
