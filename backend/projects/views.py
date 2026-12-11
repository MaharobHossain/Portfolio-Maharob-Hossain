from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import viewsets

from accounts.permissions import IsAdminOrReadOnly, is_portfolio_admin

from .models import Project
from .serializers import ProjectSerializer


class ProjectViewSet(viewsets.ModelViewSet):
    """
    Publicly lists and retrieves published projects (by id or slug).
    Authenticated admins can view all projects (with ?all=true) and perform CRUD.
    """

    serializer_class = ProjectSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = Project.objects.prefetch_related("gallery_images").all()
        user = self.request.user
        include_all = self.request.query_params.get("all") == "true"

        if not (is_portfolio_admin(user) and (include_all or self.action in {"update", "partial_update", "destroy", "retrieve"})):
            queryset = queryset.filter(is_published=True)

        featured = self.request.query_params.get("featured")
        if featured == "true":
            queryset = queryset.filter(is_featured=True)

        show_on_home = self.request.query_params.get("show_on_home")
        if show_on_home == "true":
            queryset = queryset.filter(show_on_home=True)

        search = self.request.query_params.get("search", "").strip()
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search)
                | Q(short_description__icontains=search)
                | Q(full_description__icontains=search)
            )
        return queryset

    def get_object(self):
        queryset = self.filter_queryset(self.get_queryset())
        lookup_value = self.kwargs.get("pk")
        if lookup_value is not None and str(lookup_value).isdigit():
            obj = get_object_or_404(queryset, pk=int(lookup_value))
        else:
            obj = get_object_or_404(queryset, slug=lookup_value)
        self.check_object_permissions(self.request, obj)
        return obj
