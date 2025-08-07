// Mock data pour la formation vidéographie smartphone

export const mockModules = [
  {
    id: 1,
    title: "Fondamentaux de la Composition",
    description: "Apprenez les règles de base pour créer des images équilibrées et captivantes avec votre smartphone.",
    status: "completed",
    duration: "2h 30min",
    difficulty: "Débutant",
    progress: 100,
    keyTopics: [
      "Règle des tiers",
      "Lignes directrices", 
      "Symétrie et équilibre",
      "Points de fuite",
      "Cadrage créatif"
    ],
    videos: [
      { id: 1, title: "Introduction à la composition", duration: "12:30", completed: true },
      { id: 2, title: "La règle des tiers en pratique", duration: "18:45", completed: true },
      { id: 3, title: "Jouer avec les lignes", duration: "15:20", completed: true }
    ],
    exercises: [
      { id: 1, title: "Photographier avec la règle des tiers", completed: true },
      { id: 2, title: "Créer des lignes directrices", completed: true }
    ]
  },
  {
    id: 2,
    title: "Maîtrise du Cadrage",
    description: "Découvrez comment choisir le bon angle et la bonne distance pour raconter votre histoire.",
    status: "in_progress",
    duration: "3h 15min",
    difficulty: "Débutant",
    progress: 60,
    keyTopics: [
      "Plans larges et gros plans",
      "Angles de vue",
      "Profondeur de champ",
      "Mouvement de caméra",
      "Transitions fluides"
    ],
    videos: [
      { id: 1, title: "Les différents types de plans", duration: "20:15", completed: true },
      { id: 2, title: "Créer de la profondeur", duration: "16:30", completed: true },
      { id: 3, title: "Mouvements de caméra smartphone", duration: "22:10", completed: false }
    ],
    exercises: [
      { id: 1, title: "Filmer en plans variés", completed: true },
      { id: 2, title: "Exercices de mouvement", completed: false }
    ]
  },
  {
    id: 3,
    title: "Gestion de l'Éclairage",
    description: "Optimisez la lumière naturelle et artificielle pour sublimer vos vidéos smartphone.",
    status: "available",
    duration: "2h 45min",
    difficulty: "Intermédiaire",
    progress: 0,
    keyTopics: [
      "Lumière naturelle",
      "Éclairage artificiel",
      "Direction de la lumière",
      "Contrôle des ombres",
      "Réglages smartphone"
    ],
    videos: [],
    exercises: []
  },
  {
    id: 4,
    title: "Stabilisation et Mouvement",
    description: "Techniques pour obtenir des images stables et des mouvements fluides sans stabilisateur professionnel.",
    status: "locked",
    duration: "2h 20min",
    difficulty: "Intermédiaire",
    progress: 0,
    keyTopics: [
      "Techniques de stabilisation manuelle",
      "Utilisation du gimbal smartphone",
      "Mouvements fluides",
      "Correction en post-production",
      "Accessoires utiles"
    ],
    videos: [],
    exercises: []
  },
  {
    id: 5,
    title: "Captation Audio Optimale",
    description: "Enregistrez un son clair et professionnel avec les outils disponibles pour smartphone.",
    status: "locked",
    duration: "3h 00min",
    difficulty: "Intermédiaire",
    progress: 0,
    keyTopics: [
      "Micros externes",
      "Réduction du bruit",
      "Synchronisation audio-vidéo",
      "Enregistrement en extérieur",
      "Post-production audio"
    ],
    videos: [],
    exercises: []
  },
  {
    id: 6,
    title: "Montage Mobile Avancé",
    description: "Maîtrisez les applications de montage mobile pour créer des vidéos professionnelles.",
    status: "locked",
    duration: "4h 15min",
    difficulty: "Avancé",
    progress: 0,
    keyTopics: [
      "Applications de montage mobile",
      "Transitions créatives",
      "Effets visuels",
      "Correction colorimétrique",
      "Export optimisé"
    ],
    videos: [],
    exercises: []
  },
  {
    id: 7,
    title: "Art de la Narration Visuelle",
    description: "Développez votre storytelling pour captiver votre audience et transmettre vos émotions.",
    status: "locked",
    duration: "3h 30min",
    difficulty: "Avancé",
    progress: 0,
    keyTopics: [
      "Structure narrative",
      "Rythme et timing",
      "Émotions et impact",
      "Séquences storytelling",
      "Call-to-action efficace"
    ],
    videos: [],
    exercises: []
  },
  {
    id: 8,
    title: "Post-production Professionnelle",
    description: "Finalisation et optimisation de vos créations pour différentes plateformes de diffusion.",
    status: "locked",
    duration: "3h 45min",
    difficulty: "Expert",
    progress: 0,
    keyTopics: [
      "Étalonnage couleur avancé",
      "Optimisation pour plateformes",
      "Compression et qualité",
      "Sous-titres et accessibilité",
      "Distribution multi-canal"
    ],
    videos: [],
    exercises: []
  }
];

export const mockUserProgress = {
  totalModules: 8,
  completedModules: 2,
  overallProgress: 25,
  totalWatchTime: 12,
  exercisesCompleted: 15,
  recentActivity: [
    {
      type: "badge_earned",
      title: "Premier Pas",
      description: "Badge obtenu pour avoir terminé votre premier module",
      date: "Il y a 2 jours"
    },
    {
      type: "module_completed", 
      title: "Module 2 terminé",
      description: "Maîtrise du Cadrage complétée avec succès",
      date: "Il y a 3 jours"
    },
    {
      type: "exercise_completed",
      title: "Exercice pratique",
      description: "Exercices de mouvement de caméra réalisés",
      date: "Il y a 5 jours"
    },
    {
      type: "module_completed",
      title: "Module 1 terminé", 
      description: "Fondamentaux de la Composition maîtrisés",
      date: "Il y a 1 semaine"
    }
  ],
  moduleDetails: [
    {
      id: 1,
      name: "Composition",
      progress: 100,
      completed: true,
      videosWatched: 3,
      totalVideos: 3,
      exercisesCompleted: 2,
      totalExercises: 2
    },
    {
      id: 2,
      name: "Cadrage", 
      progress: 60,
      completed: false,
      videosWatched: 2,
      totalVideos: 3,
      exercisesCompleted: 1,
      totalExercises: 2
    },
    {
      id: 3,
      name: "Éclairage",
      progress: 0,
      completed: false,
      videosWatched: 0,
      totalVideos: 4,
      exercisesCompleted: 0,
      totalExercises: 3
    },
    {
      id: 4,
      name: "Stabilisation",
      progress: 0,
      completed: false,
      videosWatched: 0,
      totalVideos: 3,
      exercisesCompleted: 0,
      totalExercises: 2
    }
  ]
};

export const mockBadges = [
  {
    id: 1,
    name: "Premier Pas",
    description: "Premier module terminé",
    icon: "🎯",
    earned: true
  },
  {
    id: 2,
    name: "Compositeur",
    description: "Maîtrise de la composition", 
    icon: "📐",
    earned: true
  },
  {
    id: 3,
    name: "Cadreur Pro",
    description: "Expert en cadrage",
    icon: "🎬",
    earned: false
  },
  {
    id: 4,
    name: "Maître de Lumière",
    description: "Éclairage maîtrisé",
    icon: "💡",
    earned: false
  },
  {
    id: 5,
    name: "Stabilisateur", 
    description: "Images parfaitement stables",
    icon: "🎯",
    earned: false
  },
  {
    id: 6,
    name: "Audio Expert",
    description: "Son de qualité professionnelle",
    icon: "🎵",
    earned: false
  },
  {
    id: 7,
    name: "Monteur Créatif",
    description: "Montage mobile avancé",
    icon: "✂️",
    earned: false
  },
  {
    id: 8,
    name: "Narrateur Visuel",
    description: "Storytelling captivant",
    icon: "📚",
    earned: false
  },
  {
    id: 9,
    name: "Post-Prod Master",
    description: "Post-production experte",
    icon: "🎨",
    earned: false
  },
  {
    id: 10,
    name: "Vidéographe Certifié",
    description: "Formation complète terminée",
    icon: "🏆",
    earned: false
  }
];