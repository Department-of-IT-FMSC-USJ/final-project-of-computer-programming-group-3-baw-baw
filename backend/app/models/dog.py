from datetime import datetime
from enum import Enum

from sqlalchemy import Boolean, DateTime, Enum as SqlEnum, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class DogGender(str, Enum):
    male = "male"
    female = "female"
    unknown = "unknown"


class Dog(Base):
    __tablename__ = "dogs"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    owner_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)

    name: Mapped[str] = mapped_column(String(120), nullable=False, index=True)
    breed: Mapped[str] = mapped_column(String(120), nullable=False, index=True)
    age_months: Mapped[int | None] = mapped_column(nullable=True)
    gender: Mapped[DogGender] = mapped_column(SqlEnum(DogGender), default=DogGender.unknown, nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)

    district: Mapped[str] = mapped_column(String(120), nullable=False, index=True)
    city: Mapped[str | None] = mapped_column(String(120), nullable=True)
    contact_phone: Mapped[str | None] = mapped_column(String(32), nullable=True)
    is_available: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False, index=True)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )

    owner = relationship("User", back_populates="dogs")
    images = relationship("DogImage", back_populates="dog", cascade="all, delete-orphan")
    adoption_requests = relationship(
        "AdoptionRequest", back_populates="dog", cascade="all, delete-orphan"
    )
