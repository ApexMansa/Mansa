from fastapi import APIRouter, HTTPException, File, UploadFile, Form, Depends
from fastapi.responses import StreamingResponse
from typing import List
from bson import ObjectId
from datetime import datetime
from ..models.video import Video, VideoResponse, VideoUploadRequest
from ..models.progress import UserProgress
from ..database import db
import os
import shutil
import aiofiles
from pathlib import Path
import logging
import mimetypes

router = APIRouter(prefix="/api", tags=["videos"])
logger = logging.getLogger(__name__)

# Configuration des dossiers d'upload
UPLOAD_DIR = Path("/app/backend/uploads/videos")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_VIDEO_TYPES = {"video/mp4", "video/webm", "video/avi", "video/quicktime"}
MAX_FILE_SIZE = 500 * 1024 * 1024  # 500MB

async def is_video_watched(video_id: str, user_id: str = "default_user") -> bool:
    """Vérifier si une vidéo a été regardée par l'utilisateur"""
    try:
        progress = await db.user_progress.find_one({
            "user_id": user_id,
            "videos_watched": {"$in": [ObjectId(video_id)]}
        })
        return progress is not None
    except Exception:
        return False

@router.get("/modules/{module_id}/videos", response_model=List[VideoResponse])
async def get_module_videos(module_id: str, user_id: str = "default_user"):
    """Récupérer toutes les vidéos d'un module"""
    try:
        if not ObjectId.is_valid(module_id):
            raise HTTPException(status_code=400, detail="Invalid module ID")
        
        videos = []
        async for video in db.videos.find({"module_id": ObjectId(module_id)}).sort("order", 1):
            watched = await is_video_watched(str(video["_id"]), user_id)
            
            video_response = VideoResponse(
                id=str(video["_id"]),
                module_id=str(video["module_id"]),
                title=video["title"],
                description=video.get("description", ""),
                duration=video.get("duration", 0),
                order=video["order"],
                thumbnail=video.get("thumbnail"),
                watched=watched,
                file_size=video.get("file_size", 0),
                uploaded_at=video["uploaded_at"]
            )
            videos.append(video_response)
        
        return videos
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching videos for module {module_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Error fetching videos")

@router.post("/modules/{module_id}/videos/upload")
async def upload_video(
    module_id: str,
    title: str = Form(...),
    description: str = Form(""),
    order: int = Form(...),
    file: UploadFile = File(...)
):
    """Upload une vidéo pour un module"""
    try:
        if not ObjectId.is_valid(module_id):
            raise HTTPException(status_code=400, detail="Invalid module ID")
        
        # Vérifier que le module existe
        module = await db.modules.find_one({"_id": ObjectId(module_id)})
        if not module:
            raise HTTPException(status_code=404, detail="Module not found")
        
        # Vérifier le type de fichier
        if file.content_type not in ALLOWED_VIDEO_TYPES:
            raise HTTPException(status_code=400, detail=f"File type {file.content_type} not allowed")
        
        # Vérifier la taille du fichier
        file_size = 0
        content = await file.read()
        file_size = len(content)
        
        if file_size > MAX_FILE_SIZE:
            raise HTTPException(status_code=413, detail="File too large")
        
        # Créer le dossier pour ce module
        module_dir = UPLOAD_DIR / f"module_{module_id}"
        module_dir.mkdir(exist_ok=True)
        
        # Générer un nom de fichier unique
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        file_extension = Path(file.filename).suffix
        filename = f"{timestamp}_{file.filename}"
        filepath = module_dir / filename
        
        # Sauvegarder le fichier
        async with aiofiles.open(filepath, 'wb') as f:
            await f.write(content)
        
        # Créer l'entrée video en base
        video_data = {
            "module_id": ObjectId(module_id),
            "title": title,
            "description": description,
            "filename": filename,
            "filepath": str(filepath),
            "duration": 0,  # Sera mis à jour ultérieurement avec FFmpeg si nécessaire
            "order": order,
            "thumbnail": None,
            "file_size": file_size,
            "mime_type": file.content_type,
            "uploaded_at": datetime.utcnow()
        }
        
        result = await db.videos.insert_one(video_data)
        
        logger.info(f"Video uploaded successfully: {filename} for module {module_id}")
        
        return {
            "message": "Video uploaded successfully",
            "video_id": str(result.inserted_id),
            "filename": filename,
            "size": file_size
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error uploading video: {str(e)}")
        raise HTTPException(status_code=500, detail="Error uploading video")

@router.get("/videos/{video_id}/stream")
async def stream_video(video_id: str):
    """Stream une vidéo"""
    try:
        if not ObjectId.is_valid(video_id):
            raise HTTPException(status_code=400, detail="Invalid video ID")
        
        video = await db.videos.find_one({"_id": ObjectId(video_id)})
        if not video:
            raise HTTPException(status_code=404, detail="Video not found")
        
        filepath = Path(video["filepath"])
        if not filepath.exists():
            raise HTTPException(status_code=404, detail="Video file not found")
        
        # Déterminer le type MIME
        mime_type = video.get("mime_type", "video/mp4")
        
        async def generate():
            async with aiofiles.open(filepath, 'rb') as f:
                while chunk := await f.read(8192):
                    yield chunk
        
        return StreamingResponse(
            generate(),
            media_type=mime_type,
            headers={
                "Accept-Ranges": "bytes",
                "Content-Length": str(filepath.stat().st_size),
                "Content-Disposition": f'inline; filename="{video["filename"]}"'
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error streaming video {video_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Error streaming video")

@router.put("/videos/{video_id}/watch")
async def mark_video_watched(video_id: str, user_id: str = "default_user"):
    """Marquer une vidéo comme regardée"""
    try:
        if not ObjectId.is_valid(video_id):
            raise HTTPException(status_code=400, detail="Invalid video ID")
        
        video = await db.videos.find_one({"_id": ObjectId(video_id)})
        if not video:
            raise HTTPException(status_code=404, detail="Video not found")
        
        module_id = video["module_id"]
        
        # Mettre à jour la progression de l'utilisateur
        await db.user_progress.update_one(
            {"user_id": user_id, "module_id": module_id},
            {
                "$addToSet": {"videos_watched": ObjectId(video_id)},
                "$set": {"last_updated": datetime.utcnow()}
            },
            upsert=True
        )
        
        # Calculer et mettre à jour le pourcentage de progression du module
        total_videos = await db.videos.count_documents({"module_id": module_id})
        progress_doc = await db.user_progress.find_one(
            {"user_id": user_id, "module_id": module_id}
        )
        
        watched_count = len(progress_doc.get("videos_watched", []))
        progress_percentage = int((watched_count / total_videos) * 100) if total_videos > 0 else 0
        
        # Déterminer le statut
        if progress_percentage == 0:
            status = "not_started"
        elif progress_percentage == 100:
            status = "completed"
        else:
            status = "in_progress"
        
        await db.user_progress.update_one(
            {"user_id": user_id, "module_id": module_id},
            {
                "$set": {
                    "progress": progress_percentage,
                    "status": status
                }
            }
        )
        
        return {
            "message": "Video marked as watched",
            "progress": progress_percentage
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error marking video watched: {str(e)}")
        raise HTTPException(status_code=500, detail="Error updating video status")

@router.delete("/videos/{video_id}")
async def delete_video(video_id: str):
    """Supprimer une vidéo (admin seulement)"""
    try:
        if not ObjectId.is_valid(video_id):
            raise HTTPException(status_code=400, detail="Invalid video ID")
        
        video = await db.videos.find_one({"_id": ObjectId(video_id)})
        if not video:
            raise HTTPException(status_code=404, detail="Video not found")
        
        # Supprimer le fichier
        filepath = Path(video["filepath"])
        if filepath.exists():
            filepath.unlink()
        
        # Supprimer de la base de données
        await db.videos.delete_one({"_id": ObjectId(video_id)})
        
        # Nettoyer les références dans les progressions
        await db.user_progress.update_many(
            {},
            {"$pull": {"videos_watched": ObjectId(video_id)}}
        )
        
        return {"message": "Video deleted successfully"}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting video: {str(e)}")
        raise HTTPException(status_code=500, detail="Error deleting video")