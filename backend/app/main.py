from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.database.database import Base, engine
from app.api.links import router as links_router
from app.api.tags import router as tags_router
from app.services.tags import seed_tags
from app.services.thumbnails import MEDIA_DIR

Base.metadata.create_all(bind=engine)
seed_tags()

app = FastAPI()

(MEDIA_DIR / "thumbnails").mkdir(parents=True, exist_ok=True)
app.mount("/media", StaticFiles(directory=MEDIA_DIR), name="media")

app.include_router(links_router)
app.include_router(tags_router)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)