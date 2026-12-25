import io
import os
import re
import uuid
from pathlib import Path
from urllib.parse import unquote

import cloudinary
import cloudinary.uploader
import cloudinary.utils
from django.conf import settings
from django.core.files.base import ContentFile
from django.core.files.storage import default_storage
from PIL import Image, UnidentifiedImageError
from rest_framework.exceptions import ValidationError

# Allow tall full-page website screenshots without triggering Pillow decompression limits
Image.MAX_IMAGE_PIXELS = 250_000_000

ALLOWED_UPLOAD_FOLDERS = {"projects", "services", "testimonials", "general"}

FORMAT_EXTENSION_MAP = {
    "JPEG": ".jpg",
    "PNG": ".png",
    "WEBP": ".webp",
    "GIF": ".gif",
}

ALLOWED_CV_EXTENSIONS = {".pdf", ".png", ".jpg", ".jpeg", ".webp", ".doc", ".docx"}
MAX_CV_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB
CLOUDINARY_MAX_IMAGE_BYTES = 9_500_000  # Keep safely under Cloudinary 10 MB free-tier image limit


def is_cloudinary_configured() -> bool:
    return bool(
        settings.CLOUDINARY_CLOUD_NAME
        and settings.CLOUDINARY_API_KEY
        and settings.CLOUDINARY_API_SECRET
    )


def _read_uploaded_bytes(uploaded_file) -> bytes:
    uploaded_file.seek(0)
    data = uploaded_file.read()
    uploaded_file.seek(0)
    return data


def validate_image_bytes(raw_bytes: bytes) -> str:
    """Validate image bytes, integrity, and allowed format via Pillow."""
    if not raw_bytes:
        raise ValidationError({"file": "No image file was provided."})

    if len(raw_bytes) > settings.MAX_UPLOAD_SIZE_BYTES:
        max_mb = settings.MAX_UPLOAD_SIZE_BYTES // (1024 * 1024)
        raise ValidationError({"file": f"Image size cannot exceed {max_mb} MB."})

    try:
        with Image.open(io.BytesIO(raw_bytes)) as img:
            img_format = (img.format or "").upper()
            img.verify()
    except (UnidentifiedImageError, OSError, ValueError):
        raise ValidationError({"file": "Invalid or corrupted image file."})

    if img_format not in settings.ALLOWED_IMAGE_FORMATS:
        allowed = ", ".join(sorted(settings.ALLOWED_IMAGE_FORMATS))
        raise ValidationError({"file": f"Unsupported image format. Allowed formats: {allowed}."})

    return img_format


def _optimize_large_image_for_cloudinary(raw_bytes: bytes, img_format: str) -> bytes:
    """Compress oversized full-page screenshots cleanly so Cloudinary upload succeeds."""
    if len(raw_bytes) <= CLOUDINARY_MAX_IMAGE_BYTES:
        return raw_bytes

    try:
        with Image.open(io.BytesIO(raw_bytes)) as img:
            # Convert to WEBP (supports transparency & very tall screenshots with high clarity)
            if img.mode not in ("RGB", "RGBA"):
                img = img.convert("RGBA" if "A" in img.getbands() else "RGB")

            for quality in (88, 78, 68):
                buf = io.BytesIO()
                img.save(buf, format="WEBP", quality=quality, method=4)
                compressed = buf.getvalue()
                if len(compressed) <= CLOUDINARY_MAX_IMAGE_BYTES:
                    return compressed

            # If still above limit due to huge pixel height, scale down slightly
            w, h = img.size
            scale = 0.75
            resized = img.resize((max(1, int(w * scale)), max(1, int(h * scale))), Image.Resampling.LANCZOS)
            buf = io.BytesIO()
            resized.save(buf, format="WEBP", quality=75, method=4)
            return buf.getvalue()
    except Exception:
        return raw_bytes


def validate_video_file(uploaded_file) -> str:
    """Validate uploaded video size, extension, and container signature."""
    if uploaded_file is None:
        raise ValidationError({"file": "No video file was provided."})

    if uploaded_file.size > settings.MAX_VIDEO_SIZE_BYTES:
        max_mb = settings.MAX_VIDEO_SIZE_BYTES // (1024 * 1024)
        raise ValidationError({"file": f"Video size cannot exceed {max_mb} MB."})

    raw_name = os.path.basename(uploaded_file.name or "video.mp4")
    ext = Path(raw_name).suffix.lower()
    if ext not in settings.ALLOWED_VIDEO_EXTENSIONS:
        raise ValidationError(
            {"file": "Unsupported video format. Allowed formats: MP4, WEBM, MOV, M4V."}
        )

    uploaded_file.seek(0)
    header = uploaded_file.read(32)
    uploaded_file.seek(0)

    if ext in {".mp4", ".mov", ".m4v"}:
        if b"ftyp" not in header and b"moov" not in header and b"mdat" not in header:
            raise ValidationError({"file": "Invalid MP4/MOV video file."})
    elif ext == ".webm":
        if not header.startswith(b"\x1a\x45\xdf\xa3"):
            raise ValidationError({"file": "Invalid WEBM video file."})

    return ext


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

    raw_bytes = _read_uploaded_bytes(uploaded_file)
    header = raw_bytes[:16]

    if ext == ".pdf":
        if not header.startswith(b"%PDF-"):
            raise ValidationError({"file": "Invalid PDF file."})
    elif ext in {".png", ".jpg", ".jpeg", ".webp"}:
        try:
            with Image.open(io.BytesIO(raw_bytes)) as img:
                img.verify()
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
    if uploaded_file is None:
        raise ValidationError({"file": "No image file was provided."})

    raw_bytes = _read_uploaded_bytes(uploaded_file)
    img_format = validate_image_bytes(raw_bytes)
    ext = FORMAT_EXTENSION_MAP[img_format]

    if is_cloudinary_configured():
        cloudinary.config(
            cloud_name=settings.CLOUDINARY_CLOUD_NAME,
            api_key=settings.CLOUDINARY_API_KEY,
            api_secret=settings.CLOUDINARY_API_SECRET,
            secure=True,
        )
        payload_bytes = _optimize_large_image_for_cloudinary(raw_bytes, img_format)
        try:
            result = cloudinary.uploader.upload(
                io.BytesIO(payload_bytes),
                folder=f"maharob-portfolio/{safe_folder}",
                resource_type="image",
                unique_filename=True,
            )
        except Exception as exc:
            raise ValidationError({"file": f"Cloud image upload failed: {exc}"})
        return {
            "url": result["secure_url"],
            "public_id": result.get("public_id", ""),
            "storage": "cloudinary",
        }

    filename = f"uploads/{safe_folder}/{uuid.uuid4().hex}{ext}"
    saved_path = default_storage.save(filename, ContentFile(raw_bytes))
    relative_url = f"{settings.MEDIA_URL.rstrip('/')}/{saved_path}"
    full_url = request.build_absolute_uri(relative_url) if request is not None else relative_url
    return {
        "url": full_url,
        "public_id": saved_path,
        "storage": "local",
    }


def upload_video(uploaded_file, folder: str = "projects", request=None) -> dict:
    """Upload validated video to Cloudinary if configured, or local media storage in dev."""
    safe_folder = folder if folder in ALLOWED_UPLOAD_FOLDERS else "projects"
    ext = validate_video_file(uploaded_file)
    raw_bytes = _read_uploaded_bytes(uploaded_file)

    if is_cloudinary_configured():
        cloudinary.config(
            cloud_name=settings.CLOUDINARY_CLOUD_NAME,
            api_key=settings.CLOUDINARY_API_KEY,
            api_secret=settings.CLOUDINARY_API_SECRET,
            secure=True,
        )
        try:
            if len(raw_bytes) <= 20 * 1024 * 1024:
                result = cloudinary.uploader.upload(
                    io.BytesIO(raw_bytes),
                    folder=f"maharob-portfolio/{safe_folder}/videos",
                    resource_type="video",
                    unique_filename=True,
                )
            else:
                result = cloudinary.uploader.upload_large(
                    io.BytesIO(raw_bytes),
                    filename=f"video{ext}",
                    folder=f"maharob-portfolio/{safe_folder}/videos",
                    resource_type="video",
                    unique_filename=True,
                )
        except Exception as exc:
            raise ValidationError({"file": f"Cloud video upload failed: {exc}"})
        return {
            "url": result["secure_url"],
            "public_id": result.get("public_id", ""),
            "storage": "cloudinary",
        }

    filename = f"uploads/{safe_folder}/videos/{uuid.uuid4().hex}{ext}"
    saved_path = default_storage.save(filename, ContentFile(raw_bytes))
    relative_url = f"{settings.MEDIA_URL.rstrip('/')}/{saved_path}"
    full_url = request.build_absolute_uri(relative_url) if request is not None else relative_url
    return {
        "url": full_url,
        "public_id": saved_path,
        "storage": "local",
    }


def build_cloudinary_download_url(file_url: str, fallback_format: str = "") -> str | None:
    """
    Generate a signed Cloudinary download URL so PDFs stored under either
    /image/upload/ or /raw/upload/ download reliably without public ACL 401 blocks.
    """
    if not file_url or not is_cloudinary_configured():
        return None

    match = re.match(
        r"^https?://res\.cloudinary\.com/[^/]+/(image|raw|video)/upload/(?:v\d+/)?([^?#]+)",
        file_url.strip(),
    )
    if not match:
        return None

    resource_type = match.group(1)
    asset_path = unquote(match.group(2))

    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )

    if resource_type == "raw":
        public_id = asset_path
        fmt = ""
    else:
        stem, dot, ext = asset_path.rpartition(".")
        if dot and ext:
            public_id = stem
            fmt = ext.lower()
        else:
            public_id = asset_path
            fmt = (fallback_format or "").strip().lower()

    return cloudinary.utils.private_download_url(
        public_id,
        fmt,
        resource_type=resource_type,
        type="upload",
        attachment=True,
    )


def upload_cv_document(uploaded_file, request=None) -> dict:
    """Upload validated CV file (PDF, PNG, JPG, WEBP, DOC, DOCX) to Cloudinary or local media."""
    ext, original_filename = validate_cv_file(uploaded_file)
    file_format = ext.lstrip(".").upper()
    raw_bytes = _read_uploaded_bytes(uploaded_file)

    if is_cloudinary_configured():
        cloudinary.config(
            cloud_name=settings.CLOUDINARY_CLOUD_NAME,
            api_key=settings.CLOUDINARY_API_KEY,
            api_secret=settings.CLOUDINARY_API_SECRET,
            secure=True,
        )
        # Upload PDF/DOC/DOCX as 'raw' so Cloudinary never blocks delivery with PDF ACL errors
        is_image = ext in {".png", ".jpg", ".jpeg", ".webp"}
        upload_kwargs = {
            "folder": "maharob-portfolio/cv",
            "resource_type": "image" if is_image else "raw",
            "unique_filename": True,
        }
        if not is_image:
            upload_kwargs["public_id"] = f"{uuid.uuid4().hex}{ext}"

        try:
            result = cloudinary.uploader.upload(
                io.BytesIO(raw_bytes),
                **upload_kwargs,
            )
        except Exception as exc:
            raise ValidationError({"file": f"Cloud CV upload failed: {exc}"})
        return {
            "file_url": result["secure_url"],
            "local_path": "",
            "original_filename": original_filename,
            "file_format": file_format,
            "storage": "cloudinary",
        }

    filename = f"uploads/cv/{uuid.uuid4().hex}{ext}"
    saved_path = default_storage.save(filename, ContentFile(raw_bytes))
    relative_url = f"{settings.MEDIA_URL.rstrip('/')}/{saved_path}"
    full_url = request.build_absolute_uri(relative_url) if request is not None else relative_url
    return {
        "file_url": full_url,
        "local_path": saved_path,
        "original_filename": original_filename,
        "file_format": file_format,
        "storage": "local",
    }
