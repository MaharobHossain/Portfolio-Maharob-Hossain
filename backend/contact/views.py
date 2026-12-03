import logging

from django.conf import settings
from django.core.mail import send_mail
from rest_framework import mixins, viewsets
from rest_framework.permissions import AllowAny

from accounts.permissions import IsAdminUserOnly

from .models import ContactMessage
from .serializers import ContactMessageAdminSerializer, ContactMessageCreateSerializer

logger = logging.getLogger(__name__)


class ContactMessageViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    """
    Public endpoint allows POST /api/v1/contact/ to submit inquiries,
    saving them to the database and sending an email notification.
    Only authenticated admin users can list, read, mark read/unread, or delete messages.
    """

    queryset = ContactMessage.objects.all()

    def get_permissions(self):
        if self.action == "create":
            return [AllowAny()]
        return [IsAdminUserOnly()]

    def get_authenticators(self):
        if self.request and self.request.method == "POST":
            return []
        return super().get_authenticators()

    def get_serializer_class(self):
        if self.action == "create":
            return ContactMessageCreateSerializer
        return ContactMessageAdminSerializer

    def perform_create(self, serializer):
        instance = serializer.save()
        recipient = getattr(settings, "CONTACT_RECIPIENT_EMAIL", "").strip()
        if not recipient:
            return
        try:
            body = (
                f"New portfolio inquiry received:\n\n"
                f"Name: {instance.name}\n"
                f"Email: {instance.email}\n"
                f"Subject: {instance.subject}\n\n"
                f"Message:\n{instance.message}\n"
            )
            sent_count = send_mail(
                subject=f"[Portfolio Contact] {instance.subject}",
                message=body,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[recipient],
                fail_silently=False,
            )
            if sent_count > 0:
                instance.email_sent = True
                instance.save(update_fields=["email_sent"])
        except Exception:
            logger.exception("Failed to send contact email notification for message #%s", instance.id)
