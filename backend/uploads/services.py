import os
import uuid
from pathlib import Path

import cloudinary
import cloudinary.uploader
from django.conf import settings
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from PIL import Image, UnidentifiedImageError
from rest_framework.exceptions import ValidationError

ALLOWED_UPLOAD_FOLDERS = {"projects", "services", "testimonials", "general"}

FORMAT_EXTENSION_MAP = {
    "JPEG": ".jpg",
    "PNG": ".png",
    "WEBP": ".webp",
    "GIF": ".gif",
}

ALLOWED_CV_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg", ".webp", ".doc", ".docx"}
MAX_CV_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB


def is_cloudinary_configured() -> bool:
    return bool(
        settings.CLOUDINARY_CLOUD_NAME
        and settings.CLOUDINARY_API_KEY
        and settings.CLOUDINARY_API_SECRET
    )


def validate_image_file(uploaded_file) -> str:
    """Validate uploaded image size, integrity, and allowed format via Pillow."""
    if uploaded_file is None:
        raise ValidationError({"file": "No image file was provided."})

    if uploaded_file.size > settings.MAX_UPLOAD_SIZE_BYTES:
        max_mb = settings.MAX_UPLOAD_SIZE_BYTES // (1024 * 1024)
        raise ValidationError({"file": f"Image size cannot exceed {max_mb} MB."})

    try:
        uploaded_file.seek(0)
        with Image.open(uploaded_file) as img:
            img_format = (img.format or "").upper()
            img.verify()
        uploaded_file.seek(0)
    except (UnidentifiedImageError, OSError, ValueError):
        raise ValidationError({"file": "Invalid or corrupted image file."})

    if img_format not in settings.ALLOWED_IMAGE_FORMATS:
        allowed = ", ".join(sorted(settings.ALLOWED_IMAGE_FORMATS))
        raise ValidationError({"file": f"Unsupported image format. Allowed formats: {allowed}."})

    return FORMAT_EXTENSION_MAP[img_format]


def validate_cv_file(uploaded_file) -> tuple[str, str]:
    """
    Validate CV upload (PDF, PNG, JPG, JPEG, WEBP, DOC, DOCX) up to 10 MB
    using both extension checks and file magic bytes / Pillow verification.
    """
    if uploaded_file is None:
        raise ValidationError({"file": "No CV file was provided."})

    if uploaded_file.size > MAX_CV_SIZE_BYTES:
        raise ValidationError({"file": "CV file size cannot exceed 10 MB."})

    raw_name = os.path.basename(uploaded_file.name or "resume")
    ext = Path(raw_name).suffix.lower()
    if ext not in ALLOWED_CV_EXTENSIONS:
        raise ValidationError(
            {"file": "Unsupported CV format. Allowed: PDF, PNG, JPG, WEBP, DOC, DOCX."}
        )

    uploaded_file.seek(0)
    header = uploaded_file.read(16)
    uploaded_file.seek(0)

    if ext == ".pdf":
        if not header.startswith(b"%PDF-"):
            raise ValidationError({"file": "Invalid PDF file."})
    elif ext in {".png", ".jpg", ".jpeg", ".webp"}:
        try:
            with Image.open(uploaded_file) as img:
                img.verify()
            uploaded_file.seek(0)
        except (UnidentifiedImageError, OSError, ValueError):
            raise ValidationError({"file": "Invalid or corrupted image file."})
    elif ext == ".docx":
        if not header.startswith(b"PK\x03\x04"):
            raise ValidationError({"file": "Invalid DOCX file."})
    elif ext == ".doc":
        if not header.startswith(b"\xd0\xcf\x11\xe0"):
            raise ValidationError({"file": "Invalid DOC file."})

    return ext, raw_name


def upload_image(uploaded_file, folder: str, request=None) -> dict:
    """Upload validated image to Cloudinary if configured, or local media storage in dev."""
    safe_folder = folder if folder in ALLOWED_UPLOAD_FOLDERS else "general"
    ext = validate_image_file(uploaded_file)

    if is_cloudinary_configured():
        cloudinary.config(
            cloud_name=settings.CLOUDINARY_CLOUD_NAME,
            api_key=settings.CLOUDINARY_API_KEY,
            api_secret=settings.CLOUDINARY_API_SECRET,
            secure=True,
        )
        result = cloudinary.uploader.upload(
            uploaded_file,
            folder=f"maharob-portfolio/{safe_folder}",
            resource_type="image",
            unique_filename=True,
        )
        return {
            "url": result["secure_url"],
            "public_id": result.get("public_id", ""),
            "storage": "cloudinary",
        }

    filename = f"uploads/{safe_folder}/{uuid.uuid4().hex}{ext}"
    saved_path = default_storage.save(filename, ContentFile(uploaded_file.read()))
    relative_url = f"{settings.MEDIA_URL.rstrip('/')}/{saved_path}"
    full_url = request.build_absolute_uri(relative_url) if request is not None else relative_url
    return {
        "url": full_url,
        "public_id": saved_path,
        "storage": "local",
    }


def upload_cv_document(uploaded_file, request=None) -> dict:
    """Upload validated CV file (PDF, PNG, JPG, WEBP, DOC, DOCX) to Cloudinary or local media."""
    ext, original_filename = validate_cv_file(uploaded_file)
    file_format = ext.lstrip(".").upper()

    if is_cloudinary_configured():
        cloudinary.config(
            cloud_name=settings.CLOUDINARY_CLOUD_NAME,
            api_key=settings.CLOUDINARY_API_KEY,
            api_secret=settings.CLOUDINARY_API_SECRET,
            secure=True,
        )
        result = cloudinary.uploader.upload(
            uploaded_file,
            folder="maharob-portfolio/cv",
            resource_type="auto",
            unique_filename=True,
        )
        return {
            "file_url": result["secure_url"],
            "local_path": "",
            "original_filename": original_filename,
            "file_format": file_format,
            "storage": "cloudinary",
        }

    filename = f"uploads/cv/{uuid.uuid4().hex}{ext}"
    saved_path = default_storage.save(filename, ContentFile(uploaded_file.read()))
    relative_url = f"{settings.MEDIA_URL.rstrip('/')}/{saved_path}"
    full_url = request.build_absolute_uri(relative_url) if request is not None else relative_url
    return {
        "file_url": full_url,
        "local_path": saved_path,
        "original_filename": original_filename,
        "file_format": file_format,
        "storage": "local",
    }
