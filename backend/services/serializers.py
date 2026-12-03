from rest_framework import serializers

from projects.models import generate_unique_slug

from .models import Service


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = (
            "id",
            "title",
            "slug",
            "short_description",
            "full_description",
            "icon_or_image",
            "features",
            "is_published",
            "display_order",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_features(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError("Features must be a list of strings.")
        return [str(item).strip() for item in value if str(item).strip()]

    def validate_slug(self, value):
        if not value:
            return value
        qs = Service.objects.filter(slug=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("A service with this slug already exists.")
        return value

    def create(self, validated_data):
        if not validated_data.get("slug"):
            validated_data["slug"] = generate_unique_slug(Service, validated_data["title"])
        return super().create(validated_data)
