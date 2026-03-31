from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_admin
from app.core.database import get_db
from app.models.user import User
from app.models.dog import Dog
from app.models.adoption_request import AdoptionRequest
from app.models.lost_found_alert import LostFoundAlert
from app.schemas.user import UserPublic, UserCreate
from app.schemas.dog import DogOut

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(get_current_admin)])


@router.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    users_count = db.query(User).count()
    dogs_count = db.query(Dog).count()
    adoptions_count = db.query(AdoptionRequest).count()
    lost_found_count = db.query(LostFoundAlert).count()
    
    return {
        "users": users_count,
        "dogs": dogs_count,
        "adoptions": adoptions_count,
        "lostFound": lost_found_count
    }


@router.get("/users", response_model=list[UserPublic])
def list_users(db: Session = Depends(get_db)):
    return db.query(User).order_by(User.created_at.desc()).all()


@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_user(user_id: int, db: Session = Depends(get_db), current_admin: User = Depends(get_current_admin)):
    if user_id == current_admin.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own admin account")
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()


@router.post("/users", response_model=UserPublic, status_code=status.HTTP_201_CREATED)
def create_user_as_admin(
    payload: UserCreate, 
    is_admin: bool = False,
    db: Session = Depends(get_db)
):
    from app.core.security import get_password_hash
    existing_user = db.query(User).filter(User.email == payload.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="Email is already registered")

    user = User(
        name=payload.name,
        email=payload.email,
        phone=payload.phone,
        district=payload.district,
        hashed_password=get_password_hash(payload.password),
        is_admin=is_admin,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.get("/dogs", response_model=list[DogOut])
def list_all_dogs(db: Session = Depends(get_db)):
    return db.query(Dog).options(joinedload(Dog.owner), joinedload(Dog.images)).order_by(Dog.created_at.desc()).all()


@router.delete("/dogs/{dog_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_any_dog(dog_id: int, db: Session = Depends(get_db)):
    from app.api.routes.dogs import _delete_uploaded_image
    dog = db.query(Dog).options(joinedload(Dog.images)).filter(Dog.id == dog_id).first()
    if not dog:
        raise HTTPException(status_code=404, detail="Dog not found")
    
    image_urls = [image.image_url for image in dog.images]
    db.delete(dog)
    db.commit()

    for image_url in image_urls:
        _delete_uploaded_image(image_url)


@router.get("/lost-found")
def list_all_lost_found(db: Session = Depends(get_db)):
    return db.query(LostFoundAlert).options(joinedload(LostFoundAlert.owner)).order_by(LostFoundAlert.created_at.desc()).all()


@router.delete("/lost-found/{alert_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_any_alert(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(LostFoundAlert).filter(LostFoundAlert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    db.delete(alert)
    db.commit()
