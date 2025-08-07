import React, { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { useToast } from "../hooks/use-toast";

const STRIPE_PUBLISHABLE_KEY = "pk_test_51234567890abcdef"; // Remplacer par votre vraie clé

const ApplePayButton = ({ amount, onPaymentSuccess, onPaymentError }) => {
  const [canMakePayment, setCanMakePayment] = useState(false);
  const [stripe, setStripe] = useState(null);
  const [paymentRequest, setPaymentRequest] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    // Charger Stripe.js dynamiquement
    if (!window.Stripe) {
      const script = document.createElement('script');
      script.src = 'https://js.stripe.com/v3/';
      script.onload = initializeStripe;
      document.head.appendChild(script);
    } else {
      initializeStripe();
    }

    return () => {
      // Cleanup si nécessaire
    };
  }, []);

  const initializeStripe = () => {
    try {
      const stripeInstance = window.Stripe(STRIPE_PUBLISHABLE_KEY);
      setStripe(stripeInstance);
      
      // Créer la demande de paiement
      const pr = stripeInstance.paymentRequest({
        country: 'FR',
        currency: 'eur',
        total: {
          label: 'Formation Vidéographie Smartphone',
          amount: amount * 100, // Stripe utilise les centimes
        },
        requestPayerName: true,
        requestPayerEmail: true,
      });

      // Vérifier si Apple Pay est disponible
      pr.canMakePayment().then((result) => {
        if (result && result.applePay) {
          setCanMakePayment(true);
          setPaymentRequest(pr);
          
          // Gérer le paiement
          pr.on('paymentmethod', async (event) => {
            try {
              // Ici vous pourriez appeler votre backend pour confirmer le paiement
              // Pour cette démo, on simule un paiement réussi
              console.log('Payment method:', event.paymentMethod);
              
              // Simuler un appel API
              const response = await fetch('/api/payments/checkout/session', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  package_id: 'video_course',
                  origin_url: window.location.origin,
                  payment_method: 'apple_pay'
                })
              });

              if (response.ok) {
                event.complete('success');
                onPaymentSuccess?.();
                toast({
                  title: "Paiement Apple Pay réussi !",
                  description: "Votre accès à la formation est activé."
                });
              } else {
                throw new Error('Payment failed');
              }
            } catch (error) {
              console.error('Payment error:', error);
              event.complete('fail');
              onPaymentError?.(error);
              toast({
                title: "Erreur de paiement",
                description: "Le paiement Apple Pay a échoué.",
                variant: "destructive"
              });
            }
          });
        }
      }).catch((error) => {
        console.error('Error checking Apple Pay availability:', error);
      });
    } catch (error) {
      console.error('Error initializing Stripe:', error);
    }
  };

  const handleApplePayClick = () => {
    if (paymentRequest) {
      paymentRequest.show();
    }
  };

  // Ne pas afficher le bouton si Apple Pay n'est pas disponible
  if (!canMakePayment) {
    return null;
  }

  return (
    <div className="w-full">
      <Button
        onClick={handleApplePayClick}
        className="w-full bg-black hover:bg-gray-800 text-white py-6 text-lg font-semibold rounded-lg flex items-center justify-center space-x-2"
        style={{ 
          background: 'linear-gradient(135deg, #000000 0%, #333333 100%)',
          border: '1px solid #333'
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
        </svg>
        <span>Payer avec Apple Pay</span>
      </Button>
      
      <p className="text-xs text-gray-500 text-center mt-2">
        Paiement sécurisé avec Touch ID ou Face ID
      </p>
    </div>
  );
};

export default ApplePayButton;