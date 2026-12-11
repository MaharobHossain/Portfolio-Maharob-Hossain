from django.urls import path

from .views import (
    ImageUploadView,
    ResumeDeleteView,
    ResumeDetailView,
    ResumeDownloadView,
    ResumeUploadView,
    VideoUploadView,
)

urlpatterns = [
    path("uploads/image/", ImageUploadView.as_view(), name="image-upload"),
    path("uploads/video/", VideoUploadView.as_view(), name="video-upload"),
    path("cv/", ResumeDetailView.as_view(), name="cv-detail"),
    path("cv/download/", ResumeDownloadView.as_view(), name="cv-download"),
    path("cv/upload/", ResumeUploadView.as_view(), name="cv-upload"),
    path("cv/remove/", ResumeDeleteView.as_view(), name="cv-remove"),
]
