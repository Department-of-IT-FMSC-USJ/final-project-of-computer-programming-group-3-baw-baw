from pathlib import Path
from urllib.parse import urlparse

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.core.config import settings
from app.core.database import get_db
from app.models.dog import Dog
from app.models.dog_image import DogImage
from app.models.user import User
from app.schemas.dog import DogCreate, DogListResponse, DogOut, DogUpdate, UploadImagesResponse
from app.utils.files import save_upload_file

router = APIRouter(prefix="/dogs", tags=["dogs"])


def _delete_uploaded_image(image_url: str) -> None:
    """
    Best-effort cleanup for files stored under /uploads.
    Never raises: deleting a dog should not fail because a file is already missing.
    """
    if not image_url:
        return

    parsed = urlparse(image_url)
    url_path = parsed.path or image_url
    marker = "/uploads/"
    marker_index = url_path.find(marker)
    if marker_index < 0:
        return

    relative_name = url_path[marker_index + len(marker):].lstrip("/")
    if not relative_name:
        return

    upload_root = Path(settings.upload_dir).resolve()
    candidate = (upload_root / relative_name).resolve()

    # Safety guard: only delete files inside configured upload directory.
    if upload_root != candidate and upload_root not in candidate.parents:
        return

    if candidate.exists() and candidate.is_file():
        candidate.unlink()


@router.post("", response_model=DogOut, status_code=status.HTTP_201_CREATED)
def create_dog(
    payload: DogCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dog = Dog(
        owner_id=current_user.id,
        name=payload.name,
        breed=payload.breed,
        age_months=payload.age_months,
        gender=payload.gender,
        description=payload.description,
        district=payload.district,
        city=payload.city,
        contact_phone=payload.contact_phone or current_user.phone,
    )
    db.add(dog)
    db.commit()

    return (
        db.query(Dog)
        .options(joinedload(Dog.owner), joinedload(Dog.images))
        .filter(Dog.id == dog.id)
        .first()
    )


@router.get("", response_model=DogListResponse)
def list_dogs(
    district: str | None = Query(default=None),
    search: str | None = Query(default=None),
    available_only: bool = Query(default=True),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(Dog).options(joinedload(Dog.owner), joinedload(Dog.images))

    if available_only:
        query = query.filter(Dog.is_available.is_(True))
    if district:
        query = query.filter(Dog.district.ilike(f"%{district}%"))
    if search:
        like = f"%{search}%"
        query = query.filter(
            or_(Dog.name.ilike(like), Dog.breed.ilike(like), Dog.city.ilike(like))
        )

    total = query.count()
    dogs = query.order_by(Dog.created_at.desc()).offset(skip).limit(limit).all()
    return DogListResponse(items=dogs, total=total)


@router.get("/districts", response_model=list[str])
def districts(db: Session = Depends(get_db)):
    rows = db.query(Dog.district).distinct().order_by(Dog.district.asc()).all()
    return [row[0] for row in rows if row[0]]


@router.get("/my-listings", response_model=list[DogOut])
def my_listings(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Dog)
        .options(joinedload(Dog.owner), joinedload(Dog.images))
        .filter(Dog.owner_id == current_user.id)
        .order_by(Dog.created_at.desc())
        .all()
    )


@router.get("/{dog_id}", response_model=DogOut)
def get_dog(dog_id: int, db: Session = Depends(get_db)):
    dog = (
        db.query(Dog)
        .options(joinedload(Dog.owner), joinedload(Dog.images))
        .filter(Dog.id == dog_id)
        .first()
    )
    if not dog:
        raise HTTPException(status_code=404, detail="Dog not found")
    return dog


@router.patch("/{dog_id}", response_model=DogOut)
def update_dog(
    dog_id: int,
    payload: DogUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dog = db.query(Dog).filter(Dog.id == dog_id).first()
    if not dog:
        raise HTTPException(status_code=404, detail="Dog not found")
    if dog.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed to update this dog")

    updates = payload.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(dog, key, value)

    db.add(dog)
    db.commit()
    db.refresh(dog)

    return (
        db.query(Dog)
        .options(joinedload(Dog.owner), joinedload(Dog.images))
        .filter(Dog.id == dog.id)
        .first()
    )


@router.delete("/{dog_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_dog(
    dog_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dog = db.query(Dog).options(joinedload(Dog.images)).filter(Dog.id == dog_id).first()
    if not dog:
        raise HTTPException(status_code=404, detail="Dog not found")
    if dog.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed to delete this dog")

    image_urls = [image.image_url for image in dog.images]
    db.delete(dog)
    db.commit()

    for image_url in image_urls:
        _delete_uploaded_image(image_url)


@router.post("/{dog_id}/images", response_model=UploadImagesResponse)
def upload_dog_images(
    dog_id: int,
    files: list[UploadFile] = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not files:
        raise HTTPException(status_code=400, detail="At least one file is required")
    if len(files) > 8:
        raise HTTPException(status_code=400, detail="You can upload up to 8 images at once")

    dog = db.query(Dog).options(joinedload(Dog.images)).filter(Dog.id == dog_id).first()
    if not dog:
        raise HTTPException(status_code=404, detail="Dog not found")
    if dog.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed to upload images for this dog")

    had_primary = any(image.is_primary for image in dog.images)

    for index, file in enumerate(files):
        try:
            image_url = save_upload_file(file)
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

        image = DogImage(
            dog_id=dog.id,
            image_url=image_url,
            is_primary=(not had_primary and index == 0),
        )
        db.add(image)

    db.commit()
    db.refresh(dog)

    return UploadImagesResponse(dog_id=dog.id, images=dog.images)
