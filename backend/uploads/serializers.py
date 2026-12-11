from rest_framework import serializers

from .models import ResumeDocument


class ImageUploadSerializer(serializers.Serializer):
    file = serializers.ImageField(required=True)
    folder = serializers.ChoiceField(
        choices=["projects", "services", "testimonials", "general"],
        default="general",
        required=False,
    )


class VideoUploadSerializer(serializers.Serializer):
    file = serializers.FileField(required=True)
    folder = serializers.ChoiceField(
        choices=["projects", "services", "testimonials", "general"],
        default="projects",
        required=False,
    )


class ResumeUploadSerializer(serializers.Serializer):
    file = serializers.FileField(required=True)
    title = serializers.CharField(max_length=160, required=False, default="Maharob Hossain CV")


class ResumeDocumentSerializer(serializers.ModelSerializer):
    has_cv = serializers.SerializerMethodField()

    class Meta:
        model = ResumeDocument
        fields = (
            "has_cv",
            "title",
            "file_url",
            "original_filename",
            "file_format",
            "storage",
            "updated_at",
        )

    def get_has_cv(self, obj: ResumeDocument) -> bool:
        return bool(obj.file_url and obj.is_active)
