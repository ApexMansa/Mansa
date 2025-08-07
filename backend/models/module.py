from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from bson import ObjectId

class Module(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    title: str
    description: str
    order: int
    difficulty: str
    duration: str
    keyTopics: List[str] = []
    status: str = "published"  # 'draft', 'published'
    exercises: List[dict] = []
    resources: List[dict] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        allow_population_by_field_name = True

class Exercise(BaseModel):
    id: str
    title: str
    description: str
    completed: bool = False

class Resource(BaseModel):
    id: str
    title: str
    type: str  # 'pdf', 'image', 'doc'
    filename: str
    filepath: str

class ModuleResponse(BaseModel):
    id: str
    title: str
    description: str
    order: int
    difficulty: str
    duration: str
    keyTopics: List[str]
    status: str
    progress: int = 0  # Sera calculé dynamiquement
    exercises: List[Exercise]
    resources: List[Resource]
    video_count: int = 0  # Nombre de vidéos dans le module