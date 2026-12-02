import httpx
from pathlib import Path

MEDIA_DIR = Path(__file__).resolve().parent.parent.parent / "media"

def download_thumbnail(url: str, link_id: int) -> str | None:
    try:
        (MEDIA_DIR / "thumbnails").mkdir(parents=True, exist_ok=True)
        response = httpx.get(url, timeout=10)
        response.raise_for_status()
        file_path = MEDIA_DIR / f"thumbnails/{link_id}.jpg"
        file_path.write_bytes(response.content)
        return f"thumbnails/{link_id}.jpg"
    except httpx.HTTPError:
        return None
        
