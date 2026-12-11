import io

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from contact.models import ContactMessage
from projects.models import Project
from services.models import Service
from testimonials.models import Testimonial


def create_test_png_bytes() -> bytes:
    buffer = io.BytesIO()
    image = Image.new("RGB", (10, 10), color=(17, 17, 17))
    image.save(buffer, format="PNG")
    return buffer.getvalue()


class PortfolioApiSecurityAndCrudTests(APITestCase):
    def setUp(self):
        self.admin_password = "StrongTestPassword123!"
        self.admin = User.objects.create_superuser(
            email="admin@example.com",
            password=self.admin_password,
            full_name="Maharob Hossain",
        )
        self.regular_user = User.objects.create_user(
            email="visitor@example.com",
            password="VisitorPassword123!",
            full_name="Visitor User",
            is_admin=False,
        )

    def _login_admin(self) -> str:
        csrf_res = self.client.get("/api/v1/auth/csrf/")
        self.assertEqual(csrf_res.status_code, status.HTTP_200_OK)
        res = self.client.post(
            "/api/v1/auth/login/",
            {"email": self.admin.email, "password": self.admin_password},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("access_token", res.cookies)
        self.assertIn("refresh_token", res.cookies)
        return res.data["csrfToken"]

    def test_non_admin_cannot_login_as_admin(self):
        res = self.client.post(
            "/api/v1/auth/login/",
            {"email": self.regular_user.email, "password": "VisitorPassword123!"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_auth_lifecycle_me_refresh_and_logout(self):
        csrf_token = self._login_admin()

        me_res = self.client.get("/api/v1/auth/me/")
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data["user"]["email"], self.admin.email)

        refresh_res = self.client.post(
            "/api/v1/auth/refresh/",
            {},
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(refresh_res.status_code, status.HTTP_200_OK)

        logout_res = self.client.post(
            "/api/v1/auth/logout/",
            {},
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(logout_res.status_code, status.HTTP_200_OK)

        me_after = self.client.get("/api/v1/auth/me/")
        self.assertEqual(me_after.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_public_only_sees_published_projects_services_and_testimonials(self):
        Project.objects.create(
            title="Public Project",
            short_description="Published project summary",
            full_description="Full published description",
            technologies=["React", "Django"],
            is_published=True,
            is_featured=True,
        )
        Project.objects.create(
            title="Draft Project",
            short_description="Hidden draft summary",
            full_description="Hidden draft description",
            is_published=False,
        )

        Service.objects.create(
            title="Published Service",
            short_description="Published service summary",
            is_published=True,
        )
        Service.objects.create(
            title="Hidden Service",
            short_description="Hidden service summary",
            is_published=False,
        )

        Testimonial.objects.create(
            client_name="Verified Client",
            client_designation="CTO",
            company_name="Acme",
            content="Great collaboration.",
            is_published=True,
        )
        Testimonial.objects.create(
            client_name="Hidden Client",
            client_designation="CEO",
            content="Unpublished review.",
            is_published=False,
        )

        projects_res = self.client.get("/api/v1/projects/")
        self.assertEqual(projects_res.status_code, status.HTTP_200_OK)
        self.assertEqual(projects_res.data["count"], 1)
        self.assertEqual(projects_res.data["results"][0]["title"], "Public Project")

        slug_res = self.client.get("/api/v1/projects/public-project/")
        self.assertEqual(slug_res.status_code, status.HTTP_200_OK)
        self.assertEqual(slug_res.data["title"], "Public Project")

        draft_slug_res = self.client.get("/api/v1/projects/draft-project/")
        self.assertEqual(draft_slug_res.status_code, status.HTTP_404_NOT_FOUND)

        services_res = self.client.get("/api/v1/services/")
        self.assertEqual(services_res.data["count"], 1)

        testimonials_res = self.client.get("/api/v1/testimonials/")
        self.assertEqual(testimonials_res.data["count"], 1)

    def test_unauthenticated_cannot_create_project_or_read_messages(self):
        create_res = self.client.post(
            "/api/v1/projects/",
            {"title": "Hack", "short_description": "x", "full_description": "y"},
            format="json",
        )
        self.assertEqual(create_res.status_code, status.HTTP_401_UNAUTHORIZED)

        msg_res = self.client.get("/api/v1/contact/")
        self.assertEqual(msg_res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_contact_submission_and_admin_management(self):
        bad_res = self.client.post(
            "/api/v1/contact/",
            {"name": "A", "email": "not-an-email", "subject": "Hi", "message": "Short"},
            format="json",
        )
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

        good_res = self.client.post(
            "/api/v1/contact/",
            {
                "name": "Tariqul Islam",
                "email": "tariqul@example.com",
                "subject": "Full-Stack Project Inquiry",
                "message": "Hello Maharob, I would like to discuss a Next.js and Django project.",
            },
            format="json",
        )
        self.assertEqual(good_res.status_code, status.HTTP_201_CREATED)
        msg_id = good_res.data["id"]

        csrf_token = self._login_admin()
        list_res = self.client.get("/api/v1/contact/")
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(list_res.data["count"], 1)

        patch_res = self.client.patch(
            f"/api/v1/contact/{msg_id}/",
            {"is_read": True},
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertTrue(ContactMessage.objects.get(pk=msg_id).is_read)

    def test_admin_project_crud_and_stats(self):
        csrf_token = self._login_admin()
        create_res = self.client.post(
            "/api/v1/projects/",
            {
                "title": "CMS Test Project",
                "short_description": "Testing full CRUD from CMS",
                "full_description": "Detailed CMS project description.",
                "technologies": ["React", "PostgreSQL"],
                "gallery_images": [{"image_url": "https://example.com/1.png", "caption": "Home"}],
                "is_featured": True,
                "show_on_home": True,
                "is_published": False,
                "display_order": 5,
            },
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(create_res.data["show_on_home"])
        project_id = create_res.data["id"]

        all_res = self.client.get("/api/v1/projects/?all=true")
        self.assertEqual(all_res.data["count"], 1)

        update_res = self.client.put(
            f"/api/v1/projects/{project_id}/",
            {
                "title": "CMS Test Project Updated",
                "short_description": "Updated summary",
                "full_description": "Updated description",
                "technologies": ["React", "Django"],
                "is_featured": True,
                "show_on_home": False,
                "is_published": True,
                "display_order": 1,
            },
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(update_res.status_code, status.HTTP_200_OK)
        self.assertTrue(update_res.data["is_published"])
        self.assertFalse(update_res.data["show_on_home"])

        home_res = self.client.get("/api/v1/projects/?show_on_home=true")
        self.assertEqual(home_res.data["count"], 0)

        stats_res = self.client.get("/api/v1/admin/stats/")
        self.assertEqual(stats_res.status_code, status.HTTP_200_OK)
        self.assertEqual(stats_res.data["published_projects"], 1)

        del_res = self.client.delete(
            f"/api/v1/projects/{project_id}/",
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(del_res.status_code, status.HTTP_204_NO_CONTENT)

    @override_settings(CLOUDINARY_CLOUD_NAME="", CLOUDINARY_API_KEY="", CLOUDINARY_API_SECRET="")
    def test_image_upload_validation(self):
        csrf_token = self._login_admin()

        bad_file = SimpleUploadedFile("not_image.png", b"not actually an image", content_type="image/png")
        bad_res = self.client.post(
            "/api/v1/uploads/image/",
            {"file": bad_file, "folder": "projects"},
            format="multipart",
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

        valid_file = SimpleUploadedFile("pixel.png", create_test_png_bytes(), content_type="image/png")
        good_res = self.client.post(
            "/api/v1/uploads/image/",
            {"file": valid_file, "folder": "projects"},
            format="multipart",
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(good_res.status_code, status.HTTP_201_CREATED)
        self.assertIn("url", good_res.data)
        self.assertEqual(good_res.data["storage"], "local")

    def test_django_ai_chat_and_admin_manual_reply(self):
        Project.objects.create(
            title="SnapCart",
            short_description="Full-stack multi-vendor e-commerce marketplace.",
            full_description="Built with Next.js, NestJS, PostgreSQL.",
            technologies=["Next.js", "NestJS", "PostgreSQL"],
            is_published=True,
        )

        create_session_res = self.client.post(
            "/api/v1/chat/sessions/",
            {"visitor_name": "Arif", "visitor_email": "arif@example.com"},
            format="json",
        )
        self.assertEqual(create_session_res.status_code, status.HTTP_201_CREATED)
        session_id = create_session_res.data["id"]
        self.assertEqual(len(create_session_res.data["messages"]), 1)

        msg_res = self.client.post(
            f"/api/v1/chat/sessions/{session_id}/messages/",
            {"message": "Tell me about SnapCart and Maharob's Shopify skills"},
            format="json",
        )
        self.assertEqual(msg_res.status_code, status.HTTP_201_CREATED)
        self.assertIn("SnapCart", msg_res.data["ai_reply"]["message"])
        self.assertIn("Shopify", msg_res.data["ai_reply"]["message"])

        # Unauthenticated user cannot access admin chat list
        unauth_admin_res = self.client.get("/api/v1/chat/admin/sessions/")
        self.assertEqual(unauth_admin_res.status_code, status.HTTP_401_UNAUTHORIZED)

        csrf_token = self._login_admin()
        list_res = self.client.get("/api/v1/chat/admin/sessions/")
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(list_res.data), 1)

        reply_res = self.client.post(
            f"/api/v1/chat/admin/sessions/{session_id}/reply/",
            {"message": "Hi Arif! Happy to discuss your Shopify project directly."},
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(reply_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(reply_res.data["sender"], "admin")

        visitor_poll_res = self.client.get(f"/api/v1/chat/sessions/{session_id}/")
        self.assertEqual(visitor_poll_res.status_code, status.HTTP_200_OK)
        senders = [m["sender"] for m in visitor_poll_res.data["messages"]]
        self.assertEqual(senders, ["ai", "visitor", "ai", "admin"])

    @override_settings(CLOUDINARY_CLOUD_NAME="", CLOUDINARY_API_KEY="", CLOUDINARY_API_SECRET="")
    def test_cv_upload_download_and_delete(self):
        # Empty state before upload
        empty_res = self.client.get("/api/v1/cv/")
        self.assertEqual(empty_res.status_code, status.HTTP_200_OK)
        self.assertFalse(empty_res.data["has_cv"])

        csrf_token = self._login_admin()

        # Upload PNG CV
        png_cv = SimpleUploadedFile("maharob_cv.png", create_test_png_bytes(), content_type="image/png")
        png_res = self.client.post(
            "/api/v1/cv/upload/",
            {"file": png_cv, "title": "Maharob Resume PNG"},
            format="multipart",
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(png_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(png_res.data["has_cv"])
        self.assertEqual(png_res.data["file_format"], "PNG")

        # Replace with PDF CV
        pdf_cv = SimpleUploadedFile("maharob_cv.pdf", b"%PDF-1.4\n%test\n", content_type="application/pdf")
        pdf_res = self.client.post(
            "/api/v1/cv/upload/",
            {"file": pdf_cv, "title": "Maharob Resume PDF"},
            format="multipart",
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(pdf_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(pdf_res.data["file_format"], "PDF")

        # Public download works
        dl_res = self.client.get("/api/v1/cv/download/")
        self.assertEqual(dl_res.status_code, status.HTTP_200_OK)
        self.assertIn("attachment", dl_res.get("Content-Disposition", ""))

        # Delete resets to empty
        del_res = self.client.delete("/api/v1/cv/remove/", HTTP_X_CSRFTOKEN=csrf_token)
        self.assertEqual(del_res.status_code, status.HTTP_204_NO_CONTENT)
        after_res = self.client.get("/api/v1/cv/")
        self.assertFalse(after_res.data["has_cv"])

    @override_settings(CLOUDINARY_CLOUD_NAME="", CLOUDINARY_API_KEY="", CLOUDINARY_API_SECRET="")
    def test_video_upload_and_project_video_url(self):
        csrf_token = self._login_admin()

        bad_video = SimpleUploadedFile("fake.mp4", b"not a real video", content_type="video/mp4")
        bad_res = self.client.post(
            "/api/v1/uploads/video/",
            {"file": bad_video, "folder": "projects"},
            format="multipart",
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

        valid_mp4 = SimpleUploadedFile(
            "demo.mp4",
            b"\x00\x00\x00\x18ftypmp42\x00\x00\x00\x00mp42isom",
            content_type="video/mp4",
        )
        good_res = self.client.post(
            "/api/v1/uploads/video/",
            {"file": valid_mp4, "folder": "projects"},
            format="multipart",
            HTTP_X_CSRFTOKEN=csrf_token,
            HTTP_HOST="127.0.0.1:8000",
        )
        self.assertEqual(good_res.status_code, status.HTTP_201_CREATED)
        self.assertIn("url", good_res.data)

        proj_res = self.client.post(
            "/api/v1/projects/",
            {
                "title": "Screen Recorded Store",
                "short_description": "Store with video preview",
                "full_description": "Detailed store notes.",
                "video_url": good_res.data["url"],
                "is_published": True,
                "show_on_home": True,
            },
            format="json",
            HTTP_X_CSRFTOKEN=csrf_token,
        )
        self.assertEqual(proj_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(proj_res.data["video_url"], good_res.data["url"])


