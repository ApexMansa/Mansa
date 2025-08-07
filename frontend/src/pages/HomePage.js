import React, { useEffect, useState } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Play, Camera, Award, Users } from "lucide-react";
import { Link } from "react-router-dom";

const HomePage = () => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section avec Parallax */}
      <section 
        className="relative h-screen flex items-center justify-center overflow-hidden"
        style={{
          background: `linear-gradient(135deg, #0a0a0a 0%, #8B4513 50%, #F5F5DC 100%)`,
          transform: `translateY(${scrollY * 0.5}px)`
        }}
      >
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `url("https://customer-assets.emergentagent.com/job_36758a68-0cfd-4151-8708-c95476bec8e8/artifacts/cs5350a7_Kanji_studio_FULL-2")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            transform: `translateY(${scrollY * 0.3}px)`
          }}
        />
        
        <div className="relative z-10 text-center text-white max-w-4xl mx-auto px-6">
          <h1 className="text-6xl font-bold mb-6 animate-fade-in">
            Maîtrisez la Vidéographie
            <span className="block text-amber-300">avec votre Smartphone</span>
          </h1>
          <p className="text-xl mb-8 opacity-90">
            Apprenez les techniques professionnelles de composition, cadrage, montage et narration
            à travers 8 modules progressifs conçus par des experts.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link to="/payment">
              <Button size="lg" className="bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white px-8 py-3 text-lg">
                <Play className="mr-2 h-5 w-5" />
                Acheter la Formation - 50€
              </Button>
            </Link>
            <Link to="/progress">
              <Button variant="outline" size="lg" className="border-white text-white hover:bg-white hover:text-black px-8 py-3 text-lg">
                <Award className="mr-2 h-5 w-5" />
                Voir mes Progrès
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section 
        className="py-20 px-6"
        style={{
          background: `linear-gradient(45deg, #8B4513 0%, #F5F5DC 100%)`,
          transform: `translateY(${scrollY * 0.1}px)`
        }}
      >
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <Card className="bg-black/20 border-amber-400 backdrop-blur-sm">
              <CardHeader>
                <Camera className="h-12 w-12 text-amber-400 mx-auto mb-4" />
                <CardTitle className="text-2xl text-white">8 Modules</CardTitle>
                <CardDescription className="text-amber-100">
                  Formation complète et progressive
                </CardDescription>
              </CardHeader>
            </Card>
            
            <Card className="bg-black/20 border-amber-400 backdrop-blur-sm">
              <CardHeader>
                <Users className="h-12 w-12 text-amber-400 mx-auto mb-4" />
                <CardTitle className="text-2xl text-white">+5000 Élèves</CardTitle>
                <CardDescription className="text-amber-100">
                  Déjà formés avec succès
                </CardDescription>
              </CardHeader>
            </Card>
            
            <Card className="bg-black/20 border-amber-400 backdrop-blur-sm">
              <CardHeader>
                <Award className="h-12 w-12 text-amber-400 mx-auto mb-4" />
                <CardTitle className="text-2xl text-white">Certificat</CardTitle>
                <CardDescription className="text-amber-100">
                  Validation de vos compétences
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Modules Preview */}
      <section 
        className="py-20 px-6"
        style={{
          background: `linear-gradient(225deg, #F5F5DC 0%, #0a0a0a 100%)`,
          transform: `translateY(${scrollY * 0.05}px)`
        }}
      >
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12 text-white">
            Découvrez nos Modules de Formation
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {['Composition', 'Cadrage', 'Éclairage', 'Stabilisation', 'Audio', 'Montage', 'Narration', 'Post-production'].map((module, index) => (
              <Card key={index} className="bg-gradient-to-b from-amber-100 to-amber-50 border-amber-300 hover:shadow-xl transition-all duration-300 hover:scale-105">
                <CardHeader className="text-center">
                  <Badge className="w-fit mx-auto mb-2 bg-amber-600">Module {index + 1}</Badge>
                  <CardTitle className="text-lg text-gray-800">{module}</CardTitle>
                  <CardDescription className="text-gray-600">
                    Techniques professionnelles
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link to="/modules">
              <Button size="lg" className="bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white px-8 py-3">
                Voir Tous les Modules
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;