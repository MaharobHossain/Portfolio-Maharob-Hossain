from django.contrib import admin

from .models import ChatMessage, ChatSession


class ChatMessageInline(admin.TabularInline):
    model = ChatMessage
    extra = 0
    readonly_fields = ("sender", "message", "created_at")


@admin.register(ChatSession)
class ChatSessionAdmin(admin.ModelAdmin):
    list_display = ("id", "visitor_name", "visitor_email", "has_unread_visitor_message", "is_resolved", "updated_at")
    list_filter = ("has_unread_visitor_message", "is_resolved")
    inlines = [ChatMessageInline]
