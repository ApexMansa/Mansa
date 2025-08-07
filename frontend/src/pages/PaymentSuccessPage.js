import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { CheckCircle, Loader2, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useToast } from "../hooks/use-toast";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const PaymentSuccessPage = () => {
  const [paymentStatus, setPaymentStatus] = useState("checking"); // checking, success, failed, timeout
  const [paymentData, setPaymentData] = useState(null);
  const { toast } = useToast();

  // Fonction pour récupérer les paramètres URL
  const getUrlParameter = (name) => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(name);
  };

  // Fonction pour vérifier le statut du paiement
  const checkPaymentStatus = async (sessionId, attempts = 0) => {
    const maxAttempts = 5;
    const pollInterval = 2000; // 2 secondes

    if (attempts >= maxAttempts) {
      setPaymentStatus("timeout");
      toast({
        title: "Délai dépassé",
        description: "Vérification du paiement en cours. Veuillez vérifier votre email.",
        variant: "destructive"
      });
      return;
    }

    try {
      const response = await axios.get(`${API}/payments/checkout/status/${sessionId}`);
      
      if (response.data.payment_status === 'paid') {
        setPaymentStatus("success");
        setPaymentData(response.data);
        toast({
          title: "Paiement réussi !",
          description: "Votre accès à la formation est maintenant activé."
        });
        return;
      } else if (response.data.status === 'expired') {
        setPaymentStatus("failed");
        toast({
          title: "Session expirée",
          description: "La session de paiement a expiré.",
          variant: "destructive"
        });
        return;
      }

      // Si le paiement est encore en attente, continuer la vérification
      setTimeout(() => checkPaymentStatus(sessionId, attempts + 1), pollInterval);
      
    } catch (error) {
      console.error("Erreur lors de la vérification:", error);
      setPaymentStatus("failed");
      toast({
        title: "Erreur de vérification",
        description: "Impossible de vérifier le statut du paiement.",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    const sessionId = getUrlParameter('session_id');
    if (sessionId) {
      checkPaymentStatus(sessionId);
    } else {
      setPaymentStatus("failed");
    }
  }, []);

  const renderContent = () => {
    switch (paymentStatus) {
      case "checking":
        return (
          <div className="text-center py-8">
            <Loader2 className="h-16 w-16 animate-spin text-amber-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Vérification de votre paiement...
            </h2>
            <p className="text-gray-600">
              Nous confirmons votre transaction avec Stripe. Cela ne prendra que quelques secondes.
            </p>
          </div>
        );

      case "success":
        return (
          <div className="text-center py-8">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-green-700 mb-2">
              Paiement Confirmé !
            </h2>
            <p className="text-gray-600 mb-6">
              Félicitations ! Votre accès à la formation complète est maintenant activé.
              Vous pouvez commencer à apprendre immédiatement.
            </p>
            
            {paymentData && (
              <div className="bg-green-50 p-4 rounded-lg mb-6 text-left">
                <h3 className="font-semibold text-green-800 mb-2">Détails de la transaction :</h3>
                <div className="text-sm text-green-700 space-y-1">
                  <p>💳 Montant : {(paymentData.amount_total / 100).toFixed(2)} {paymentData.currency.toUpperCase()}</p>
                  <p>🎯 Formation : Vidéographie Smartphone Complète</p>
                  <p>✅ Accès : Immédiat et à vie</p>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <Link to="/modules">
                <Button className="w-full bg-green-600 hover:bg-green-700 text-white">
                  🚀 Commencer Ma Formation
                </Button>
              </Link>
              <Link to="/progress">
                <Button variant="outline" className="w-full">
                  📊 Voir Mon Tableau de Bord
                </Button>
              </Link>
            </div>
          </div>
        );

      case "failed":
      case "timeout":
        return (
          <div className="text-center py-8">
            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-red-700 mb-2">
              {paymentStatus === "timeout" ? "Vérification en cours..." : "Problème de paiement"}
            </h2>
            <p className="text-gray-600 mb-6">
              {paymentStatus === "timeout" 
                ? "La vérification prend plus de temps que prévu. Si votre carte a été débitée, votre accès sera activé sous peu."
                : "Il semble y avoir eu un problème avec votre paiement. Aucune charge n'a été effectuée."
              }
            </p>
            
            <div className="space-y-3">
              <Link to="/payment">
                <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white">
                  🔄 Réessayer le Paiement
                </Button>
              </Link>
              <Link to="/">
                <Button variant="outline" className="w-full">
                  🏠 Retour à l'Accueil
                </Button>
              </Link>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen pt-20 px-6 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-2xl mx-auto">
        <Card className="shadow-lg border-0">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-3xl text-gray-800">
              Traitement de votre Paiement
            </CardTitle>
            <CardDescription>
              Formation Vidéographie Smartphone
            </CardDescription>
          </CardHeader>
          <CardContent>
            {renderContent()}
          </CardContent>
        </Card>

        {/* Informations supplémentaires */}
        {paymentStatus === "success" && (
          <div className="mt-8 text-center">
            <Card className="bg-amber-50 border-amber-200">
              <CardContent className="pt-6">
                <h3 className="font-semibold text-amber-800 mb-2">🎉 Bienvenue dans la formation !</h3>
                <p className="text-amber-700 text-sm">
                  Un email de confirmation a été envoyé avec tous les détails. 
                  Vous avez maintenant accès à tous les modules, vidéos et ressources de la formation.
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentSuccessPage;