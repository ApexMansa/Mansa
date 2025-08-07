from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from bson import ObjectId

class UserProgress(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    user_id: str = "default_user"  # Pour simplifier, un seul utilisateur pour le moment
    module_id: str
    status: str = "not_started"  # 'not_started', 'in_progress', 'completed'
    progress: int = 0  # 0-100
    videos_watched: List[str] = []
    exercises_completed: List[str] = []
    last_video_position: int = 0  # Position en secondes de la dernière vidéo regardée
    last_updated: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        allow_population_by_field_name = True

class Badge(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    name: str
    description: str
    icon: str
    condition: str
    earned: bool = False
    earned_date: Optional[datetime] = None

    class Config:
        allow_population_by_field_name = True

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