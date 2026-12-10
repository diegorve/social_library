from pydantic import BaseModel
from datetime import datetime
from typing import List

class SaveLinkRequest(BaseModel):
    url: str
    platform: str
    title: str
    tags: List[str] = []
    saved_at: datetime
    thumbnail_url: str | None = None
    description: str | None = None

class UpdateTagsRequest(BaseModel):
    tags: List[str]
