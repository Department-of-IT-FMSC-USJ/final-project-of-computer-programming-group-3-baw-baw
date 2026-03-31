from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.adoption_request import AdoptionRequest, AdoptionRequestStatus
from app.models.dog import Dog
from app.models.user import User
from app.schemas.adoption import (
    AdoptionRequestCreate,
    AdoptionRequestOut,
    AdoptionRequestStatusUpdate,
)

router = APIRouter(prefix="/adoptions", tags=["adoptions"])


@router.post("", response_model=AdoptionRequestOut, status_code=status.HTTP_201_CREATED)
def create_adoption_request(
    payload: AdoptionRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    dog = db.query(Dog).filter(Dog.id == payload.dog_id).first()
    if not dog:
        raise HTTPException(status_code=404, detail="Dog not found")
    if dog.owner_id == current_user.id:
        raise HTTPException(status_code=400, detail="You cannot request adoption for your own dog")
    if not dog.is_available:
        raise HTTPException(status_code=400, detail="This dog is no longer available for adoption")

    existing = (
        db.query(AdoptionRequest)
        .filter(
            AdoptionRequest.dog_id == payload.dog_id,
            AdoptionRequest.requester_id == current_user.id,
        )
        .first()
    )
    if existing:
        if existing.status in (AdoptionRequestStatus.cancelled, AdoptionRequestStatus.rejected):
            existing.status = AdoptionRequestStatus.pending
            existing.message = payload.message
            db.add(existing)
            db.commit()
            db.refresh(existing)
            return (
                db.query(AdoptionRequest)
                .options(joinedload(AdoptionRequest.dog), joinedload(AdoptionRequest.requester))
                .filter(AdoptionRequest.id == existing.id)
                .first()
            )
        raise HTTPException(status_code=400, detail="You already created a request for this dog")

    adoption_request = AdoptionRequest(
        dog_id=payload.dog_id,
        requester_id=current_user.id,
        message=payload.message,
        status=AdoptionRequestStatus.pending,
    )
    db.add(adoption_request)
    db.commit()

    return (
        db.query(AdoptionRequest)
        .options(joinedload(AdoptionRequest.dog), joinedload(AdoptionRequest.requester))
        .filter(AdoptionRequest.id == adoption_request.id)
        .first()
    )


@router.get("/me", response_model=list[AdoptionRequestOut])
def my_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(AdoptionRequest)
        .options(joinedload(AdoptionRequest.dog), joinedload(AdoptionRequest.requester))
        .filter(AdoptionRequest.requester_id == current_user.id)
        .order_by(AdoptionRequest.created_at.desc())
        .all()
    )


@router.get("/owner/inbox", response_model=list[AdoptionRequestOut])
def owner_inbox(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(AdoptionRequest)
        .join(Dog, Dog.id == AdoptionRequest.dog_id)
        .options(joinedload(AdoptionRequest.dog), joinedload(AdoptionRequest.requester))
        .filter(Dog.owner_id == current_user.id)
        .order_by(AdoptionRequest.created_at.desc())
        .all()
    )


@router.patch("/{request_id}/status", response_model=AdoptionRequestOut)
def update_request_status(
    request_id: int,
    payload: AdoptionRequestStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    adoption_request = (
        db.query(AdoptionRequest)
        .options(joinedload(AdoptionRequest.dog), joinedload(AdoptionRequest.requester))
        .filter(AdoptionRequest.id == request_id)
        .first()
    )

    if not adoption_request:
        raise HTTPException(status_code=404, detail="Adoption request not found")

    if adoption_request.dog.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed to manage this request")

    if payload.status == AdoptionRequestStatus.cancelled:
        raise HTTPException(status_code=400, detail="Owners cannot set status to cancelled")
    if adoption_request.status != AdoptionRequestStatus.pending:
        raise HTTPException(status_code=400, detail="Only pending requests can be updated")

    adoption_request.status = payload.status

    if payload.status == AdoptionRequestStatus.approved:
        adoption_request.dog.is_available = False

        db.query(AdoptionRequest).filter(
            AdoptionRequest.dog_id == adoption_request.dog_id,
            AdoptionRequest.id != adoption_request.id,
            AdoptionRequest.status == AdoptionRequestStatus.pending,
        ).update({"status": AdoptionRequestStatus.rejected}, synchronize_session=False)

    db.add(adoption_request)
    db.commit()
    db.refresh(adoption_request)

    return (
        db.query(AdoptionRequest)
        .options(joinedload(AdoptionRequest.dog), joinedload(AdoptionRequest.requester))
        .filter(AdoptionRequest.id == adoption_request.id)
        .first()
    )


@router.patch("/{request_id}/cancel", response_model=AdoptionRequestOut)
def cancel_my_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    adoption_request = (
        db.query(AdoptionRequest)
        .options(joinedload(AdoptionRequest.dog), joinedload(AdoptionRequest.requester))
        .filter(AdoptionRequest.id == request_id)
        .first()
    )
    if not adoption_request:
        raise HTTPException(status_code=404, detail="Adoption request not found")
    if adoption_request.requester_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed to cancel this request")
    if adoption_request.status != AdoptionRequestStatus.pending:
        raise HTTPException(status_code=400, detail="Only pending requests can be cancelled")

    adoption_request.status = AdoptionRequestStatus.cancelled
    db.add(adoption_request)
    db.commit()
    db.refresh(adoption_request)

    return adoption_request
