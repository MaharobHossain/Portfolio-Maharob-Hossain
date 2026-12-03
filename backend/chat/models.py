import uuid

from django.db import models


class ChatSession(models.Model):
    """Represents a visitor chat conversation with the built-in AI and/or Admin."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    visitor_name = models.CharField(max_length=120, blank=True, default="Visitor")
    visitor_email = models.EmailField(max_length=255, blank=True)
    is_resolved = models.BooleanField(default=False, db_index=True)
    has_unread_visitor_message = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]
        indexes = [
            models.Index(fields=["has_unread_visitor_message", "-updated_at"]),
        ]

    def __str__(self) -> str:
        return f"Chat with {self.visitor_name or 'Visitor'} ({self.id})"


class ChatMessage(models.Model):
    """Individual message within a ChatSession (from visitor, AI, or admin)."""

    class Sender(models.TextChoices):
        VISITOR = "visitor", "Visitor"
        AI = "ai", "Django AI"
        ADMIN = "admin", "Maharob (Admin)"

    session = models.ForeignKey(
        ChatSession,
        on_delete=models.CASCADE,
        related_name="messages",
    )
    sender = models.CharField(max_length=20, choices=Sender.choices, db_index=True)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at", "id"]

    def __str__(self) -> str:
        return f"[{self.sender}] {self.message[:50]}"
