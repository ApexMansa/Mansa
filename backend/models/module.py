from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("Invalid objectid")
        return ObjectId(v)

    @classmethod
    def __modify_schema__(cls, field_schema):
        field_schema.update(type="string")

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

class Module(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    title: str
    description: str
    order: int
    difficulty: str
    duration: str
    keyTopics: List[str] = []
    status: str = "published"  # 'draft', 'published'
    exercises: List[Exercise] = []
    resources: List[Resource] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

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