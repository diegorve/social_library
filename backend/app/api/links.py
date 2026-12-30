from app.schemas.schemas import SaveLinkRequest, UpdateTagsRequest
from app.database.database import get_db
from app.models.models import SavedLink
from app.services.thumbnails import download_thumbnail

from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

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
    links = db.query(SavedLink).order_by(SavedLink.id).all()
    return links

@router.patch("/links/{link_id}")
def update_tags(
    link_id: int,
    data: UpdateTagsRequest,
    db: Session = Depends(get_db)
):
    link = db.get(SavedLink, link_id)
    if not link:
        raise HTTPException(status_code=404, detail="Publicación no encontrada")

    link.tags = data.tags
    db.commit()
    db.refresh(link)

    return link