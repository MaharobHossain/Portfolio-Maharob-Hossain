from django.db import models


class ResumeDocument(models.Model):
    """Stores the active CV / Resume uploaded from the Admin Dashboard."""

    title = models.CharField(max_length=160, default="Maharob Hossain CV")
    file_url = models.URLField(max_length=700, blank=True)
    local_path = models.CharField(max_length=500, blank=True)
    original_filename = models.CharField(max_length=255, blank=True)
    file_format = models.CharField(max_length=20, blank=True)
    storage = models.CharField(max_length=20, default="local")
    is_active = models.BooleanField(default=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]

    def __str__(self) -> str:
        return f"{self.title} ({self.file_format or 'empty'})"
