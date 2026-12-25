from django.contrib import admin

from .models import ClickEvent, PageView, VisitorSession


@admin.register(VisitorSession)
class VisitorSessionAdmin(admin.ModelAdmin):
    list_display = (
        "session_id",
        "country",
        "device_type",
        "browser",
        "os",
        "referrer_source",
        "page_views_count",
        "started_at",
    )
    list_filter = ("device_type", "country", "browser", "os")
    search_fields = ("session_id", "country", "referrer_source", "entry_path")


@admin.register(PageView)
class PageViewAdmin(admin.ModelAdmin):
    list_display = ("path", "session", "created_at")
    search_fields = ("path",)


@admin.register(ClickEvent)
class ClickEventAdmin(admin.ModelAdmin):
    list_display = ("label", "target_path", "session", "created_at")
    search_fields = ("label", "target_path")
