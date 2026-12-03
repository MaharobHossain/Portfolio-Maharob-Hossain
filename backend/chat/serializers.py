from rest_framework import serializers

from .models import ChatMessage, ChatSession


class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = ("id", "sender", "message", "created_at")
        read_only_fields = fields


class ChatSessionDetailSerializer(serializers.ModelSerializer):
    messages = ChatMessageSerializer(many=True, read_only=True)

    class Meta:
        model = ChatSession
        fields = (
            "id",
            "visitor_name",
            "visitor_email",
            "is_resolved",
            "has_unread_visitor_message",
            "created_at",
            "updated_at",
            "messages",
        )
        read_only_fields = fields


class ChatSessionAdminListSerializer(serializers.ModelSerializer):
    last_message = serializers.SerializerMethodField()
    message_count = serializers.IntegerField(source="messages.count", read_only=True)

    class Meta:
        model = ChatSession
        fields = (
            "id",
            "visitor_name",
            "visitor_email",
            "is_resolved",
            "has_unread_visitor_message",
            "message_count",
            "last_message",
            "created_at",
            "updated_at",
        )

    def get_last_message(self, obj: ChatSession):
        msg = obj.messages.last()
        if not msg:
            return None
        return {
            "sender": msg.sender,
            "message": msg.message,
            "created_at": msg.created_at,
        }


class ChatSessionCreateSerializer(serializers.Serializer):
    visitor_name = serializers.CharField(max_length=120, required=False, allow_blank=True)
    visitor_email = serializers.EmailField(max_length=255, required=False, allow_blank=True)


class ChatVisitorMessageInputSerializer(serializers.Serializer):
    message = serializers.CharField(max_length=2000)
    visitor_name = serializers.CharField(max_length=120, required=False, allow_blank=True)
    visitor_email = serializers.EmailField(max_length=255, required=False, allow_blank=True)

    def validate_message(self, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError("Message cannot be empty.")
        return cleaned


class ChatAdminReplySerializer(serializers.Serializer):
    message = serializers.CharField(max_length=2000)

    def validate_message(self, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError("Reply cannot be empty.")
        return cleaned


class ChatAdminUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatSession
        fields = ("is_resolved", "has_unread_visitor_message")
