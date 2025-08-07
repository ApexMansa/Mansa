import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Lock, CreditCard, Video } from "lucide-react";
import { Link } from "react-router-dom";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const PaymentGuard = ({ children, showPreview = false }) => {
  const [hasAccess, setHasAccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkUserAccess();
  }, []);

  const checkUserAccess = async () => {
    try {
      const response = await axios.get(`${API}/payments/user/default_user/access`);
      setHasAccess(response.data.has_access);
    } catch (error) {
      console.error("Erreur lors de la vérification de l'accès:", error);
      setHasAccess(false);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-20 px-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-amber-400 border-t-transparent mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Vérification de votre accès...</p>
        </div>
      </div>
    );
  }

  if (hasAccess) {
    return children;
  }

  // Utilisateur n'a pas accès - afficher la page de paiement requis
  return (
    <div className="min-h-screen pt-20 px-6 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <Lock className="h-16 w-16 text-amber-600 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Accès Premium Requis
          </h1>
          <p className="text-xl text-gray-600">
            Cette section est réservée aux membres ayant acheté la formation complète.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Aperçu du contenu si activé */}
          {showPreview && (
            <Card className="h-fit">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Video className="mr-2 h-6 w-6 text-amber-600" />
                  Aperçu du Contenu
                </CardTitle>
                <CardDescription>
                  Voici ce à quoi vous aurez accès après votre achat
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 bg-gray-50">
                    <div className="text-center text-gray-500">
                      <Video className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p className="font-medium">Contenu Premium</p>
                      <p className="text-sm">Vidéos de formation exclusives</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-amber-50 rounded border border-amber-200">
                      <div className="text-sm text-amber-800">
                        <div className="font-semibold">8 Modules</div>
                        <div>Formation complète</div>
                      </div>
                    </div>
                    <div className="p-3 bg-amber-50 rounded border border-amber-200">
                      <div className="text-sm text-amber-800">
                        <div className="font-semibold">Exercices</div>
                        <div>Pratique guidée</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Call to Action */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="text-2xl text-center text-gray-800">
                Débloquez Votre Formation
              </CardTitle>
              <CardDescription className="text-center">
                Accès complet pour seulement 50€
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-amber-600 mb-2">50€</div>
                <p className="text-gray-600">Paiement unique - Accès à vie</p>
              </div>

              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Accès immédiat à tous les modules</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Vidéos HD avec lecteur avancé</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Système de progression et badges</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Certificat de formation inclus</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>30 jours satisfait ou remboursé</span>
                </div>
              </div>

              <Link to="/payment">
                <Button className="w-full bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white py-6 text-lg">
                  <CreditCard className="mr-2 h-5 w-5" />
                  Acheter Maintenant - 50€
                </Button>
              </Link>

              <p className="text-xs text-gray-500 text-center">
                Paiement sécurisé par Stripe • Satisfaction garantie
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PaymentGuard;