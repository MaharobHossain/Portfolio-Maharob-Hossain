from django.urls import path

from .views import (
    AdminChatReplyView,
    AdminChatSessionDetailView,
    AdminChatSessionListView,
    PublicChatMessageCreateView,
    PublicChatSessionCreateView,
    PublicChatSessionDetailView,
)

urlpatterns = [
    path("chat/sessions/", PublicChatSessionCreateView.as_view(), name="chat-session-create"),
    path("chat/sessions/<uuid:session_id>/", PublicChatSessionDetailView.as_view(), name="chat-session-detail"),
    path("chat/sessions/<uuid:session_id>/messages/", PublicChatMessageCreateView.as_view(), name="chat-message-create"),
    path("chat/admin/sessions/", AdminChatSessionListView.as_view(), name="chat-admin-list"),
    path("chat/admin/sessions/<uuid:session_id>/", AdminChatSessionDetailView.as_view(), name="chat-admin-detail"),
    path("chat/admin/sessions/<uuid:session_id>/reply/", AdminChatReplyView.as_view(), name="chat-admin-reply"),
]
