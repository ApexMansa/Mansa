from fastapi import APIRouter, Request, HTTPException
from datetime import datetime
from emergentintegrations.payments.stripe.checkout import StripeCheckout
from database import db
import os
import logging

router = APIRouter(prefix="/api/webhook", tags=["webhooks"])
logger = logging.getLogger(__name__)

def get_stripe_api_key():
    """Récupérer la clé API Stripe depuis les variables d'environnement"""
    api_key = os.environ.get('STRIPE_API_KEY')
    if not api_key:
        raise HTTPException(status_code=500, detail="Stripe API key not configured")
    return api_key

@router.post("/stripe")
async def handle_stripe_webhook(request: Request):
    """Gérer les webhooks Stripe"""
    try:
        # Récupérer le body brut de la requête
        webhook_body = await request.body()
        stripe_signature = request.headers.get("Stripe-Signature")
        
        if not stripe_signature:
            raise HTTPException(status_code=400, detail="Missing Stripe signature")
        
        # Initialiser Stripe
        api_key = get_stripe_api_key()
        host_url = str(request.base_url).rstrip('/')
        webhook_url = f"{host_url}/api/webhook/stripe"
        stripe_checkout = StripeCheckout(api_key=api_key, webhook_url=webhook_url)
        
        # Traiter le webhook
        webhook_response = await stripe_checkout.handle_webhook(webhook_body, stripe_signature)
        
        # Traiter selon le type d'événement
        if webhook_response.event_type == "checkout.session.completed":
            session_id = webhook_response.session_id
            
            # Mettre à jour la transaction dans notre base
            update_result = await db.payment_transactions.update_one(
                {"session_id": session_id, "payment_status": {"$ne": "paid"}},
                {
                    "$set": {
                        "payment_status": webhook_response.payment_status,
                        "status": "completed",
                        "updated_at": datetime.utcnow()
                    }
                }
            )
            
            if update_result.modified_count > 0:
                logger.info(f"Webhook: Payment completed for session {session_id}")
            
        return {"received": True}
        
    except Exception as e:
        logger.error(f"Webhook error: {str(e)}")
        raise HTTPException(status_code=400, detail="Webhook processing failed")