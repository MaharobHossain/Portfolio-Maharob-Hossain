from django.contrib import admin

from .models import ResumeDocument


@admin.register(ResumeDocument)
class ResumeDocumentAdmin(admin.ModelAdmin):
    list_display = ("title", "original_filename", "file_format", "storage", "is_active", "updated_at")
    list_filter = ("is_active", "file_format", "storage")
