import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { 
  Play, 
  CheckCircle, 
  Clock, 
  ArrowLeft, 
  ArrowRight, 
  Video, 
  PenTool, 
  Award,
  Download
} from "lucide-react";
import VideoPlayer from "../components/VideoPlayer";
import PaymentGuard from "../components/PaymentGuard";
import { useToast } from "../hooks/use-toast";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ModuleDetailPage = () => {
  const { id } = useParams();
  const { toast } = useToast();
  const [module, setModule] = useState(null);
  const [videos, setVideos] = useState([]);
  const [currentVideo, setCurrentVideo] = useState(0);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    fetchModuleData();
    
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [id]);

  const fetchModuleData = async () => {
    try {
      // Récupérer les données du module
      const moduleResponse = await axios.get(`${API}/modules/${id}`);
      setModule(moduleResponse.data);

      // Récupérer les vidéos du module
      const videosResponse = await axios.get(`${API}/modules/${id}/videos`);
      setVideos(videosResponse.data);
    } catch (error) {
      console.error('Error fetching module data:', error);
    }
  };

  const handleVideoComplete = () => {
    toast({
      title: "Vidéo terminée !",
      description: "Vous pouvez maintenant passer à la vidéo suivante.",
    });
  };

  const handleExerciseComplete = (exerciseId) => {
    toast({
      title: "Exercice complété !",
      description: "Excellent travail ! Continuez comme ça.",
    });
  };

  if (!module) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  const ModuleContent = () => (
    <div 
      className="min-h-screen pt-20 px-6"
      style={{
        background: `linear-gradient(135deg, #0a0a0a 0%, #8B4513 50%, #F5F5DC 100%)`,
        transform: `translateY(${scrollY * 0.05}px)`
      }}
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link to="/modules">
            <Button variant="outline" className="mb-4 border-amber-400 text-amber-100 hover:bg-amber-400 hover:text-black">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour aux Modules
            </Button>
          </Link>
          
          <div className="bg-gradient-to-r from-amber-100 to-white rounded-xl p-8 border border-amber-300">
            <div className="flex items-start justify-between mb-4">
              <div>
                <Badge className="bg-amber-600 text-white mb-2">Module {id}</Badge>
                <h1 className="text-4xl font-bold text-gray-800 mb-2">{module?.title}</h1>
                <p className="text-lg text-gray-600 mb-4">{module?.description}</p>
              </div>
              <Award className="h-12 w-12 text-amber-600" />
            </div>
            
            <div className="flex items-center gap-6 text-sm text-gray-600 mb-4">
              <span className="flex items-center">
                <Clock className="mr-1 h-4 w-4" />
                {module?.duration}
              </span>
              <Badge variant="outline">{module?.difficulty}</Badge>
              <span className="flex items-center">
                <Video className="mr-1 h-4 w-4" />
                {videos?.length || 0} vidéos
              </span>
              <span className="flex items-center">
                <PenTool className="mr-1 h-4 w-4" />
                {module?.exercises?.length || 0} exercices
              </span>
            </div>

            {module?.status === 'in_progress' && (
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-700">Progression</span>
                  <span className="font-medium text-gray-700">{module?.progress || 0}%</span>
                </div>
                <Progress value={module?.progress || 0} className="h-3" />
              </div>
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Video Player */}
          <div className="lg:col-span-2">
            <Card className="bg-black border-amber-400">
              <CardContent className="p-0">
                <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden">
                  {videos && videos.length > 0 && currentVideo < videos.length ? (
                    <VideoPlayer 
                      videoId={videos[currentVideo]?.id}
                      onVideoComplete={handleVideoComplete}
                      autoPlay={false}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="text-center text-white">
                        <Play className="h-16 w-16 mx-auto mb-4 text-amber-400" />
                        <h3 className="text-xl font-semibold mb-2">
                          Module en préparation
                        </h3>
                        <p className="text-gray-300 mb-4">
                          Les vidéos seront bientôt disponibles
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Content Tabs */}
            <Tabs defaultValue="content" className="mt-6">
              <TabsList className="grid w-full grid-cols-3 bg-amber-100">
                <TabsTrigger value="content" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
                  Contenu
                </TabsTrigger>
                <TabsTrigger value="exercises" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
                  Exercices
                </TabsTrigger>
                <TabsTrigger value="resources" className="data-[state=active]:bg-amber-600 data-[state=active]:text-white">
                  Ressources
                </TabsTrigger>
              </TabsList>

              <TabsContent value="content" className="mt-4">
                <Card className="bg-gradient-to-b from-white to-amber-50 border-amber-300">
                  <CardHeader>
                    <CardTitle className="text-gray-800">Points Clés du Module</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {module?.keyTopics?.map((topic, index) => (
                        <li key={index} className="flex items-start space-x-3">
                          <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                          <span className="text-gray-700">{topic}</span>
                        </li>
                      )) || (
                        <li className="text-gray-500 italic">Contenu en cours de préparation...</li>
                      )}
                    </ul>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="exercises" className="mt-4">
                <div className="space-y-4">
                  {module?.exercises?.length > 0 ? module.exercises.map((exercise, index) => (
                    <Card key={exercise.id} className="bg-gradient-to-b from-white to-amber-50 border-amber-300">
                      <CardHeader>
                        <CardTitle className="text-gray-800">Exercice Pratique #{index + 1}</CardTitle>
                        <CardDescription>{exercise.title}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-600 mb-4">{exercise.description}</p>
                        <Button 
                          className="bg-green-600 hover:bg-green-700"
                          onClick={() => handleExerciseComplete(exercise.id)}
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          {exercise.completed ? 'Terminé' : 'Marquer comme Terminé'}
                        </Button>
                      </CardContent>
                    </Card>
                  )) : (
                    <Card className="bg-gradient-to-b from-white to-amber-50 border-amber-300">
                      <CardContent className="p-6">
                        <p className="text-gray-500 italic text-center">Exercices en cours de préparation...</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="resources" className="mt-4">
                <Card className="bg-gradient-to-b from-white to-amber-50 border-amber-300">
                  <CardHeader>
                    <CardTitle className="text-gray-800">Ressources Téléchargeables</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {module?.resources?.length > 0 ? (
                      <div className="space-y-3">
                        {module.resources.map((resource) => (
                          <div key={resource.id} className="flex items-center justify-between p-3 bg-white rounded border border-amber-200">
                            <span className="text-gray-700">{resource.title}</span>
                            <Button size="sm" variant="outline">
                              <Download className="mr-2 h-4 w-4" />
                              Télécharger
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 italic text-center">Ressources en cours de préparation...</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Video Playlist */}
            <Card className="bg-black/20 border-amber-400 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Video className="mr-2 h-5 w-5 text-amber-400" />
                  Liste des Vidéos
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="space-y-1">
                  {videos && videos.length > 0 ? videos.map((video, index) => (
                    <div
                      key={video.id}
                      className={`
                        p-3 cursor-pointer transition-colors duration-200 border-b border-amber-400/20 last:border-b-0
                        ${currentVideo === index 
                          ? 'bg-amber-600 text-white' 
                          : 'text-amber-100 hover:bg-amber-600/20'
                        }
                      `}
                      onClick={() => setCurrentVideo(index)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="flex-shrink-0">
                            {video.watched ? (
                              <CheckCircle className="h-5 w-5 text-green-400" />
                            ) : (
                              <Play className="h-5 w-5" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-sm">{video.title}</p>
                            <p className="text-xs opacity-75">{formatDuration(video.duration)}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )) : (
                    <div className="p-4 text-center text-amber-100">
                      <p className="text-sm">Aucune vidéo disponible</p>
                      <p className="text-xs opacity-75">Contenu en cours d'ajout</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Navigation */}
            <Card className="bg-gradient-to-b from-white to-amber-50 border-amber-300">
              <CardHeader>
                <CardTitle className="text-gray-800">Navigation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {parseInt(id) > 1 && (
                  <Link to={`/module/${parseInt(id) - 1}`}>
                    <Button variant="outline" className="w-full justify-start">
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Module Précédent
                    </Button>
                  </Link>
                )}
                
                {parseInt(id) < 8 && (
                  <Link to={`/module/${parseInt(id) + 1}`}>
                    <Button className="w-full justify-start bg-amber-600 hover:bg-amber-700">
                      Module Suivant
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                )}
                
                <Link to="/modules">
                  <Button variant="outline" className="w-full">
                    Retour aux Modules
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );

  const formatDuration = (seconds) => {
    if (!seconds) return "Non définie";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <PaymentGuard>
      <ModuleContent />
    </PaymentGuard>
  );
};

export default ModuleDetailPage;