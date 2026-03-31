from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.api.deps import get_current_user
from app.core.database import get_db
from app.models.lost_found_alert import LostFoundAlert, LostFoundStatus
from app.models.user import User
from app.schemas.lost_found import (
    LostFoundCreate,
    LostFoundListResponse,
    LostFoundOut,
    LostFoundUpdate,
)

router = APIRouter(prefix="/lost-found", tags=["lost-found"])


@router.post("", response_model=LostFoundOut, status_code=status.HTTP_201_CREATED)
def create_alert(
    payload: LostFoundCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    alert = LostFoundAlert(
        owner_id=current_user.id,
        name=payload.name,
        breed=payload.breed,
        location=payload.location,
        district=payload.district,
        report_date=payload.report_date,
        contact_phone=payload.contact_phone or current_user.phone,
        status=payload.status,
        description=payload.description,
    )
    db.add(alert)
    db.commit()

    return (
        db.query(LostFoundAlert)
        .options(joinedload(LostFoundAlert.owner))
        .filter(LostFoundAlert.id == alert.id)
        .first()
    )


@router.get("", response_model=LostFoundListResponse)
def list_alerts(
    district: str | None = Query(default=None),
    status_filter: LostFoundStatus | None = Query(default=None, alias="status"),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(LostFoundAlert).options(joinedload(LostFoundAlert.owner))

    if district:
        query = query.filter(LostFoundAlert.district.ilike(f"%{district}%"))
    if status_filter:
        query = query.filter(LostFoundAlert.status == status_filter)

    total = query.count()
    alerts = query.order_by(LostFoundAlert.created_at.desc()).offset(skip).limit(limit).all()
    return LostFoundListResponse(items=alerts, total=total)


@router.get("/districts", response_model=list[str])
def districts(db: Session = Depends(get_db)):
    rows = (
        db.query(LostFoundAlert.district)
        .distinct()
        .order_by(LostFoundAlert.district.asc())
        .all()
    )
    return [row[0] for row in rows if row[0]]


@router.get("/my-alerts", response_model=list[LostFoundOut])
def my_alerts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(LostFoundAlert)
        .options(joinedload(LostFoundAlert.owner))
        .filter(LostFoundAlert.owner_id == current_user.id)
        .order_by(LostFoundAlert.created_at.desc())
        .all()
    )


@router.patch("/{alert_id}", response_model=LostFoundOut)
def update_alert(
    alert_id: int,
    payload: LostFoundUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    alert = db.query(LostFoundAlert).filter(LostFoundAlert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    if alert.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed to update this alert")

    updates = payload.model_dump(exclude_unset=True)
    for key, value in updates.items():
        setattr(alert, key, value)

    db.add(alert)
    db.commit()
    db.refresh(alert)

    return (
        db.query(LostFoundAlert)
        .options(joinedload(LostFoundAlert.owner))
        .filter(LostFoundAlert.id == alert.id)
        .first()
    )


@router.delete("/{alert_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    alert = db.query(LostFoundAlert).filter(LostFoundAlert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    if alert.owner_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not allowed to delete this alert")

    db.delete(alert)
    db.commit()
