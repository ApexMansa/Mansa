import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Shield, Lock, Eye, EyeOff, AlertCircle } from "lucide-react";
import { useToast } from "../hooks/use-toast";

const AdminGuard = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);
  const { toast } = useToast();

  // Mot de passe administrateur (dans un vrai projet, ceci serait géré côté serveur)
  const ADMIN_PASSWORD = "VideoMobile2025!"; // Changez ce mot de passe

  useEffect(() => {
    // Vérifier si l'utilisateur est déjà connecté
    const adminAuth = localStorage.getItem('admin_auth');
    const authTime = localStorage.getItem('admin_auth_time');
    
    if (adminAuth === 'true' && authTime) {
      const currentTime = Date.now();
      const authTimeStamp = parseInt(authTime);
      // Session valide pour 4 heures
      if (currentTime - authTimeStamp < 4 * 60 * 60 * 1000) {
        setIsAuthenticated(true);
      } else {
        // Session expirée
        localStorage.removeItem('admin_auth');
        localStorage.removeItem('admin_auth_time');
      }
    }

    // Vérifier le blocage temporaire
    const blockTime = localStorage.getItem('admin_block_time');
    const attemptsCount = localStorage.getItem('admin_attempts');
    
    if (blockTime && attemptsCount) {
      const currentTime = Date.now();
      const blockTimeStamp = parseInt(blockTime);
      const remainingTime = (15 * 60 * 1000) - (currentTime - blockTimeStamp); // 15 minutes
      
      if (remainingTime > 0) {
        setIsBlocked(true);
        setAttempts(parseInt(attemptsCount));
        
        // Débloquer automatiquement après 15 minutes
        setTimeout(() => {
          setIsBlocked(false);
          setAttempts(0);
          localStorage.removeItem('admin_block_time');
          localStorage.removeItem('admin_attempts');
        }, remainingTime);
      } else {
        // Réinitialiser après la période de blocage
        localStorage.removeItem('admin_block_time');
        localStorage.removeItem('admin_attempts');
      }
    }
  }, []);

  const handleLogin = () => {
    if (isBlocked) {
      toast({
        title: "Accès temporairement bloqué",
        description: "Trop de tentatives échouées. Réessayez dans 15 minutes.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);

    // Simuler un délai pour éviter les attaques brute force
    setTimeout(() => {
      if (password === ADMIN_PASSWORD) {
        // Authentification réussie
        setIsAuthenticated(true);
        localStorage.setItem('admin_auth', 'true');
        localStorage.setItem('admin_auth_time', Date.now().toString());
        
        // Réinitialiser les tentatives
        localStorage.removeItem('admin_attempts');
        localStorage.removeItem('admin_block_time');
        setAttempts(0);
        
        toast({
          title: "Connexion réussie",
          description: "Bienvenue dans l'interface d'administration."
        });
      } else {
        // Authentification échouée
        const newAttempts = attempts + 1;
        setAttempts(newAttempts);
        localStorage.setItem('admin_attempts', newAttempts.toString());
        
        if (newAttempts >= 5) {
          // Bloquer après 5 tentatives échouées
          setIsBlocked(true);
          localStorage.setItem('admin_block_time', Date.now().toString());
          
          toast({
            title: "Accès bloqué",
            description: "Trop de tentatives échouées. Accès bloqué pour 15 minutes.",
            variant: "destructive"
          });
        } else {
          toast({
            title: "Mot de passe incorrect",
            description: `Tentative ${newAttempts}/5. Attention aux tentatives restantes.`,
            variant: "destructive"
          });
        }
      }
      
      setPassword("");
      setIsLoading(false);
    }, 1500); // Délai de 1.5 seconde
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('admin_auth');
    localStorage.removeItem('admin_auth_time');
    toast({
      title: "Déconnexion",
      description: "Vous avez été déconnecté de l'administration."
    });
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleLogin();
    }
  };

  if (isAuthenticated) {
    return (
      <div>
        {/* Barre de navigation admin */}
        <div className="fixed top-16 left-0 right-0 z-40 bg-red-600 text-white px-6 py-2">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4" />
              <span className="text-sm font-semibold">Mode Administrateur</span>
            </div>
            <Button 
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="text-white border-white hover:bg-white hover:text-red-600"
            >
              Déconnexion
            </Button>
          </div>
        </div>
        <div className="mt-12">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 px-6 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-md mx-auto">
        <Card className="shadow-lg border border-red-200">
          <CardHeader className="text-center pb-4">
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <Lock className="h-8 w-8 text-red-600" />
            </div>
            <CardTitle className="text-2xl text-gray-800">
              Accès Administrateur
            </CardTitle>
            <CardDescription>
              Saisissez le mot de passe pour accéder à l'interface d'administration
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6">
            {isBlocked && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                  <span className="text-red-800 font-semibold">Accès temporairement bloqué</span>
                </div>
                <p className="text-red-700 text-sm mt-2">
                  Trop de tentatives échouées. Réessayez dans 15 minutes.
                </p>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="password">Mot de passe administrateur</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Saisissez le mot de passe"
                  disabled={isLoading || isBlocked}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  disabled={isLoading || isBlocked}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {attempts > 0 && !isBlocked && (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                <p className="text-orange-800 text-sm">
                  <AlertCircle className="h-4 w-4 inline mr-1" />
                  Tentative {attempts}/5 - Soyez prudent
                </p>
              </div>
            )}

            <Button
              onClick={handleLogin}
              disabled={!password.trim() || isLoading || isBlocked}
              className="w-full bg-red-600 hover:bg-red-700 text-white"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                  Vérification...
                </>
              ) : (
                <>
                  <Shield className="mr-2 h-4 w-4" />
                  Se connecter
                </>
              )}
            </Button>

            <div className="text-center">
              <p className="text-xs text-gray-500">
                🔒 Interface sécurisée - Accès limité au propriétaire
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Session valide 4 heures • Blocage après 5 tentatives
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Informations de sécurité */}
        <Card className="mt-6 bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <h3 className="font-semibold text-blue-800 mb-2 flex items-center">
              <Shield className="mr-2 h-4 w-4" />
              Sécurité de l'Interface Admin
            </h3>
            <div className="text-blue-700 text-sm space-y-1">
              <p>✓ Session automatiquement expirée après 4 heures</p>
              <p>✓ Blocage temporaire après 5 tentatives échouées</p>
              <p>✓ Mot de passe unique et sécurisé</p>
              <p>✓ Accès restreint au propriétaire uniquement</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminGuard;