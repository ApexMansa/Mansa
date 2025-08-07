import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Separator } from "../components/ui/separator";
import { Check, CreditCard, Shield, Award, Video, Book } from "lucide-react";
import { useToast } from "../hooks/use-toast";
import ApplePayButton from "../components/ApplePayButton";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const PaymentPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleApplePaySuccess = () => {
    toast({
      title: "Paiement Apple Pay réussi !",
      description: "Redirection vers la page de confirmation...",
    });
    // Redirection vers la page de succès après un court délai
    setTimeout(() => {
      window.location.href = "/payment/success?session_id=apple_pay_success";
    }, 2000);
  };

  const handleApplePayError = (error) => {
    console.error("Apple Pay error:", error);
    toast({
      title: "Erreur Apple Pay",
      description: "Le paiement n'a pas pu être traité. Essayez avec une carte.",
      variant: "destructive"
    });
  };

  const courseFeatures = [
    "8 modules de formation professionnelle",
    "Vidéos HD avec lecteur avancé",
    "Exercices pratiques et corrections",
    "Système de progression et badges",
    "Accès à vie à tout le contenu",
    "Certificat de formation inclus",
    "Support technique inclus",
    "Mises à jour gratuites futures"
  ];

  const handlePayment = async () => {
    setIsLoading(true);
    
    try {
      // Récupérer l'URL d'origine dynamiquement
      const originUrl = window.location.origin;
      
      // Créer la session de paiement
      const response = await axios.post(`${API}/payments/checkout/session`, {
        package_id: "video_course",
        origin_url: originUrl
      });

      // Rediriger vers Stripe Checkout
      if (response.data.url) {
        window.location.href = response.data.url;
      } else {
        throw new Error("URL de paiement non reçue");
      }
      
    } catch (error) {
      console.error("Erreur de paiement:", error);
      toast({
        title: "Erreur de paiement",
        description: error.response?.data?.detail || "Une erreur est survenue lors de l'initialisation du paiement",
        variant: "destructive"
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 px-6 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-800 mb-4">
            Accédez à la Formation Complète
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Maîtrisez la vidéographie smartphone avec notre formation professionnelle 
            de 8 modules progressifs conçus par des experts.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Détails de la formation */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="text-2xl text-gray-800 flex items-center">
                <Video className="mr-2 h-8 w-8 text-amber-600" />
                Formation Vidéographie Smartphone
              </CardTitle>
              <CardDescription className="text-lg">
                Tout ce dont vous avez besoin pour créer des vidéos professionnelles
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-4 bg-amber-50 rounded-lg">
                    <Book className="h-8 w-8 text-amber-600 mx-auto mb-2" />
                    <div className="font-semibold text-gray-800">8 Modules</div>
                    <div className="text-sm text-gray-600">Formation complète</div>
                  </div>
                  <div className="p-4 bg-amber-50 rounded-lg">
                    <Award className="h-8 w-8 text-amber-600 mx-auto mb-2" />
                    <div className="font-semibold text-gray-800">Certificat</div>
                    <div className="text-sm text-gray-600">Validation officielle</div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-800 mb-3">Ce que vous obtenez :</h4>
                  <ul className="space-y-2">
                    {courseFeatures.map((feature, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <Check className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Carte de paiement */}
          <Card className="h-fit">
            <CardHeader className="text-center">
              <CardTitle className="text-3xl text-gray-800">
                Accès Complet
              </CardTitle>
              <CardDescription>
                Paiement unique - Accès à vie
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Prix */}
              <div className="text-center">
                <div className="text-6xl font-bold text-amber-600 mb-2">50€</div>
                <p className="text-gray-600">Paiement unique - Aucun abonnement</p>
                <Badge className="bg-green-100 text-green-800 mt-2">
                  💰 Garantie 30 jours satisfait ou remboursé
                </Badge>
              </div>

              {/* Bouton Apple Pay */}
              <ApplePayButton
                amount={50}
                onPaymentSuccess={handleApplePaySuccess}
                onPaymentError={handleApplePayError}
              />

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <Separator className="w-full" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="bg-white px-2 text-gray-500">Ou</span>
                </div>
              </div>

              {/* Bouton de paiement Stripe */}
              <Button
                onClick={handlePayment}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white py-6 text-lg font-semibold"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent mr-2"></div>
                    Redirection vers Stripe...
                  </>
                ) : (
                  <>
                    <CreditCard className="mr-2 h-5 w-5" />
                    Payer avec Carte - 50€
                  </>
                )}
              </Button>

              {/* Sécurité */}
              <div className="flex items-center justify-center space-x-2 text-gray-500 text-sm">
                <Shield className="h-4 w-4" />
                <span>Paiement sécurisé par Stripe</span>
              </div>

              <div className="text-center space-y-2">
                <p className="text-sm text-gray-600">
                  ✓ Paiement sécurisé SSL
                </p>
                <p className="text-sm text-gray-600">
                  ✓ Cartes Visa, MasterCard, American Express
                </p>
                <p className="text-sm text-gray-600">
                  ✓ Accès immédiat après paiement
                </p>
              </div>

              {/* Témoignage rapide */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-700 italic mb-2">
                  "Cette formation m'a permis de passer de débutant à créateur de contenus vidéo professionnels. Les techniques enseignées sont applicables immédiatement !"
                </p>
                <p className="text-xs text-gray-500">- Marie L., Entrepreneure</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;