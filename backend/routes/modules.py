from fastapi import APIRouter, HTTPException, Depends
from typing import List
from bson import ObjectId
from datetime import datetime
from ..models.module import Module, ModuleResponse
from ..models.progress import UserProgress
from ..models.video import Video
from ..database import db
import logging

router = APIRouter(prefix="/api/modules", tags=["modules"])
logger = logging.getLogger(__name__)

async def get_module_progress(module_id: str, user_id: str = "default_user") -> int:
    """Calculer le pourcentage de progression d'un module"""
    try:
        progress = await db.user_progress.find_one({
            "user_id": user_id,
            "module_id": ObjectId(module_id)
        })
        return progress["progress"] if progress else 0
    except Exception:
        return 0

async def get_video_count(module_id: str) -> int:
    """Compter le nombre de vidéos dans un module"""
    try:
        count = await db.videos.count_documents({"module_id": ObjectId(module_id)})
        return count
    except Exception:
        return 0

@router.get("/", response_model=List[ModuleResponse])
async def get_modules():
    """Récupérer tous les modules avec leurs informations de progression"""
    try:
        modules = []
        async for module in db.modules.find().sort("order", 1):
            # Calculer la progression pour ce module
            progress = await get_module_progress(str(module["_id"]))
            video_count = await get_video_count(str(module["_id"]))
            
            # Déterminer le statut basé sur la progression
            if progress == 0:
                status = "available" if module.get("order", 1) <= 2 else "locked"
            elif progress == 100:
                status = "completed"
            else:
                status = "in_progress"
            
            module_response = ModuleResponse(
                id=str(module["_id"]),
                title=module["title"],
                description=module["description"],
                order=module["order"],
                difficulty=module["difficulty"],
                duration=module["duration"],
                keyTopics=module.get("keyTopics", []),
                status=status,
                progress=progress,
                exercises=module.get("exercises", []),
                resources=module.get("resources", []),
                video_count=video_count
            )
            modules.append(module_response)
        
        return modules
    except Exception as e:
        logger.error(f"Error fetching modules: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching modules")

@router.get("/{module_id}", response_model=ModuleResponse)
async def get_module(module_id: str):
    """Récupérer un module spécifique avec sa progression"""
    try:
        if not ObjectId.is_valid(module_id):
            raise HTTPException(status_code=400, detail="Invalid module ID")
        
        module = await db.modules.find_one({"_id": ObjectId(module_id)})
        if not module:
            raise HTTPException(status_code=404, detail="Module not found")
        
        progress = await get_module_progress(module_id)
        video_count = await get_video_count(module_id)
        
        # Déterminer le statut
        if progress == 0:
            status = "available"
        elif progress == 100:
            status = "completed"
        else:
            status = "in_progress"
        
        return ModuleResponse(
            id=str(module["_id"]),
            title=module["title"],
            description=module["description"],
            order=module["order"],
            difficulty=module["difficulty"],
            duration=module["duration"],
            keyTopics=module.get("keyTopics", []),
            status=status,
            progress=progress,
            exercises=module.get("exercises", []),
            resources=module.get("resources", []),
            video_count=video_count
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching module {module_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching module")

@router.put("/{module_id}/progress")
async def update_module_progress(module_id: str, progress: int, user_id: str = "default_user"):
    """Mettre à jour la progression d'un module"""
    try:
        if not ObjectId.is_valid(module_id):
            raise HTTPException(status_code=400, detail="Invalid module ID")
        
        if not 0 <= progress <= 100:
            raise HTTPException(status_code=400, detail="Progress must be between 0 and 100")
        
        # Déterminer le statut basé sur la progression
        if progress == 0:
            status = "not_started"
        elif progress == 100:
            status = "completed"
        else:
            status = "in_progress"
        
        # Mettre à jour ou créer le document de progression
        result = await db.user_progress.update_one(
            {"user_id": user_id, "module_id": ObjectId(module_id)},
            {
                "$set": {
                    "progress": progress,
                    "status": status,
                    "last_updated": datetime.utcnow()
                }
            },
            upsert=True
        )
        
        return {"message": "Progress updated successfully", "progress": progress}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating module progress: {str(e)}")
        raise HTTPException(status_code=500, detail="Error updating progress")