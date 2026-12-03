from rest_framework import viewsets

from accounts.permissions import IsAdminOrReadOnly, is_portfolio_admin

from .models import Testimonial
from .serializers import TestimonialSerializer


class TestimonialViewSet(viewsets.ModelViewSet):
    serializer_class = TestimonialSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = Testimonial.objects.all()
        user = self.request.user
        include_all = self.request.query_params.get("all") == "true"

        if not (is_portfolio_admin(user) and (include_all or self.action in {"update", "partial_update", "destroy", "retrieve"})):
            queryset = queryset.filter(is_published=True)
        return queryset
