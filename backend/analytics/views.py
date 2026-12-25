from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminUserOnly

from .services import (
    build_analytics_report,
    record_click_event,
    record_page_view,
    record_session_ping,
)


class TrackPageViewView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        session_id = str(request.data.get("session_id") or "").strip()[:64]
        path = str(request.data.get("path") or "/").strip()[:300]
        referrer = str(request.data.get("referrer") or "").strip()[:500]
        record_page_view(request, session_id=session_id, path=path, referrer=referrer)
        return Response({"ok": True}, status=status.HTTP_202_ACCEPTED)


class TrackClickEventView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        session_id = str(request.data.get("session_id") or "").strip()[:64]
        label = str(request.data.get("label") or "").strip()[:160]
        target_path = str(request.data.get("target_path") or "").strip()[:300]
        record_click_event(request, session_id=session_id, label=label, target_path=target_path)
        return Response({"ok": True}, status=status.HTTP_202_ACCEPTED)


class TrackPingView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        session_id = str(request.data.get("session_id") or "").strip()[:64]
        try:
            elapsed_seconds = int(request.data.get("elapsed_seconds") or 0)
        except (TypeError, ValueError):
            elapsed_seconds = 0
        record_session_ping(request, session_id=session_id, elapsed_seconds=elapsed_seconds)
        return Response({"ok": True}, status=status.HTTP_202_ACCEPTED)


class AnalyticsReportView(APIView):
    permission_classes = [IsAdminUserOnly]

    def get(self, request):
        range_key = str(request.query_params.get("range") or "today").strip().lower()
        if range_key not in {"today", "7d", "month", "year"}:
            range_key = "today"
        report = build_analytics_report(range_key)
        return Response(report, status=status.HTTP_200_OK)
