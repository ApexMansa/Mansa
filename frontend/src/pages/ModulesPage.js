import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { Play, Lock, CheckCircle, Clock, Award } from "lucide-react";
import { Link } from "react-router-dom";
import PaymentGuard from "../components/PaymentGuard";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ModulesPage = () => {
  const [modules, setModules] = useState([]);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    fetchModules();
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const fetchModules = async () => {
    try {
      const response = await axios.get(`${API}/modules/`);
      setModules(response.data);
    } catch (error) {
      console.error('Error fetching modules:', error);
      // En cas d'erreur, on peut garder un fallback
      setModules([]);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'in_progress':
        return <Play className="h-5 w-5 text-amber-500" />;
      default:
        return <Lock className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'in_progress':
        return 'bg-amber-500';
      default:
        return 'bg-gray-400';
    }
  };

  const ModulesContent = () => (
    <div 
      className="min-h-screen pt-20 px-6"
      style={{
        background: `linear-gradient(135deg, #0a0a0a 0%, #8B4513 50%, #F5F5DC 100%)`,
        transform: `translateY(${scrollY * 0.1}px)`
      }}
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            Modules de Formation
          </h1>
          <p className="text-xl text-amber-100 max-w-3xl mx-auto">
            8 modules progressifs pour maîtriser la vidéographie smartphone. 
            Chaque module combine théorie, pratique et exercices.
          </p>
        </div>

        {/* Progress Overview */}
        <Card className="mb-12 bg-black/20 border-amber-400 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Award className="mr-2 h-6 w-6 text-amber-400" />
              Votre Progression Globale
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <span className="text-amber-100">Modules complétés: 2/8</span>
              <span className="text-amber-100">25% terminé</span>
            </div>
            <Progress value={25} className="h-3 bg-gray-700" />
          </CardContent>
        </Card>

        {/* Modules Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {modules.map((module, index) => (
            <Card 
              key={module.id} 
              className={`
                transition-all duration-300 hover:scale-105 hover:shadow-2xl
                ${module.status === 'locked' 
                  ? 'bg-gray-800/50 border-gray-600' 
                  : 'bg-gradient-to-br from-amber-50 to-white border-amber-300'
                }
              `}
              style={{
                transform: `translateY(${scrollY * 0.02 * (index + 1)}px)`
              }}
            >
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge className={`${getStatusColor(module.status)} text-white`}>
                    Module {index + 1}
                  </Badge>
                  {getStatusIcon(module.status)}
                </div>
                <CardTitle className={`text-xl ${module.status === 'locked' ? 'text-gray-400' : 'text-gray-800'}`}>
                  {module.title}
                </CardTitle>
                <CardDescription className={module.status === 'locked' ? 'text-gray-500' : 'text-gray-600'}>
                  {module.description}
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  {/* Duration & Difficulty */}
                  <div className="flex items-center justify-between text-sm">
                    <span className={`flex items-center ${module.status === 'locked' ? 'text-gray-500' : 'text-gray-600'}`}>
                      <Clock className="mr-1 h-4 w-4" />
                      {module.duration}
                    </span>
                    <Badge variant="outline" className={module.status === 'locked' ? 'text-gray-500 border-gray-500' : ''}>
                      {module.difficulty}
                    </Badge>
                  </div>

                  {/* Progress for current module */}
                  {module.status === 'in_progress' && (
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span className="text-gray-600">Progression</span>
                        <span className="text-gray-600">{module.progress}%</span>
                      </div>
                      <Progress value={module.progress} className="h-2" />
                    </div>
                  )}

                  {/* Key Topics */}
                  <div>
                    <h4 className={`font-medium mb-2 ${module.status === 'locked' ? 'text-gray-500' : 'text-gray-800'}`}>
                      Points clés :
                    </h4>
                    <ul className={`list-disc list-inside text-sm space-y-1 ${module.status === 'locked' ? 'text-gray-500' : 'text-gray-600'}`}>
                      {module.keyTopics.slice(0, 3).map((topic, idx) => (
                        <li key={idx}>{topic}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Action Button */}
                  <div className="pt-4">
                    {module.status === 'locked' ? (
                      <Button disabled variant="outline" className="w-full">
                        <Lock className="mr-2 h-4 w-4" />
                        Verrouillé
                      </Button>
                    ) : (
                      <Link to={`/module/${module.id}`} className="block">
                        <Button 
                          className="w-full bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white"
                        >
                          {module.status === 'completed' ? (
                            <>
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Revoir le Module
                            </>
                          ) : (
                            <>
                              <Play className="mr-2 h-4 w-4" />
                              {module.status === 'in_progress' ? 'Continuer' : 'Commencer'}
                            </>
                          )}
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <PaymentGuard showPreview={true}>
      <ModulesContent />
    </PaymentGuard>
  );
};

export default ModulesPage;