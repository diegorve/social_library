from app.schemas.schemas import SaveLinkRequest
from app.database.database import get_db
from app.models.models import SavedLink
from app.services.thumbnails import download_thumbnail

from fastapi import APIRouter
from fastapi import Depends

from sqlalchemy.orm import Session

router = APIRouter()

@router.post("/save")
def save_url(
    data: SaveLinkRequest,
    db: Session = Depends(get_db)
):
    new_link = SavedLink(
        url=data.url,
        platform=data.platform,
        title=data.title,
        tags=data.tags,
        saved_at=data.saved_at,
        thumbnail_url=data.thumbnail_url,
        description=data.description
    )

    db.add(new_link)

    db.commit()

    db.refresh(new_link)

    if data.thumbnail_url:
        t = download_thumbnail(data.thumbnail_url, new_link.id)
        if t:
            new_link.thumbnail_path = t
            db.commit()

    return {
        "success": True,
        "id": new_link.id
    }

@router.get("/links")
def get_links(
    db: Session = Depends(get_db)
):
    links = db.query(SavedLink).all()
    return links

