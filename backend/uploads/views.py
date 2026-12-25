import mimetypes
import re
from urllib.error import URLError
from urllib.request import Request, urlopen

from django.core.files.storage import default_storage
from django.http import FileResponse, Http404, HttpResponse, HttpResponseRedirect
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
from .services import (
    build_cloudinary_download_url,
    upload_cv_document,
    upload_image,
    upload_video,
)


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

        ext = (doc.file_format or "pdf").lower()
        raw_filename = doc.original_filename or f"Maharob_Hossain_CV.{ext}"
        safe_filename = re.sub(r'["\r\n]+', "", raw_filename).strip() or f"Maharob_Hossain_CV.{ext}"

        if doc.local_path and default_storage.exists(doc.local_path):
            file_handle = default_storage.open(doc.local_path, "rb")
            return FileResponse(file_handle, as_attachment=True, filename=safe_filename)

        signed_url = build_cloudinary_download_url(doc.file_url, ext)
        target_url = signed_url or doc.file_url

        try:
            upstream_req = Request(target_url, headers={"User-Agent": "Portfolio-CV-Downloader/1.0"})
            with urlopen(upstream_req, timeout=15) as upstream_res:
                file_bytes = upstream_res.read()
                content_type = (
                    upstream_res.headers.get_content_type()
                    or mimetypes.guess_type(safe_filename)[0]
                    or "application/octet-stream"
                )
            response = HttpResponse(file_bytes, content_type=content_type)
            response["Content-Disposition"] = f'attachment; filename="{safe_filename}"'
            response["Cache-Control"] = "no-store"
            return response
        except (URLError, TimeoutError, ValueError, OSError):
            return HttpResponseRedirect(target_url)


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
