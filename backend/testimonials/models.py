from django.db import models


class Testimonial(models.Model):
    """Client testimonial managed by the portfolio admin."""

    client_name = models.CharField(max_length=120)
    client_designation = models.CharField(max_length=120)
    company_name = models.CharField(max_length=140, blank=True)
    content = models.TextField()
    profile_image = models.URLField(max_length=600, blank=True)
    is_published = models.BooleanField(default=True, db_index=True)
    display_order = models.PositiveIntegerField(default=0, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "-created_at"]
        indexes = [
            models.Index(fields=["is_published", "display_order"]),
        ]

    def __str__(self) -> str:
        return f"{self.client_name} ({self.company_name or self.client_designation})"
