import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { XCircle, ArrowLeft, CreditCard } from "lucide-react";
import { Link } from "react-router-dom";

const PaymentCancelPage = () => {
  return (
    <div className="min-h-screen pt-20 px-6 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-2xl mx-auto">
        <Card className="shadow-lg border-0">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-3xl text-gray-800">
              Paiement Annulé
            </CardTitle>
            <CardDescription>
              Votre paiement n'a pas été traité
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <XCircle className="h-16 w-16 text-orange-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-700 mb-2">
                Aucun paiement effectué
              </h2>
              <p className="text-gray-600 mb-6">
                Vous avez annulé votre paiement. Aucune charge n'a été effectuée sur votre carte.
                Vous pouvez réessayer quand vous le souhaitez.
              </p>
              
              <div className="space-y-3">
                <Link to="/payment">
                  <Button className="w-full bg-amber-600 hover:bg-amber-700 text-white">
                    <CreditCard className="mr-2 h-4 w-4" />
                    Réessayer le Paiement
                  </Button>
                </Link>
                <Link to="/">
                  <Button variant="outline" className="w-full">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Retour à l'Accueil
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Rappel des avantages */}
        <div className="mt-8 text-center">
          <Card className="bg-amber-50 border-amber-200">
            <CardContent className="pt-6">
              <h3 className="font-semibold text-amber-800 mb-2">
                💡 Rappel : Ce que vous obtenez avec la formation
              </h3>
              <div className="text-amber-700 text-sm space-y-1">
                <p>✓ 8 modules de formation professionnelle</p>
                <p>✓ Accès à vie à tout le contenu</p>
                <p>✓ Système de progression et certificat</p>
                <p>✓ 30 jours satisfait ou remboursé</p>
              </div>
              <p className="text-amber-600 font-semibold mt-4">
                Seulement 50€ - Paiement unique
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PaymentCancelPage;