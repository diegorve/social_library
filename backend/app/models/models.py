from sqlalchemy import Column
from sqlalchemy import Integer
from sqlalchemy import Text
from sqlalchemy import DateTime

from typing import List

from sqlalchemy.sql import func

from app.database.database import Base

from sqlalchemy.dialects.postgresql import ARRAY

class SavedLink(Base):
    __tablename__ = "saved_links"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    url = Column(
        Text,
        nullable=False
    )

    platform = Column(
        Text,
        nullable=False
    )

    title = Column(
        Text,
        nullable=True
    )
    
    thumbnail_url = Column(
        Text,
        nullable=True
    )

    description = Column(
        Text,
        nullable=True
    )

    tags = Column(
        ARRAY(Text),
        nullable=True,
        default=[]
    )

    saved_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    thumbnail_path = Column(
        Text,
        nullable=True
    )

class Tag(Base):
    __tablename__ = "tags"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    name = Column(
        Text,
        nullable=False,
        unique=True
    )