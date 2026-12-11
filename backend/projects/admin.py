from django.contrib import admin

from .models import Project, ProjectGalleryImage


class ProjectGalleryInline(admin.TabularInline):
    model = ProjectGalleryImage
    extra = 1


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("title", "slug", "is_featured", "show_on_home", "is_published", "display_order", "created_at")
    list_filter = ("is_featured", "show_on_home", "is_published")
    search_fields = ("title", "short_description")
    prepopulated_fields = {"slug": ("title",)}
    inlines = [ProjectGalleryInline]
