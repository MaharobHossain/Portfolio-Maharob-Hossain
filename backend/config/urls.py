from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def health_check(request):
    return JsonResponse({"status": "ok", "service": "maharob-portfolio-api"})


urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/v1/health/", health_check, name="health-check"),
    path("api/v1/", include("accounts.urls")),
    path("api/v1/", include("projects.urls")),
    path("api/v1/", include("services.urls")),
    path("api/v1/", include("testimonials.urls")),
    path("api/v1/", include("contact.urls")),
    path("api/v1/", include("uploads.urls")),
    path("api/v1/", include("chat.urls")),
    path("api/v1/", include("analytics.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
