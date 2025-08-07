import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { Award, Star, Trophy, Target, CheckCircle, Clock, Camera } from "lucide-react";
import PaymentGuard from "../components/PaymentGuard";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ProgressPage = () => {
  const [userProgress, setUserProgress] = useState(null);
  const [badges, setBadges] = useState([]);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    fetchUserProgress();
    fetchUserBadges();
    
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const fetchUserProgress = async () => {
    try {
      const response = await axios.get(`${API}/users/default_user/progress`);
      setUserProgress(response.data);
    } catch (error) {
      console.error('Error fetching user progress:', error);
      // Données par défaut en cas d'erreur
      setUserProgress({
        total_modules: 8,
        completed_modules: 0,
        overall_progress: 0,
        total_watch_time: 0,
        exercises_completed: 0,
        badges_earned: 0
      });
    }
  };

  const fetchUserBadges = async () => {
    try {
      const response = await axios.get(`${API}/users/default_user/badges`);
      setBadges(response.data);
    } catch (error) {
      console.error('Error fetching badges:', error);
      // Données par défaut
      setBadges([]);
    }
  };

  if (!userProgress) {
    return (
      <div className="min-h-screen pt-20 px-6 flex items-center justify-center bg-gradient-to-b from-gray-50 to-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-amber-400 border-t-transparent mx-auto mb-4"></div>
          <p className="text-lg text-gray-600">Chargement de vos progrès...</p>
        </div>
      </div>
    );
  }

  return (
    <PaymentGuard>
      <div 
        className="min-h-screen pt-20 px-6"
        style={{
          background: `linear-gradient(225deg, #F5F5DC 0%, #8B4513 50%, #0a0a0a 100%)`,
          transform: `translateY(${scrollY * 0.1}px)`
        }}
      >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            Mes Progrès
          </h1>
          <p className="text-xl text-amber-100">
            Suivez votre évolution et débloquez des badges !
          </p>
        </div>

        {/* Global Progress */}
        <Card 
          className="mb-12 bg-gradient-to-r from-amber-100 to-white border-amber-300"
          style={{ transform: `translateY(${scrollY * 0.05}px)` }}
        >
          <CardHeader>
            <CardTitle className="text-2xl text-gray-800 flex items-center">
              <Trophy className="mr-2 h-8 w-8 text-amber-600" />
              Progression Globale
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-amber-600 mb-2">
                  {userProgress.completed_modules}/{userProgress.total_modules}
                </div>
                <p className="text-gray-600">Modules Terminés</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-amber-600 mb-2">
                  {userProgress.total_watch_time}h
                </div>
                <p className="text-gray-600">Temps de Visionnage</p>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-amber-600 mb-2">
                  {userProgress.exercises_completed}
                </div>
                <p className="text-gray-600">Exercices Réalisés</p>
              </div>
            </div>
            
            <div className="mt-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-700 font-medium">Progression</span>
                <span className="text-gray-700 font-medium">{userProgress.overall_progress}%</span>
              </div>
              <Progress value={userProgress.overall_progress} className="h-4" />
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Badges Section */}
          <Card 
            className="bg-black/20 border-amber-400 backdrop-blur-sm"
            style={{ transform: `translateY(${scrollY * 0.03}px)` }}
          >
            <CardHeader>
              <CardTitle className="text-white flex items-center">
                <Award className="mr-2 h-6 w-6 text-amber-400" />
                Mes Badges
              </CardTitle>
              <CardDescription className="text-amber-100">
                {badges.filter(b => b.earned).length} sur {badges.length} badges débloqués
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {badges.map((badge) => (
                  <div 
                    key={badge.id}
                    className={`
                      p-4 rounded-lg text-center transition-all duration-300
                      ${badge.earned 
                        ? 'bg-gradient-to-b from-amber-400 to-amber-500 text-white shadow-lg' 
                        : 'bg-gray-700 text-gray-400'
                      }
                    `}
                  >
                    <div className="text-2xl mb-2">{badge.icon}</div>
                    <h4 className="font-medium text-sm">{badge.name}</h4>
                    <p className="text-xs mt-1 opacity-80">{badge.description}</p>
                    {badge.earned && (
                      <Badge className="mt-2 bg-green-600 text-white text-xs">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        Obtenu
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card 
            className="bg-gradient-to-b from-white to-amber-50 border-amber-300"
            style={{ transform: `translateY(${scrollY * 0.02}px)` }}
          >
            <CardHeader>
              <CardTitle className="text-gray-800 flex items-center">
                <Clock className="mr-2 h-6 w-6 text-amber-600" />
                Activité Récente
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {userProgress.recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-white rounded-lg shadow-sm">
                    <div className="flex-shrink-0">
                      {activity.type === 'module_completed' && <CheckCircle className="h-5 w-5 text-green-500" />}
                      {activity.type === 'exercise_completed' && <Target className="h-5 w-5 text-blue-500" />}
                      {activity.type === 'badge_earned' && <Award className="h-5 w-5 text-amber-500" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">{activity.title}</p>
                      <p className="text-xs text-gray-500">{activity.description}</p>
                      <p className="text-xs text-gray-400 mt-1">{activity.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Module Progress Details */}
          <Card 
            className="lg:col-span-2 bg-gradient-to-r from-amber-50 to-white border-amber-300"
            style={{ transform: `translateY(${scrollY * 0.01}px)` }}
          >
            <CardHeader>
              <CardTitle className="text-gray-800 flex items-center">
                <Camera className="mr-2 h-6 w-6 text-amber-600" />
                Détail par Module
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {userProgress.moduleDetails.map((module) => (
                  <div key={module.id} className="p-4 bg-white rounded-lg shadow-sm border border-amber-200">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-800">{module.name}</h4>
                      {module.completed && <CheckCircle className="h-5 w-5 text-green-500" />}
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Progression</span>
                        <span className="text-gray-600">{module.progress}%</span>
                      </div>
                      <Progress value={module.progress} className="h-2" />
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Vidéos: {module.videosWatched}/{module.totalVideos}</span>
                        <span>Exercices: {module.exercisesCompleted}/{module.totalExercises}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PaymentGuard>
  );
};

export default ProgressPage;