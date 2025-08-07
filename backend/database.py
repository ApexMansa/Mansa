from motor.motor_asyncio import AsyncIOMotorClient
import os
from pathlib import Path
from dotenv import load_dotenv

# Charger les variables d'environnement
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Configuration de la base de données
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

async def init_database():
    """Initialiser la base de données avec des données de test"""
    
    # Vérifier si des modules existent déjà
    existing_modules = await db.modules.count_documents({})
    
    if existing_modules == 0:
        # Insérer les modules de formation
        modules_data = [
            {
                "title": "Fondamentaux de la Composition",
                "description": "Apprenez les règles de base pour créer des images équilibrées et captivantes avec votre smartphone.",
                "order": 1,
                "difficulty": "Débutant",
                "duration": "2h 30min",
                "keyTopics": [
                    "Règle des tiers",
                    "Lignes directrices", 
                    "Symétrie et équilibre",
                    "Points de fuite",
                    "Cadrage créatif"
                ],
                "exercises": [
                    {"id": "1", "title": "Photographier avec la règle des tiers", "description": "Créez 5 vidéos courtes en utilisant la règle des tiers", "completed": False},
                    {"id": "2", "title": "Créer des lignes directrices", "description": "Utilisez des éléments pour diriger le regard", "completed": False}
                ],
                "resources": [
                    {"id": "1", "title": "Guide PDF - Règles de composition", "type": "pdf", "filename": "composition_guide.pdf", "filepath": "/resources/pdfs/"},
                    {"id": "2", "title": "Grille de composition", "type": "image", "filename": "composition_grid.png", "filepath": "/resources/images/"}
                ]
            },
            {
                "title": "Maîtrise du Cadrage",
                "description": "Découvrez comment choisir le bon angle et la bonne distance pour raconter votre histoire.",
                "order": 2,
                "difficulty": "Débutant",
                "duration": "3h 15min",
                "keyTopics": [
                    "Plans larges et gros plans",
                    "Angles de vue",
                    "Profondeur de champ",
                    "Mouvement de caméra",
                    "Transitions fluides"
                ],
                "exercises": [
                    {"id": "1", "title": "Filmer en plans variés", "description": "Créez une séquence avec différents types de plans", "completed": False},
                    {"id": "2", "title": "Exercices de mouvement", "description": "Pratiquez les mouvements de caméra", "completed": False}
                ],
                "resources": [
                    {"id": "1", "title": "Types de plans - Guide visuel", "type": "pdf", "filename": "plans_guide.pdf", "filepath": "/resources/pdfs/"},
                    {"id": "2", "title": "Exercices pratiques", "type": "doc", "filename": "exercises.docx", "filepath": "/resources/docs/"}
                ]
            },
            {
                "title": "Gestion de l'Éclairage",
                "description": "Optimisez la lumière naturelle et artificielle pour sublimer vos vidéos smartphone.",
                "order": 3,
                "difficulty": "Intermédiaire",
                "duration": "2h 45min",
                "keyTopics": [
                    "Lumière naturelle",
                    "Éclairage artificiel",
                    "Direction de la lumière",
                    "Contrôle des ombres",
                    "Réglages smartphone"
                ],
                "exercises": [],
                "resources": []
            },
            {
                "title": "Stabilisation et Mouvement",
                "description": "Techniques pour obtenir des images stables et des mouvements fluides.",
                "order": 4,
                "difficulty": "Intermédiaire",
                "duration": "2h 20min",
                "keyTopics": [
                    "Techniques de stabilisation manuelle",
                    "Utilisation du gimbal smartphone",
                    "Mouvements fluides",
                    "Correction en post-production"
                ],
                "exercises": [],
                "resources": []
            },
            {
                "title": "Captation Audio Optimale",
                "description": "Enregistrez un son clair et professionnel avec les outils disponibles.",
                "order": 5,
                "difficulty": "Intermédiaire",
                "duration": "3h 00min",
                "keyTopics": [
                    "Micros externes",
                    "Réduction du bruit",
                    "Synchronisation audio-vidéo",
                    "Enregistrement en extérieur"
                ],
                "exercises": [],
                "resources": []
            },
            {
                "title": "Montage Mobile Avancé",
                "description": "Maîtrisez les applications de montage mobile pour créer des vidéos professionnelles.",
                "order": 6,
                "difficulty": "Avancé",
                "duration": "4h 15min",
                "keyTopics": [
                    "Applications de montage mobile",
                    "Transitions créatives",
                    "Effets visuels",
                    "Correction colorimétrique"
                ],
                "exercises": [],
                "resources": []
            },
            {
                "title": "Art de la Narration Visuelle",
                "description": "Développez votre storytelling pour captiver votre audience.",
                "order": 7,
                "difficulty": "Avancé",
                "duration": "3h 30min",
                "keyTopics": [
                    "Structure narrative",
                    "Rythme et timing",
                    "Émotions et impact",
                    "Séquences storytelling"
                ],
                "exercises": [],
                "resources": []
            },
            {
                "title": "Post-production Professionnelle",
                "description": "Finalisation et optimisation de vos créations pour différentes plateformes.",
                "order": 8,
                "difficulty": "Expert",
                "duration": "3h 45min",
                "keyTopics": [
                    "Étalonnage couleur avancé",
                    "Optimisation pour plateformes",
                    "Compression et qualité",
                    "Distribution multi-canal"
                ],
                "exercises": [],
                "resources": []
            }
        ]
        
        await db.modules.insert_many(modules_data)
        print("✅ Modules initialisés dans la base de données")
    
    # Initialiser les badges
    existing_badges = await db.badges.count_documents({})
    
    if existing_badges == 0:
        badges_data = [
            {"name": "Premier Pas", "description": "Premier module terminé", "icon": "🎯", "condition": "complete_first_module", "earned": False},
            {"name": "Compositeur", "description": "Maîtrise de la composition", "icon": "📐", "condition": "complete_composition_module", "earned": False},
            {"name": "Cadreur Pro", "description": "Expert en cadrage", "icon": "🎬", "condition": "complete_framing_module", "earned": False},
            {"name": "Maître de Lumière", "description": "Éclairage maîtrisé", "icon": "💡", "condition": "complete_lighting_module", "earned": False},
            {"name": "Stabilisateur", "description": "Images parfaitement stables", "icon": "🎯", "condition": "complete_stabilization_module", "earned": False},
            {"name": "Audio Expert", "description": "Son de qualité professionnelle", "icon": "🎵", "condition": "complete_audio_module", "earned": False},
            {"name": "Monteur Créatif", "description": "Montage mobile avancé", "icon": "✂️", "condition": "complete_editing_module", "earned": False},
            {"name": "Narrateur Visuel", "description": "Storytelling captivant", "icon": "📚", "condition": "complete_storytelling_module", "earned": False},
            {"name": "Post-Prod Master", "description": "Post-production experte", "icon": "🎨", "condition": "complete_postprod_module", "earned": False},
            {"name": "Vidéographe Certifié", "description": "Formation complète terminée", "icon": "🏆", "condition": "complete_all_modules", "earned": False}
        ]
        
        await db.badges.insert_many(badges_data)
        print("✅ Badges initialisés dans la base de données")