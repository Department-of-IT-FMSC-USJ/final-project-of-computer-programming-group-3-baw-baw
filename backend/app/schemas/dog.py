from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.dog import DogGender


class DogImageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    image_url: str
    is_primary: bool


class DogOwnerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    phone: str | None = None
    district: str | None = None


class DogBase(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    breed: str = Field(min_length=1, max_length=120)
    age_months: int | None = Field(default=None, ge=0, le=500)
    gender: DogGender = DogGender.unknown
    description: str | None = Field(default=None, max_length=2000)
    district: str = Field(min_length=1, max_length=120)
    city: str | None = Field(default=None, max_length=120)
    contact_phone: str | None = Field(default=None, max_length=32)


class DogCreate(DogBase):
    pass


class DogUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=120)
    breed: str | None = Field(default=None, min_length=1, max_length=120)
    age_months: int | None = Field(default=None, ge=0, le=500)
    gender: DogGender | None = None
    description: str | None = Field(default=None, max_length=2000)
    district: str | None = Field(default=None, min_length=1, max_length=120)
    city: str | None = Field(default=None, max_length=120)
    contact_phone: str | None = Field(default=None, max_length=32)
    is_available: bool | None = None


class DogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    breed: str
    age_months: int | None
    gender: DogGender
    description: str | None
    district: str
    city: str | None
    contact_phone: str | None
    is_available: bool
    created_at: datetime
    updated_at: datetime
    owner: DogOwnerOut
    images: list[DogImageOut] = []


class DogListResponse(BaseModel):
    items: list[DogOut]
    total: int


class UploadImagesResponse(BaseModel):
    dog_id: int
    images: list[DogImageOut]
