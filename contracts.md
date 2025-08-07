# Contrats API - Application de Formation Vidéographie Smartphone

## A) Contrats API Backend

### 1. Gestion des Modules
- **GET /api/modules** - Récupérer tous les modules de formation
- **GET /api/modules/{id}** - Récupérer un module spécifique
- **PUT /api/modules/{id}/progress** - Mettre à jour la progression d'un module

### 2. Gestion des Vidéos
- **POST /api/modules/{id}/videos/upload** - Uploader une vidéo pour un module
- **GET /api/modules/{id}/videos** - Récupérer toutes les vidéos d'un module
- **GET /api/videos/{video_id}/stream** - Stream une vidéo spécifique
- **PUT /api/videos/{video_id}/watch** - Marquer une vidéo comme vue

### 3. Gestion de la Progression Utilisateur
- **GET /api/users/{user_id}/progress** - Récupérer les progrès globaux
- **POST /api/users/{user_id}/badges/{badge_id}** - Attribuer un badge
- **PUT /api/users/{user_id}/exercises/{exercise_id}/complete** - Marquer un exercice terminé

### 4. Upload de Fichiers
- **POST /api/upload/video** - Upload de vidéo avec support chunked
- **POST /api/upload/resource** - Upload de ressources (PDF, images)

## B) Données Mockées à Remplacer

### Frontend - /src/data/mock.js
1. **mockModules** → API /api/modules
2. **mockUserProgress** → API /api/users/progress 
3. **mockBadges** → API /api/badges

### Lecteur Vidéo
- Remplacer le player mockup par un vrai lecteur HTML5 avec contrôles
- Intégrer système de tracking de progression vidéo
- Support des formats MP4, WebM

## C) Modèles de Base de Données

### Collection `modules`
```javascript
{
  _id: ObjectId,
  title: String,
  description: String,
  order: Number,
  difficulty: String,
  duration: String,
  keyTopics: [String],
  status: String, // 'draft', 'published'
  videos: [ObjectId], // Référence vers collection videos
  exercises: [Object],
  resources: [Object]
}
```

### Collection `videos`
```javascript
{
  _id: ObjectId,
  moduleId: ObjectId,
  title: String,
  description: String,
  filename: String,
  filepath: String,
  duration: Number, // en secondes
  order: Number,
  thumbnail: String,
  uploadedAt: Date
}
```

### Collection `user_progress`
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  moduleId: ObjectId,
  status: String, // 'not_started', 'in_progress', 'completed'
  progress: Number, // 0-100
  videosWatched: [ObjectId],
  exercisesCompleted: [ObjectId],
  lastUpdated: Date
}
```

### Collection `badges`
```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  icon: String,
  condition: String, // Condition pour obtenir le badge
  earned: Boolean
}
```

## D) Intégration Frontend-Backend

### 1. Remplacement des Mocks
- HomePage.js : Charger les modules depuis l'API
- ModulesPage.js : Utiliser les vraies données de progression
- ProgressPage.js : Récupérer les badges et stats réels
- ModuleDetailPage.js : Intégrer le vrai lecteur vidéo

### 2. Nouveau Lecteur Vidéo
- Composant VideoPlayer.js avec HTML5 video
- Tracking de progression en temps réel
- Support des sous-titres et notes
- Contrôles personnalisés pour mobile

### 3. Système d'Upload Administrateur
- Page AdminUpload.js pour uploader les vidéos
- Interface de gestion des modules
- Prévisualisation et organisation des contenus

## E) Upload de Vidéos - Spécifications Techniques

### Formats Supportés
- MP4 (H.264 + AAC) - Recommandé
- WebM (VP9 + Opus) - Backup
- Résolution max : 1920x1080
- Taille max par fichier : 500MB

### Upload Chunked
- Découpage en chunks de 5MB
- Reprise automatique en cas d'erreur
- Barre de progression détaillée
- Validation côté serveur

### Stockage
- Dossier `/app/backend/uploads/videos/`
- Organisation par module : `/uploads/videos/module_{id}/`
- Génération automatique de thumbnails
- Compression automatique si nécessaire

## F) Sécurité et Performance

### Sécurité
- Validation des types MIME
- Scan antivirus des uploads
- Authentification pour l'upload admin
- Rate limiting sur les endpoints

### Performance
- Streaming adaptatif des vidéos
- Cache des métadonnées
- CDN pour les ressources statiques
- Compression gzip des réponses API