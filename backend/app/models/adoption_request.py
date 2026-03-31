from datetime import datetime
from enum import Enum

from sqlalchemy import DateTime, Enum as SqlEnum, ForeignKey, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class AdoptionRequestStatus(str, Enum):
    pending = "pending"
    approved = "approved"
    rejected = "rejected"
    cancelled = "cancelled"


class AdoptionRequest(Base):
    __tablename__ = "adoption_requests"
    __table_args__ = (
        UniqueConstraint("dog_id", "requester_id", name="uq_adoption_request_dog_requester"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    dog_id: Mapped[int] = mapped_column(ForeignKey("dogs.id", ondelete="CASCADE"), nullable=False)
    requester_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    message: Mapped[str | None] = mapped_column(Text, nullable=True)
    status: Mapped[AdoptionRequestStatus] = mapped_column(
        SqlEnum(AdoptionRequestStatus),
        default=AdoptionRequestStatus.pending,
        nullable=False,
        index=True,
    )

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False
    )

    dog = relationship("Dog", back_populates="adoption_requests")
    requester = relationship("User", back_populates="adoption_requests")
