from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.routes import admin, adoptions, auth, dogs, lost_found
from app.core.config import settings
from app.core.database import Base, engine
from app.models import adoption_request, dog, dog_image, lost_found_alert, user  # noqa: F401

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)


upload_path = Path(settings.upload_dir)
upload_path.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(upload_path)), name="uploads")

app.include_router(admin.router, prefix=settings.api_prefix)
app.include_router(auth.router, prefix=settings.api_prefix)
app.include_router(dogs.router, prefix=settings.api_prefix)
app.include_router(adoptions.router, prefix=settings.api_prefix)
app.include_router(lost_found.router, prefix=settings.api_prefix)


@app.get("/")
def root():
    return {"message": "Baw Baw backend is running"}
