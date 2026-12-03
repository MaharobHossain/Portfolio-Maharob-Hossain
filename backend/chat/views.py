from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminUserOnly

from .ai_engine import generate_ai_reply
from .models import ChatMessage, ChatSession
from .serializers import (
    ChatAdminReplySerializer,
    ChatAdminUpdateSerializer,
    ChatMessageSerializer,
    ChatSessionAdminListSerializer,
    ChatSessionCreateSerializer,
    ChatSessionDetailSerializer,
    ChatVisitorMessageInputSerializer,
)


class PublicChatSessionCreateView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = ChatSessionCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        name = (serializer.validated_data.get("visitor_name") or "").strip() or "Visitor"
        email = (serializer.validated_data.get("visitor_email") or "").strip()

        session = ChatSession.objects.create(visitor_name=name, visitor_email=email)
        ChatMessage.objects.create(
            session=session,
            sender=ChatMessage.Sender.AI,
            message=(
                "Hi! I'm Maharob Hossain's portfolio AI assistant. Ask me anything about "
                "his skills, projects, services, experience, or availability — and Maharob "
                "can also reply to this conversation directly from his dashboard."
            ),
        )
        return Response(ChatSessionDetailSerializer(session).data, status=status.HTTP_201_CREATED)


class PublicChatSessionDetailView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request, session_id):
        session = get_object_or_404(ChatSession.objects.prefetch_related("messages"), pk=session_id)
        return Response(ChatSessionDetailSerializer(session).data, status=status.HTTP_200_OK)


class PublicChatMessageCreateView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request, session_id):
        session = get_object_or_404(ChatSession, pk=session_id)
        serializer = ChatVisitorMessageInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        text = serializer.validated_data["message"]
        visitor_name = (serializer.validated_data.get("visitor_name") or "").strip()
        visitor_email = (serializer.validated_data.get("visitor_email") or "").strip()

        update_fields = ["has_unread_visitor_message", "is_resolved", "updated_at"]
        if visitor_name:
            session.visitor_name = visitor_name
            update_fields.append("visitor_name")
        if visitor_email:
            session.visitor_email = visitor_email
            update_fields.append("visitor_email")

        visitor_msg = ChatMessage.objects.create(
            session=session,
            sender=ChatMessage.Sender.VISITOR,
            message=text,
        )

        ai_text = generate_ai_reply(text)
        ai_msg = ChatMessage.objects.create(
            session=session,
            sender=ChatMessage.Sender.AI,
            message=ai_text,
        )

        session.has_unread_visitor_message = True
        session.is_resolved = False
        session.save(update_fields=update_fields)

        return Response(
            {
                "visitor_message": ChatMessageSerializer(visitor_msg).data,
                "ai_reply": ChatMessageSerializer(ai_msg).data,
            },
            status=status.HTTP_201_CREATED,
        )


class AdminChatSessionListView(APIView):
    permission_classes = [IsAdminUserOnly]

    def get(self, request):
        sessions = ChatSession.objects.prefetch_related("messages").all()
        return Response(
            ChatSessionAdminListSerializer(sessions, many=True).data,
            status=status.HTTP_200_OK,
        )


class AdminChatSessionDetailView(APIView):
    permission_classes = [IsAdminUserOnly]

    def get(self, request, session_id):
        session = get_object_or_404(ChatSession.objects.prefetch_related("messages"), pk=session_id)
        if session.has_unread_visitor_message:
            session.has_unread_visitor_message = False
            session.save(update_fields=["has_unread_visitor_message"])
        return Response(ChatSessionDetailSerializer(session).data, status=status.HTTP_200_OK)

    def patch(self, request, session_id):
        session = get_object_or_404(ChatSession, pk=session_id)
        serializer = ChatAdminUpdateSerializer(session, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(ChatSessionDetailSerializer(session).data, status=status.HTTP_200_OK)

    def delete(self, request, session_id):
        session = get_object_or_404(ChatSession, pk=session_id)
        session.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminChatReplyView(APIView):
    permission_classes = [IsAdminUserOnly]

    def post(self, request, session_id):
        session = get_object_or_404(ChatSession, pk=session_id)
        serializer = ChatAdminReplySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        admin_msg = ChatMessage.objects.create(
            session=session,
            sender=ChatMessage.Sender.ADMIN,
            message=serializer.validated_data["message"],
        )
        session.has_unread_visitor_message = False
        session.save(update_fields=["has_unread_visitor_message", "updated_at"])

        return Response(ChatMessageSerializer(admin_msg).data, status=status.HTTP_201_CREATED)
