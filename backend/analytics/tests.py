from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

User = get_user_model()


class AnalyticsApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            email="admin@example.com",
            full_name="Admin User",
            password="StrongPassword!123",
            is_admin=True,
            is_staff=True,
        )

    def test_report_requires_admin_auth(self):
        res = self.client.get("/api/v1/analytics/report/?range=today")
        self.assertEqual(res.status_code, 401)

    def test_public_tracking_and_admin_report_aggregations(self):
        mobile_headers = {
            "HTTP_USER_AGENT": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1",
            "HTTP_CF_IPCOUNTRY": "BD",
        }
        desktop_headers = {
            "HTTP_USER_AGENT": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36",
            "HTTP_CF_IPCOUNTRY": "US",
        }

        res1 = self.client.post(
            "/api/v1/analytics/track/pageview/",
            {"session_id": "sess-1", "path": "/", "referrer": "https://m.facebook.com/post"},
            format="json",
            **mobile_headers,
        )
        self.assertEqual(res1.status_code, 202)

        res2 = self.client.post(
            "/api/v1/analytics/track/pageview/",
            {"session_id": "sess-1", "path": "/projects"},
            format="json",
            **mobile_headers,
        )
        self.assertEqual(res2.status_code, 202)

        self.client.post(
            "/api/v1/analytics/track/click/",
            {"session_id": "sess-1", "label": "Explore Projects", "target_path": "/projects"},
            format="json",
            **mobile_headers,
        )

        self.client.post(
            "/api/v1/analytics/track/ping/",
            {"session_id": "sess-1", "elapsed_seconds": 45},
            format="json",
            **mobile_headers,
        )

        self.client.post(
            "/api/v1/analytics/track/pageview/",
            {"session_id": "sess-2", "path": "/", "referrer": ""},
            format="json",
            **desktop_headers,
        )

        self.client.force_authenticate(user=self.admin)

        for range_key, expected_buckets in [("today", 24), ("7d", 7), ("year", 12)]:
            report_res = self.client.get(f"/api/v1/analytics/report/?range={range_key}")
            self.assertEqual(report_res.status_code, 200)
            data = report_res.data
            self.assertEqual(data["range"], range_key)
            self.assertEqual(data["summary"]["visitors"], 2)
            self.assertEqual(data["summary"]["page_views"], 3)
            self.assertEqual(data["summary"]["clicks"], 1)
            self.assertEqual(data["summary"]["bounce_rate"], 50)
            self.assertEqual(len(data["visitors_over_time"]), expected_buckets)

            device_names = {d["name"]: d["visitors"] for d in data["devices"]}
            self.assertEqual(device_names.get("Mobile"), 1)
            self.assertEqual(device_names.get("Desktop"), 1)

            location_names = {loc["name"]: loc["visitors"] for loc in data["locations"]}
            self.assertEqual(location_names.get("Bangladesh"), 1)
            self.assertEqual(location_names.get("United States"), 1)

            source_names = {src["name"]: src["visitors"] for src in data["traffic_sources"]}
            self.assertEqual(source_names.get("m.facebook.com"), 1)
            self.assertEqual(source_names.get("Direct"), 1)
