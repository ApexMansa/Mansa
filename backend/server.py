from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path

# Import des routes
from routes.modules import router as modules_router
from routes.videos import router as videos_router
from routes.progress import router as progress_router
from routes.payments import router as payments_router
from routes.webhook import router as webhook_router
from database import init_database

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="VideoMobile Pro API", version="1.0.0")

# Create a router with the /api prefix for the original endpoints
api_router = APIRouter(prefix="/api")

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "VideoMobile Pro API - Ready for video training with payments!"}

# Include the router in the main app
app.include_router(api_router)

# Include feature-specific routers
app.include_router(modules_router)
app.include_router(videos_router)
app.include_router(progress_router)
app.include_router(payments_router)
app.include_router(webhook_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup_event():
    """Initialiser la base de données au démarrage"""
    try:
        await init_database()
        logger.info("✅ Database initialized successfully")
        logger.info("💳 Stripe payment system ready")
    except Exception as e:
        logger.error(f"❌ Error initializing database: {str(e)}")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()