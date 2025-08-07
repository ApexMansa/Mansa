from fastapi import APIRouter, HTTPException
from typing import List
from bson import ObjectId
from datetime import datetime, timedelta
from models.progress import UserProgress, Badge, ProgressSummary, ActivityLog
from database import db
import logging

router = APIRouter(prefix="/api", tags=["progress"])
logger = logging.getLogger(__name__)

@router.get("/users/{user_id}/progress", response_model=ProgressSummary)
async def get_user_progress(user_id: str = "default_user"):
    """Récupérer le résumé de progression d'un utilisateur"""
    try:
        # Compter le nombre total de modules
        total_modules = await db.modules.count_documents({"status": "published"})
        
        # Compter les modules terminés
        completed_modules = await db.user_progress.count_documents({
            "user_id": user_id,
            "status": "completed"
        })
        
        # Calculer la progression globale
        overall_progress = int((completed_modules / total_modules) * 100) if total_modules > 0 else 0
        
        # Calculer le temps de visionnage total (estimation basée sur les vidéos regardées)
        watched_videos = await db.user_progress.aggregate([
            {"$match": {"user_id": user_id}},
            {"$unwind": "$videos_watched"},
            {"$lookup": {
                "from": "videos",
                "localField": "videos_watched",
                "foreignField": "_id",
                "as": "video_info"
            }},
            {"$unwind": "$video_info"},
            {"$group": {
                "_id": None,
                "total_duration": {"$sum": "$video_info.duration"}
            }}
        ]).to_list(1)
        
        total_watch_time_seconds = watched_videos[0]["total_duration"] if watched_videos else 0
        total_watch_time_hours = int(total_watch_time_seconds / 3600)
        
        # Compter les exercices terminés
        exercises_completed = await db.user_progress.aggregate([
            {"$match": {"user_id": user_id}},
            {"$project": {
                "exercises_count": {
                    "$size": {
                        "$ifNull": ["$exercises_completed", []]
                    }
                }
            }},
            {"$group": {"_id": None, "total": {"$sum": "$exercises_count"}}}
        ]).to_list(1)
        
        exercises_count = exercises_completed[0]["total"] if exercises_completed else 0
        
        # Compter les badges obtenus
        badges_earned = await db.badges.count_documents({"earned": True})
        
        return ProgressSummary(
            total_modules=total_modules,
            completed_modules=completed_modules,
            overall_progress=overall_progress,
            total_watch_time=total_watch_time_hours,
            exercises_completed=exercises_count,
            badges_earned=badges_earned
        )
        
    except Exception as e:
        logger.error(f"Error fetching user progress: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching progress")

@router.get("/users/{user_id}/badges", response_model=List[Badge])
async def get_user_badges(user_id: str = "default_user"):
    """Récupérer tous les badges avec leur statut"""
    try:
        badges = []
        async for badge in db.badges.find():
            badges.append(Badge(
                id=str(badge["_id"]),
                name=badge["name"],
                description=badge["description"],
                icon=badge["icon"],
                condition=badge["condition"],
                earned=badge.get("earned", False),
                earned_date=badge.get("earned_date")
            ))
        
        return badges
    except Exception as e:
        logger.error(f"Error fetching badges: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching badges")

@router.get("/users/{user_id}/activity", response_model=List[ActivityLog])
async def get_user_activity(user_id: str = "default_user", limit: int = 10):
    """Récupérer l'activité récente d'un utilisateur"""
    try:
        activities = []
        
        # Récupérer les modules récemment terminés
        recent_completed = await db.user_progress.find({
            "user_id": user_id,
            "status": "completed"
        }).sort("last_updated", -1).limit(limit // 2).to_list(None)
        
        for progress in recent_completed:
            module = await db.modules.find_one({"_id": progress["module_id"]})
            if module:
                activities.append(ActivityLog(
                    type="module_completed",
                    title=f"{module['title']} terminé",
                    description=f"{module['title']} complété avec succès",
                    date=(datetime.utcnow() - timedelta(days=len(activities))).strftime("%d/%m/%Y"),
                    module_id=str(module["_id"])
                ))
        
        # Récupérer les badges récemment obtenus
        recent_badges = await db.badges.find({
            "earned": True,
            "earned_date": {"$exists": True}
        }).sort("earned_date", -1).limit(limit // 2).to_list(None)
        
        for badge in recent_badges:
            activities.append(ActivityLog(
                type="badge_earned",
                title=f"Badge {badge['name']}",
                description=f"Badge obtenu: {badge['description']}",
                date=(datetime.utcnow() - timedelta(days=len(activities))).strftime("%d/%m/%Y")
            ))
        
        # Trier par date (simulée) et limiter
        return activities[:limit]
        
    except Exception as e:
        logger.error(f"Error fetching user activity: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching activity")

@router.post("/users/{user_id}/badges/{badge_id}/earn")
async def earn_badge(badge_id: str, user_id: str = "default_user"):
    """Attribuer un badge à un utilisateur"""
    try:
        if not ObjectId.is_valid(badge_id):
            raise HTTPException(status_code=400, detail="Invalid badge ID")
        
        result = await db.badges.update_one(
            {"_id": ObjectId(badge_id)},
            {
                "$set": {
                    "earned": True,
                    "earned_date": datetime.utcnow()
                }
            }
        )
        
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Badge not found")
        
        return {"message": "Badge earned successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error earning badge: {str(e)}")
        raise HTTPException(status_code=500, detail="Error earning badge")

@router.put("/users/{user_id}/exercises/{exercise_id}/complete")
async def complete_exercise(exercise_id: str, module_id: str, user_id: str = "default_user"):
    """Marquer un exercice comme terminé"""
    try:
        if not ObjectId.is_valid(module_id):
            raise HTTPException(status_code=400, detail="Invalid module ID")
        
        # Ajouter l'exercice aux exercices terminés
        await db.user_progress.update_one(
            {"user_id": user_id, "module_id": ObjectId(module_id)},
            {
                "$addToSet": {"exercises_completed": exercise_id},
                "$set": {"last_updated": datetime.utcnow()}
            },
            upsert=True
        )
        
        return {"message": "Exercise completed successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error completing exercise: {str(e)}")
        raise HTTPException(status_code=500, detail="Error completing exercise")