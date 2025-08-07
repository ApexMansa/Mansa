import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Label } from "../components/ui/label";
import { Progress } from "../components/ui/progress";
import { Badge } from "../components/ui/badge";
import { Upload, Video, CheckCircle, AlertCircle, Loader2, Shield } from "lucide-react";
import { useToast } from "../hooks/use-toast";
import AdminGuard from "../components/AdminGuard";
import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminPage = () => {
  const [modules, setModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState("");
  const [uploadData, setUploadData] = useState({
    title: "",
    description: "",
    order: 1
  });
  const [videoFile, setVideoFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [moduleVideos, setModuleVideos] = useState([]);
  const { toast } = useToast();

  useEffect(() => {
    fetchModules();
  }, []);

  useEffect(() => {
    if (selectedModule) {
      fetchModuleVideos(selectedModule);
    }
  }, [selectedModule]);

  const fetchModules = async () => {
    try {
      console.log('Fetching modules from:', `${API}/modules/`);
      const response = await axios.get(`${API}/modules/`);
      console.log('Modules response:', response.data);
      setModules(response.data);
    } catch (error) {
      console.error('Error fetching modules:', error.response?.data || error.message);
      toast({
        title: "Erreur",
        description: "Impossible de charger les modules",
        variant: "destructive"
      });
    }
  };

  const fetchModuleVideos = async (moduleId) => {
    try {
      const response = await axios.get(`${API}/modules/${moduleId}/videos`);
      setModuleVideos(response.data);
    } catch (error) {
      console.error("Error fetching videos:", error);
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Vérifier le type de fichier
      const allowedTypes = ['video/mp4', 'video/webm', 'video/avi', 'video/quicktime'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Type de fichier non supporté",
          description: "Utilisez MP4, WebM, AVI ou QuickTime",
          variant: "destructive"
        });
        return;
      }
      
      // Vérifier la taille (500MB max)
      if (file.size > 500 * 1024 * 1024) {
        toast({
          title: "Fichier trop volumineux",
          description: "La taille maximale est de 500MB",
          variant: "destructive"
        });
        return;
      }
      
      setVideoFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedModule || !videoFile || !uploadData.title) {
      toast({
        title: "Informations manquantes",
        description: "Veuillez remplir tous les champs obligatoires",
        variant: "destructive"
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', videoFile);
    formData.append('title', uploadData.title);
    formData.append('description', uploadData.description);
    formData.append('order', uploadData.order);

    try {
      await axios.post(
        `${API}/modules/${selectedModule}/videos/upload`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent) => {
            const progress = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(progress);
          }
        }
      );

      toast({
        title: "Upload réussi !",
        description: `La vidéo "${uploadData.title}" a été uploadée avec succès.`
      });

      // Reset form
      setUploadData({ title: "", description: "", order: 1 });
      setVideoFile(null);
      setUploadProgress(0);
      
      // Refresh videos list
      if (selectedModule) {
        fetchModuleVideos(selectedModule);
      }

    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Erreur d'upload",
        description: error.response?.data?.detail || "Une erreur est survenue",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds) => {
    if (!seconds) return "Non définie";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

const AdminPage = () => {
  const [modules, setModules] = useState([]);
  const [selectedModule, setSelectedModule] = useState("");
  const [uploadData, setUploadData] = useState({
    title: "",
    description: "",
    order: 1
  });
  const [videoFile, setVideoFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [moduleVideos, setModuleVideos] = useState([]);
  const { toast } = useToast();

  useEffect(() => {
    fetchModules();
  }, []);

  useEffect(() => {
    if (selectedModule) {
      fetchModuleVideos(selectedModule);
    }
  }, [selectedModule]);

  const fetchModules = async () => {
    try {
      console.log('Fetching modules from:', `${API}/modules/`);
      const response = await axios.get(`${API}/modules/`);
      console.log('Modules response:', response.data);
      setModules(response.data);
    } catch (error) {
      console.error('Error fetching modules:', error.response?.data || error.message);
      toast({
        title: "Erreur",
        description: "Impossible de charger les modules",
        variant: "destructive"
      });
    }
  };

  const fetchModuleVideos = async (moduleId) => {
    try {
      const response = await axios.get(`${API}/modules/${moduleId}/videos`);
      setModuleVideos(response.data);
    } catch (error) {
      console.error("Error fetching videos:", error);
    }
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Vérifier le type de fichier
      const allowedTypes = ['video/mp4', 'video/webm', 'video/avi', 'video/quicktime'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Type de fichier non supporté",
          description: "Utilisez MP4, WebM, AVI ou QuickTime",
          variant: "destructive"
        });
        return;
      }
      
      // Vérifier la taille (500MB max)
      if (file.size > 500 * 1024 * 1024) {
        toast({
          title: "Fichier trop volumineux",
          description: "La taille maximale est de 500MB",
          variant: "destructive"
        });
        return;
      }
      
      setVideoFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedModule || !videoFile || !uploadData.title) {
      toast({
        title: "Informations manquantes",
        description: "Veuillez remplir tous les champs obligatoires",
        variant: "destructive"
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', videoFile);
    formData.append('title', uploadData.title);
    formData.append('description', uploadData.description);
    formData.append('order', uploadData.order);

    try {
      await axios.post(
        `${API}/modules/${selectedModule}/videos/upload`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent) => {
            const progress = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(progress);
          }
        }
      );

      toast({
        title: "Upload réussi !",
        description: `La vidéo "${uploadData.title}" a été uploadée avec succès.`
      });

      // Reset form
      setUploadData({ title: "", description: "", order: 1 });
      setVideoFile(null);
      setUploadProgress(0);
      
      // Refresh videos list
      if (selectedModule) {
        fetchModuleVideos(selectedModule);
      }

    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Erreur d'upload",
        description: error.response?.data?.detail || "Une erreur est survenue",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDuration = (seconds) => {
    if (!seconds) return "Non définie";
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const AdminContent = () => (
    <div className="min-h-screen pt-20 px-6 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <Shield className="h-8 w-8 text-red-600" />
            <h1 className="text-4xl font-bold text-gray-800">
              Administration - Upload de Vidéos
            </h1>
          </div>
          <p className="text-lg text-gray-600">
            Interface sécurisée pour ajouter vos vidéos de formation aux modules existants
          </p>
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 mt-4">
            <p className="text-red-800 text-sm">
              <Shield className="inline h-4 w-4 mr-1" />
              Mode Administrateur Activé - Accès Protégé
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Form */}
          <Card className="shadow-lg border border-red-100">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Upload className="mr-2 h-6 w-6" />
                Upload de Vidéo
              </CardTitle>
              <CardDescription>
                Ajoutez une nouvelle vidéo à un module de formation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Module Selection */}
              <div>
                <Label htmlFor="module">Module de destination *</Label>
                <select 
                  id="module"
                  value={selectedModule} 
                  onChange={(e) => setSelectedModule(e.target.value)}
                  className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                >
                  <option value="">Sélectionnez un module</option>
                  {modules.map((module) => (
                    <option key={module.id} value={module.id}>
                      {module.order}. {module.title}
                    </option>
                  ))}
                </select>
                {modules.length === 0 && (
                  <p className="text-sm text-red-600 mt-1">
                    Impossible de charger les modules. Vérifiez la connexion API.
                  </p>
                )}
              </div>

              {/* Video Info */}
              <div>
                <Label htmlFor="title">Titre de la vidéo *</Label>
                <Input
                  id="title"
                  value={uploadData.title}
                  onChange={(e) => setUploadData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Ex: Introduction aux bases de la composition"
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={uploadData.description}
                  onChange={(e) => setUploadData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Description détaillée de la vidéo..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="order">Ordre dans le module</Label>
                <Input
                  id="order"
                  type="number"
                  min="1"
                  value={uploadData.order}
                  onChange={(e) => setUploadData(prev => ({ ...prev, order: parseInt(e.target.value) }))}
                />
              </div>

              {/* File Upload */}
              <div>
                <Label htmlFor="video-file">Fichier vidéo *</Label>
                <Input
                  id="video-file"
                  type="file"
                  accept="video/*"
                  onChange={handleFileSelect}
                  disabled={isUploading}
                />
                {videoFile && (
                  <div className="mt-2 p-2 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-700">
                      <strong>Fichier sélectionné:</strong> {videoFile.name}
                    </p>
                    <p className="text-sm text-blue-600">
                      Taille: {formatFileSize(videoFile.size)}
                    </p>
                  </div>
                )}
              </div>

              {/* Upload Progress */}
              {isUploading && (
                <div>
                  <Label>Progression de l'upload</Label>
                  <Progress value={uploadProgress} className="mt-2" />
                  <p className="text-sm text-gray-600 mt-1">{uploadProgress}%</p>
                </div>
              )}

              {/* Submit Button */}
              <Button
                onClick={handleUpload}
                disabled={!selectedModule || !videoFile || !uploadData.title || isUploading}
                className="w-full bg-red-600 hover:bg-red-700"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Upload en cours...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Uploader la Vidéo
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Videos List */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Video className="mr-2 h-6 w-6" />
                Vidéos du Module
              </CardTitle>
              <CardDescription>
                {selectedModule ? 
                  `Vidéos du module: ${modules.find(m => m.id === selectedModule)?.title || ''}` :
                  "Sélectionnez un module pour voir ses vidéos"
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!selectedModule ? (
                <div className="text-center text-gray-500 py-8">
                  <Video className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Sélectionnez un module pour afficher ses vidéos</p>
                </div>
              ) : moduleVideos.length === 0 ? (
                <div className="text-center text-gray-500 py-8">
                  <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucune vidéo dans ce module</p>
                  <p className="text-sm">Uploadez votre première vidéo !</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {moduleVideos.map((video, index) => (
                    <div key={video.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge variant="outline">#{video.order}</Badge>
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          </div>
                          <h4 className="font-medium text-gray-800 mb-1">{video.title}</h4>
                          {video.description && (
                            <p className="text-sm text-gray-600 mb-2">{video.description}</p>
                          )}
                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span>Durée: {formatDuration(video.duration)}</span>
                            <span>Taille: {formatFileSize(video.file_size)}</span>
                            <span>
                              Uploadée: {new Date(video.uploaded_at).toLocaleDateString('fr-FR')}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );

  return (
    <AdminGuard>
      <AdminContent />
    </AdminGuard>
  );
};

export default AdminPage;