from pathlib import Path
from uuid import uuid4

from fastapi import UploadFile

from app.core.config import settings

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/jpg"}


def ensure_upload_dir() -> Path:
    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)
    return upload_dir


def save_upload_file(upload_file: UploadFile) -> str:
    if upload_file.content_type not in ALLOWED_IMAGE_TYPES:
        raise ValueError("Unsupported image type. Use jpg, jpeg, png, or webp.")

    upload_dir = ensure_upload_dir()
    extension = Path(upload_file.filename or "").suffix.lower() or ".jpg"
    file_name = f"{uuid4().hex}{extension}"
    file_path = upload_dir / file_name

    with file_path.open("wb") as out_file:
        out_file.write(upload_file.file.read())
    upload_file.file.close()

    return f"/uploads/{file_name}"
