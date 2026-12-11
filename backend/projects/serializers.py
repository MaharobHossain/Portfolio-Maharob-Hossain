from rest_framework import serializers

from .models import Project, ProjectGalleryImage, generate_unique_slug


class ProjectGalleryImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectGalleryImage
        fields = ("id", "image_url", "caption", "display_order")


class ProjectSerializer(serializers.ModelSerializer):
    gallery_images = ProjectGalleryImageSerializer(many=True, required=False)

    class Meta:
        model = Project
        fields = (
            "id",
            "title",
            "slug",
            "short_description",
            "full_description",
            "cover_image",
            "video_url",
            "gallery_images",
            "technologies",
            "github_url",
            "live_demo_url",
            "is_featured",
            "show_on_home",
            "is_published",
            "display_order",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_technologies(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Technologies must be a list of strings.")
        cleaned = [str(item).strip() for item in value if str(item).strip()]
        return cleaned

    def validate_slug(self, value):
        if not value:
            return value
        qs = Project.objects.filter(slug=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("A project with this slug already exists.")
        return value

    def create(self, validated_data):
        gallery_data = validated_data.pop("gallery_images", [])
        if not validated_data.get("slug"):
            validated_data["slug"] = generate_unique_slug(Project, validated_data["title"])
        project = Project.objects.create(**validated_data)
        self._sync_gallery(project, gallery_data)
        return project

    def update(self, instance, validated_data):
        gallery_data = validated_data.pop("gallery_images", None)
        for attr, val in validated_data.items():
            setattr(instance, attr, val)
        if not instance.slug:
            instance.slug = generate_unique_slug(Project, instance.title, instance.pk)
        instance.save()
        if gallery_data is not None:
            instance.gallery_images.all().delete()
            self._sync_gallery(instance, gallery_data)
        return instance

    @staticmethod
    def _sync_gallery(project: Project, gallery_data: list[dict]) -> None:
        images = [
            ProjectGalleryImage(
                project=project,
                image_url=item["image_url"],
                caption=item.get("caption", ""),
                display_order=item.get("display_order", idx),
            )
            for idx, item in enumerate(gallery_data)
            if item.get("image_url")
        ]
        if images:
            ProjectGalleryImage.objects.bulk_create(images)
