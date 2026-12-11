from django.core.files.storage import default_storage
from django.http import FileResponse, Http404, HttpResponseRedirect
from rest_framework import status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminUserOnly

from .models import ResumeDocument
from .serializers import (
    ImageUploadSerializer,
    ResumeDocumentSerializer,
    ResumeUploadSerializer,
    VideoUploadSerializer,
)
from .services import upload_cv_document, upload_image, upload_video


class ImageUploadView(APIView):
    permission_classes = [IsAdminUserOnly]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        serializer = ImageUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        uploaded_file = serializer.validated_data["file"]
        folder = serializer.validated_data.get("folder", "general")
        result = upload_image(uploaded_file, folder=folder, request=request)
        return Response(result, status=status.HTTP_201_CREATED)


class VideoUploadView(APIView):
    permission_classes = [IsAdminUserOnly]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        serializer = VideoUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        uploaded_file = serializer.validated_data["file"]
        folder = serializer.validated_data.get("folder", "projects")
        result = upload_video(uploaded_file, folder=folder, request=request)
        return Response(result, status=status.HTTP_201_CREATED)


class ResumeDetailView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        doc = ResumeDocument.objects.filter(is_active=True).first()
        if not doc or not doc.file_url:
            return Response(
                {
                    "has_cv": False,
                    "title": "",
                    "file_url": "",
                    "original_filename": "",
                    "file_format": "",
                    "storage": "",
                    "updated_at": None,
                },
                status=status.HTTP_200_OK,
            )
        return Response(ResumeDocumentSerializer(doc).data, status=status.HTTP_200_OK)


class ResumeDownloadView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        doc = ResumeDocument.objects.filter(is_active=True).first()
        if not doc or not doc.file_url:
            raise Http404("CV has not been uploaded yet.")

        if doc.local_path and default_storage.exists(doc.local_path):
            file_handle = default_storage.open(doc.local_path, "rb")
            filename = doc.original_filename or f"Maharob_Hossain_CV.{doc.file_format.lower() or 'pdf'}"
            return FileResponse(file_handle, as_attachment=True, filename=filename)

        return HttpResponseRedirect(doc.file_url)


class ResumeUploadView(APIView):
    permission_classes = [IsAdminUserOnly]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        serializer = ResumeUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        uploaded_file = serializer.validated_data["file"]
        title = (serializer.validated_data.get("title") or "Maharob Hossain CV").strip()

        uploaded_meta = upload_cv_document(uploaded_file, request=request)
        ResumeDocument.objects.filter(is_active=True).update(is_active=False)

        doc = ResumeDocument.objects.create(
            title=title,
            file_url=uploaded_meta["file_url"],
            local_path=uploaded_meta["local_path"],
            original_filename=uploaded_meta["original_filename"],
            file_format=uploaded_meta["file_format"],
            storage=uploaded_meta["storage"],
            is_active=True,
        )
        return Response(ResumeDocumentSerializer(doc).data, status=status.HTTP_201_CREATED)


class ResumeDeleteView(APIView):
    permission_classes = [IsAdminUserOnly]

    def delete(self, request):
        active_docs = ResumeDocument.objects.filter(is_active=True)
        for doc in active_docs:
            if doc.local_path and default_storage.exists(doc.local_path):
                default_storage.delete(doc.local_path)
        active_docs.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
