from django.contrib import admin

from .models import Testimonial


@admin.register(Testimonial)
class TestimonialAdmin(admin.ModelAdmin):
    list_display = ("client_name", "client_designation", "company_name", "is_published", "display_order")
    list_filter = ("is_published",)
    search_fields = ("client_name", "company_name", "content")
