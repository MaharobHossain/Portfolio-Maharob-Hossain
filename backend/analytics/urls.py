from django.urls import path

from .views import (
    AnalyticsReportView,
    TrackClickEventView,
    TrackPageViewView,
    TrackPingView,
)

urlpatterns = [
    path("analytics/track/pageview/", TrackPageViewView.as_view(), name="analytics-track-pageview"),
    path("analytics/track/click/", TrackClickEventView.as_view(), name="analytics-track-click"),
    path("analytics/track/ping/", TrackPingView.as_view(), name="analytics-track-ping"),
    path("analytics/report/", AnalyticsReportView.as_view(), name="analytics-report"),
]
