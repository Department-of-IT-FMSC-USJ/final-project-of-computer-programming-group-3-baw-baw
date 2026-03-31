from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.models.adoption_request import AdoptionRequestStatus
from app.schemas.user import UserPublic


class AdoptionRequestCreate(BaseModel):
    dog_id: int
    message: str | None = Field(default=None, max_length=2000)


class AdoptionRequestStatusUpdate(BaseModel):
    status: AdoptionRequestStatus


class AdoptionDogSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    breed: str
    district: str
    is_available: bool


class AdoptionRequestOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    dog_id: int
    requester_id: int
    message: str | None
    status: AdoptionRequestStatus
    created_at: datetime
    updated_at: datetime
    dog: AdoptionDogSummary
    requester: UserPublic
