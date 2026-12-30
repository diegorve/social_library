from app.schemas.schemas import TagRequest
from app.database.database import get_db
from app.models.models import SavedLink, Tag

from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException

from sqlalchemy import func
from sqlalchemy.orm import Session

router = APIRouter()

def get_tag_or_404(tag_id: int, db: Session) -> Tag:
    tag = db.get(Tag, tag_id)
    if not tag:
        raise HTTPException(status_code=404, detail="Etiqueta no encontrada")
    return tag

def check_name_is_free(name: str, db: Session, ignore_id: int | None = None):
    # Compara en minúsculas: "Viajes" y "viajes" cuentan como la misma
    existing = db.query(Tag).filter(func.lower(Tag.name) == func.lower(name)).first()
    if existing and existing.id != ignore_id:
        raise HTTPException(status_code=409, detail="Ya existe una etiqueta con ese nombre")

@router.get("/tags")
def get_tags(
    db: Session = Depends(get_db)
):
    return db.query(Tag).order_by(func.lower(Tag.name)).all()

@router.post("/tags", status_code=201)
def create_tag(
    data: TagRequest,
    db: Session = Depends(get_db)
):
    check_name_is_free(data.name, db)

    tag = Tag(name=data.name)
    db.add(tag)
    db.commit()
    db.refresh(tag)

    return tag

@router.patch("/tags/{tag_id}")
def rename_tag(
    tag_id: int,
    data: TagRequest,
    db: Session = Depends(get_db)
):
    tag = get_tag_or_404(tag_id, db)
    check_name_is_free(data.name, db, ignore_id=tag.id)

    # Cambia el nombre también en las publicaciones que usan la etiqueta
    db.query(SavedLink).filter(SavedLink.tags.any(tag.name)).update(
        {SavedLink.tags: func.array_replace(SavedLink.tags, tag.name, data.name)},
        synchronize_session=False
    )
    tag.name = data.name

    # Un solo commit: se guardan los dos cambios o ninguno
    db.commit()
    db.refresh(tag)

    return tag

@router.delete("/tags/{tag_id}", status_code=204)
def delete_tag(
    tag_id: int,
    db: Session = Depends(get_db)
):
    tag = get_tag_or_404(tag_id, db)

    # Quita la etiqueta de las publicaciones; las publicaciones no se borran
    db.query(SavedLink).filter(SavedLink.tags.any(tag.name)).update(
        {SavedLink.tags: func.array_remove(SavedLink.tags, tag.name)},
        synchronize_session=False
    )
    db.delete(tag)
    db.commit()