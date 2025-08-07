from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from bson import ObjectId

class Video(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    module_id: str
    title: str
    description: Optional[str] = ""
    filename: str
    filepath: str
    duration: int = 0  # durée en secondes
    order: int
    thumbnail: Optional[str] = None
    file_size: int = 0  # taille en bytes
    mime_type: str = "video/mp4"
    uploaded_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        allow_population_by_field_name = True

class VideoResponse(BaseModel):
    id: str
    module_id: str
    title: str
    description: str
    duration: int
    order: int
    thumbnail: Optional[str]
    watched: bool = False  # Sera calculé selon le progrès utilisateur
    file_size: int
    uploaded_at: datetime

class VideoUploadRequest(BaseModel):
    module_id: str
    title: str
    description: Optional[str] = ""
    order: int