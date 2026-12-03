from django.db import models

from projects.models import generate_unique_slug


class Service(models.Model):
    """Developer service offered on the public portfolio and managed via CMS."""

    title = models.CharField(max_length=160)
    slug = models.SlugField(max_length=180, unique=True, blank=True)
    short_description = models.CharField(max_length=320)
    full_description = models.TextField(blank=True)
    icon_or_image = models.CharField(max_length=600, blank=True)
    features = models.JSONField(default=list, blank=True)
    is_published = models.BooleanField(default=True, db_index=True)
    display_order = models.PositiveIntegerField(default=0, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "-created_at"]
        indexes = [
            models.Index(fields=["is_published", "display_order"]),
        ]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(Service, self.title, self.pk)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.title
