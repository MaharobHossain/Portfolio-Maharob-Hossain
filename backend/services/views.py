from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import viewsets

from accounts.permissions import IsAdminOrReadOnly, is_portfolio_admin

from .models import Service
from .serializers import ServiceSerializer


class ServiceViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = Service.objects.all()
        user = self.request.user
        include_all = self.request.query_params.get("all") == "true"

        if not (is_portfolio_admin(user) and (include_all or self.action in {"update", "partial_update", "destroy", "retrieve"})):
            queryset = queryset.filter(is_published=True)

        search = self.request.query_params.get("search", "").strip()
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) | Q(short_description__icontains=search)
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
