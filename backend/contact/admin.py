from django.contrib import admin

from .models import ContactMessage


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ("subject", "name", "email", "is_read", "email_sent", "created_at")
    list_filter = ("is_read", "email_sent")
    search_fields = ("name", "email", "subject", "message")
