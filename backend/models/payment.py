from pydantic import BaseModel, Field
from typing import Optional, Dict
from datetime import datetime
from bson import ObjectId

class PaymentTransaction(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    session_id: str
    payment_id: Optional[str] = None
    user_id: str = "default_user"  # Pour simplifier, un seul utilisateur
    amount: float
    currency: str = "eur"
    payment_status: str = "pending"  # 'pending', 'paid', 'failed', 'expired'
    status: str = "initiated"  # 'initiated', 'completed', 'expired', 'canceled'
    metadata: Dict[str, str] = {}
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        allow_population_by_field_name = True

class PaymentRequest(BaseModel):
    package_id: str = "video_course"  # Pour notre cas, un seul package fixe
    origin_url: str

class CheckoutSession(BaseModel):
    url: str
    session_id: str