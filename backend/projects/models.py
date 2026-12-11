from django.db import models
from django.utils.text import slugify


def generate_unique_slug(model_cls, title: str, instance_pk=None) -> str:
    base_slug = slugify(title) or "item"
    slug = base_slug
    counter = 1
    qs = model_cls.objects.all()
    if instance_pk is not None:
        qs = qs.exclude(pk=instance_pk)
    while qs.filter(slug=slug).exists():
        slug = f"{base_slug}-{counter}"
        counter += 1
    return slug


class Project(models.Model):
    """Portfolio project showcased on the public site and managed via the CMS."""

    title = models.CharField(max_length=180)
    slug = models.SlugField(max_length=200, unique=True, blank=True)
    short_description = models.CharField(max_length=320)
    full_description = models.TextField()
    cover_image = models.URLField(max_length=600, blank=True)
    video_url = models.URLField(max_length=700, blank=True)
    technologies = models.JSONField(default=list, blank=True)
    github_url = models.URLField(max_length=500, blank=True)
    live_demo_url = models.URLField(max_length=500, blank=True)
    is_featured = models.BooleanField(default=False, db_index=True)
    show_on_home = models.BooleanField(default=False, db_index=True)
    is_published = models.BooleanField(default=True, db_index=True)
    display_order = models.PositiveIntegerField(default=0, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "-created_at"]
        indexes = [
            models.Index(fields=["is_published", "display_order"]),
            models.Index(fields=["is_featured", "is_published"]),
            models.Index(fields=["show_on_home", "is_published"]),
        ]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = generate_unique_slug(Project, self.title, self.pk)
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return self.title


class ProjectGalleryImage(models.Model):
    """Additional gallery images belonging to a Project."""

    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name="gallery_images",
    )
    image_url = models.URLField(max_length=600)
    caption = models.CharField(max_length=200, blank=True)
    display_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["display_order", "id"]

    def __str__(self) -> str:
        return f"{self.project.title} — Gallery #{self.id}"
