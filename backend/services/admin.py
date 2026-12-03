from django.contrib import admin

from .models import Service


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ("title", "slug", "is_published", "display_order", "created_at")
    list_filter = ("is_published",)
    search_fields = ("title", "short_description")
    prepopulated_fields = {"slug": ("title",)}
