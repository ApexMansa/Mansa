from fastapi import APIRouter, HTTPException, Request
from typing import Dict
import os
from datetime import datetime
from emergentintegrations.payments.stripe.checkout import StripeCheckout, CheckoutSessionResponse, CheckoutStatusResponse, CheckoutSessionRequest
from models.payment import PaymentTransaction, PaymentRequest, CheckoutSession
from database import db
import logging

router = APIRouter(prefix="/api/payments", tags=["payments"])
logger = logging.getLogger(__name__)

# Configuration des packages de paiement (SÉCURISÉ - défini côté serveur uniquement)
PACKAGES = {
    "video_course": {
        "name": "Formation Vidéographie Smartphone",
        "amount": 50.0,  # 50 EUR
        "currency": "eur",
        "description": "Accès complet à la formation vidéographie smartphone - 8 modules"
    }
}

def get_stripe_api_key():
    """Récupérer la clé API Stripe depuis les variables d'environnement"""
    api_key = os.environ.get('STRIPE_API_KEY')
    if not api_key:
        raise HTTPException(status_code=500, detail="Stripe API key not configured")
    return api_key

async def init_stripe_checkout(request: Request):
    """Initialiser le client Stripe Checkout"""
    api_key = get_stripe_api_key()
    host_url = str(request.base_url).rstrip('/')
    webhook_url = f"{host_url}/api/webhook/stripe"
    return StripeCheckout(api_key=api_key, webhook_url=webhook_url)

@router.post("/checkout/session", response_model=CheckoutSession)
async def create_checkout_session(payment_request: PaymentRequest, request: Request):
    """Créer une session de paiement Stripe"""
    try:
        # Valider que le package existe
        if payment_request.package_id not in PACKAGES:
            raise HTTPException(status_code=400, detail="Package de formation invalide")
        
        package = PACKAGES[payment_request.package_id]
        
        # Construire les URLs de succès et annulation dynamiquement
        origin_url = payment_request.origin_url.rstrip('/')
        success_url = f"{origin_url}/payment/success?session_id={{CHECKOUT_SESSION_ID}}"
        cancel_url = f"{origin_url}/payment/cancel"
        
        # Métadonnées pour identifier la transaction
        metadata = {
            "package_id": payment_request.package_id,
            "user_id": "default_user",
            "course_name": "video_course"
        }
        
        # Initialiser Stripe
        stripe_checkout = await init_stripe_checkout(request)
        
        # Créer la session de checkout
        checkout_request = CheckoutSessionRequest(
            amount=package["amount"],
            currency=package["currency"],
            success_url=success_url,
            cancel_url=cancel_url,
            metadata=metadata
        )
        
        session: CheckoutSessionResponse = await stripe_checkout.create_checkout_session(checkout_request)
        
        # OBLIGATOIRE: Créer l'entrée de transaction AVANT la redirection
        payment_transaction = PaymentTransaction(
            session_id=session.session_id,
            user_id="default_user",
            amount=package["amount"],
            currency=package["currency"],
            payment_status="pending",
            status="initiated",
            metadata=metadata
        )
        
        # Insérer en base de données
        transaction_dict = payment_transaction.dict()
        transaction_dict.pop('id', None)  # Retirer l'ID pour l'insertion
        await db.payment_transactions.insert_one(transaction_dict)
        
        logger.info(f"Checkout session created: {session.session_id} for amount {package['amount']} {package['currency']}")
        
        return CheckoutSession(
            url=session.url,
            session_id=session.session_id
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating checkout session: {str(e)}")
        raise HTTPException(status_code=500, detail="Erreur lors de la création de la session de paiement")

@router.get("/checkout/status/{session_id}")
async def get_checkout_status(session_id: str, request: Request):
    """Vérifier le statut d'une session de paiement"""
    try:
        # Initialiser Stripe
        stripe_checkout = await init_stripe_checkout(request)
        
        # Récupérer le statut depuis Stripe
        checkout_status: CheckoutStatusResponse = await stripe_checkout.get_checkout_status(session_id)
        
        # Trouver la transaction dans notre base
        transaction = await db.payment_transactions.find_one({"session_id": session_id})
        if not transaction:
            raise HTTPException(status_code=404, detail="Transaction non trouvée")
        
        # Mettre à jour la transaction UNIQUEMENT si elle n'est pas déjà payée
        if transaction["payment_status"] != "paid" and checkout_status.payment_status == "paid":
            # Mise à jour atomique pour éviter les doublons
            update_result = await db.payment_transactions.update_one(
                {"session_id": session_id, "payment_status": {"$ne": "paid"}},
                {
                    "$set": {
                        "payment_status": checkout_status.payment_status,
                        "status": checkout_status.status,
                        "updated_at": datetime.utcnow()
                    }
                }
            )
            
            if update_result.modified_count > 0:
                logger.info(f"Payment completed for session {session_id}")
                # Ici on pourrait déclencher d'autres actions (email, activation compte, etc.)
        
        return {
            "session_id": session_id,
            "status": checkout_status.status,
            "payment_status": checkout_status.payment_status,
            "amount_total": checkout_status.amount_total,
            "currency": checkout_status.currency,
            "metadata": checkout_status.metadata
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error checking payment status: {str(e)}")
        raise HTTPException(status_code=500, detail="Erreur lors de la vérification du paiement")

@router.get("/user/{user_id}/access")
async def check_user_access(user_id: str = "default_user"):
    """Vérifier si l'utilisateur a accès à la formation (a payé)"""
    try:
        # Chercher une transaction payée pour cet utilisateur
        paid_transaction = await db.payment_transactions.find_one({
            "user_id": user_id,
            "payment_status": "paid"
        })
        
        has_access = paid_transaction is not None
        
        return {
            "user_id": user_id,
            "has_access": has_access,
            "access_type": "full" if has_access else "none",
            "payment_date": paid_transaction.get("updated_at") if paid_transaction else None
        }
        
    except Exception as e:
        logger.error(f"Error checking user access: {str(e)}")
        raise HTTPException(status_code=500, detail="Erreur lors de la vérification de l'accès")