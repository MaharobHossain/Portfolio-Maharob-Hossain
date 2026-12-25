from io import BytesIO
from unittest.mock import MagicMock, patch

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from .models import ResumeDocument
from .services import build_cloudinary_download_url, upload_cv_document


class ResumeCloudinaryTests(TestCase):
    @override_settings(
        CLOUDINARY_CLOUD_NAME="demo_cloud",
        CLOUDINARY_API_KEY="123456",
        CLOUDINARY_API_SECRET="secret_key",
    )
    def test_build_signed_download_url_handles_image_and_raw_pdfs(self):
        image_pdf = "https://res.cloudinary.com/demo_cloud/image/upload/v1798184312/maharob-portfolio/cv/uhhiuad2mvcciy4bxbdo.pdf"
        signed_image_pdf = build_cloudinary_download_url(image_pdf, "pdf")
        self.assertIsNotNone(signed_image_pdf)
        self.assertIn("/image/download?", signed_image_pdf)
        self.assertIn("format=pdf", signed_image_pdf)
        self.assertIn("maharob-portfolio%2Fcv%2Fuhhiuad2mvcciy4bxbdo", signed_image_pdf)

        raw_pdf = "https://res.cloudinary.com/demo_cloud/raw/upload/v1798184312/maharob-portfolio/cv/sample123.pdf"
        signed_raw_pdf = build_cloudinary_download_url(raw_pdf, "pdf")
        self.assertIsNotNone(signed_raw_pdf)
        self.assertIn("/raw/download?", signed_raw_pdf)
        self.assertIn("maharob-portfolio%2Fcv%2Fsample123.pdf", signed_raw_pdf)

    @override_settings(
        CLOUDINARY_CLOUD_NAME="demo_cloud",
        CLOUDINARY_API_KEY="123456",
        CLOUDINARY_API_SECRET="secret_key",
    )
    @patch("uploads.services.cloudinary.uploader.upload")
    def test_upload_cv_document_uses_raw_for_pdf(self, mock_upload):
        mock_upload.return_value = {
            "secure_url": "https://res.cloudinary.com/demo_cloud/raw/upload/v1/maharob-portfolio/cv/abc.pdf"
        }
        pdf_file = SimpleUploadedFile(
            "Maharob_Resume.pdf",
            b"%PDF-1.4 sample content",
            content_type="application/pdf",
        )
        result = upload_cv_document(pdf_file)
        self.assertEqual(result["file_format"], "PDF")
        self.assertEqual(mock_upload.call_args.kwargs["resource_type"], "raw")
        self.assertTrue(mock_upload.call_args.kwargs["public_id"].endswith(".pdf"))

    @override_settings(
        CLOUDINARY_CLOUD_NAME="demo_cloud",
        CLOUDINARY_API_KEY="123456",
        CLOUDINARY_API_SECRET="secret_key",
    )
    @patch("uploads.views.urlopen")
    def test_resume_download_streams_with_original_filename(self, mock_urlopen):
        ResumeDocument.objects.create(
            title="Maharob Hossain CV",
            file_url="https://res.cloudinary.com/demo_cloud/image/upload/v1798184312/maharob-portfolio/cv/uhhiuad2mvcciy4bxbdo.pdf",
            original_filename="Maharob_Hossain_Full_Stack_Developer_Resume.pdf",
            file_format="PDF",
            storage="cloudinary",
            is_active=True,
        )

        fake_headers = MagicMock()
        fake_headers.get_content_type.return_value = "application/pdf"
        fake_response = BytesIO(b"%PDF-1.4 streamed")
        fake_response.headers = fake_headers
        fake_cm = MagicMock()
        fake_cm.__enter__.return_value = fake_response
        fake_cm.__exit__.return_value = False
        mock_urlopen.return_value = fake_cm

        client = APIClient()
        response = client.get("/api/v1/cv/download/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "application/pdf")
        self.assertIn(
            'filename="Maharob_Hossain_Full_Stack_Developer_Resume.pdf"',
            response["Content-Disposition"],
        )
        self.assertEqual(response.content, b"%PDF-1.4 streamed")
