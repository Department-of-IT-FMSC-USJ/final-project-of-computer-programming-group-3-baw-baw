from datetime import date, datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.lost_found_alert import LostFoundStatus


class LostFoundOwnerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    phone: str | None = None


class LostFoundBase(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    breed: str = Field(min_length=1, max_length=120)
    location: str = Field(min_length=1, max_length=255)
    district: str = Field(min_length=1, max_length=120)
    report_date: date
    contact_phone: str | None = Field(default=None, max_length=32)
    status: LostFoundStatus
    description: str | None = Field(default=None, max_length=2000)


class LostFoundCreate(LostFoundBase):
    pass


class LostFoundUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    breed: str | None = Field(default=None, min_length=1, max_length=120)
    location: str | None = Field(default=None, min_length=1, max_length=255)
    district: str | None = Field(default=None, min_length=1, max_length=120)
    report_date: date | None = None
    contact_phone: str | None = Field(default=None, max_length=32)
    status: LostFoundStatus | None = None
    description: str | None = Field(default=None, max_length=2000)


class LostFoundOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    breed: str
    location: str
    district: str
    report_date: date
    contact_phone: str | None
    status: LostFoundStatus
    description: str | None
    created_at: datetime
    updated_at: datetime
    owner: LostFoundOwnerOut


class LostFoundListResponse(BaseModel):
    items: list[LostFoundOut]
    total: int
