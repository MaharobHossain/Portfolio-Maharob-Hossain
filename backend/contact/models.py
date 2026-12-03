from django.db import models


class ContactMessage(models.Model):
    """Visitor inquiry submitted from the public contact form."""

    name = models.CharField(max_length=120)
    email = models.EmailField(max_length=255)
    subject = models.CharField(max_length=200)
    message = models.TextField()
    is_read = models.BooleanField(default=False, db_index=True)
    email_sent = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["is_read", "-created_at"]),
        ]

    def __str__(self) -> str:
        return f"{self.subject} — {self.name} ({self.email})"
