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

class UserProgress(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    user_id: str = "default_user"  # Pour simplifier, un seul utilisateur pour le moment
    module_id: PyObjectId
    status: str = "not_started"  # 'not_started', 'in_progress', 'completed'
    progress: int = 0  # 0-100
    videos_watched: List[PyObjectId] = []
    exercises_completed: List[str] = []
    last_video_position: int = 0  # Position en secondes de la dernière vidéo regardée
    last_updated: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class Badge(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    name: str
    description: str
    icon: str
    condition: str
    earned: bool = False
    earned_date: Optional[datetime] = None

    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class ProgressSummary(BaseModel):
    total_modules: int
    completed_modules: int
    overall_progress: int
    total_watch_time: int  # en heures
    exercises_completed: int
    badges_earned: int

class ActivityLog(BaseModel):
    type: str  # 'video_watched', 'exercise_completed', 'module_completed', 'badge_earned'
    title: str
    description: str
    date: str
    module_id: Optional[str] = None