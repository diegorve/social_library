from app.database.database import SessionLocal
from app.models.models import SavedLink, Tag

DEFAULT_TAGS = [
    "Tecno-hacks",
    "Recetas",
    "Postres",
    "English",
    "Life-hacks",
    "Ejercicio",
    "Data Science y Desarrollo",
    "Moda",
    "Animes",
    "Life Style",
    "Películas y Series",
    "Viajes",
    "Futbol",
    "Trabajo remoto",
    "Variados",
]

def seed_tags():
    """Llena la tabla tags la primera vez, cuando todavía está vacía."""
    with SessionLocal() as db:
        if db.query(Tag).first():
            return

        names = set(DEFAULT_TAGS)

        # Incluye también las etiquetas que ya usan las publicaciones guardadas
        for (tags,) in db.query(SavedLink.tags):
            names.update(tags or [])

        db.add_all([Tag(name=name) for name in sorted(names)])
        db.commit()