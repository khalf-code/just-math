
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import { Language, DifficultyLevel } from './types';

export const translations = {
  fr: {
    appTitle: "JUST MATH",
    academyEdition: "ÉDITION ACADÉMIE",
    loadingModel: "Initialisation du lien neural...",
    privacy: {
      childFriendly: "100% Sûr pour vos enfants",
      noDataCollection: "Zéro collecte, promis !",
      localStorageOnly: "Tout reste dans votre appareil",
      noTracking: "Ici, on ne pique pas vos données ! Mega Joule garantit : pas de cloud, pas de stats, pas de suivi. Vos scores et prénoms sont vos secrets, ils ne quittent jamais votre ordinateur.",
      guarantee: "La Garantie Privée Mega Joule"
    },
    parentSpace: {
      button: "Espace Parents",
      title: "Tableau de Bord",
      subtitle: "Suivi des progrès de vos enfants",
      gateTitle: "Accès Parent",
      gateQuestion: "Résolvez ceci pour entrer :",
      gateError: "Oups ! Réessayez.",
      stats: {
        totalSessions: "Sessions totales",
        avgScore: "Score moyen",
        bestLevel: "Niveau favori",
        noData: "Aucune donnée disponible"
      },
      tabs: {
        overview: "Aperçu",
        details: "Historique",
        manage: "Profils"
      }
    },
    approach: {
      title: "NOTRE APPROCHE",
      subtitle: "La science au service du mouvement",
      back: "Retour au menu",
      intro: "Pourquoi bouger pour calculer ? Just Math repose sur des piliers scientifiques solides qui transforment l'apprentissage en une expérience physique et mémorable.",
      pillars: [
        {
          title: "Cognition Incarnée",
          experts: "G. Lakoff & R. Núñez",
          desc: "Le cerveau n'est pas un ordinateur isolé. Le mouvement des bras vers les nombres crée un lien sensoriel qui ancre les concepts abstraits dans la réalité physique.",
          ref: "Ouvrage : 'Where Mathematics Comes From'"
        },
        {
          title: "Gestes Pédagogiques",
          experts: "Susan Goldin-Meadow",
          desc: "Toucher ou trancher une réponse réduit la charge mentale. Le geste 'décharge' le cerveau d'une partie du travail de réflexion, accélérant la résolution.",
          ref: "Travaux : Université de Chicago"
        },
        {
          title: "Ligne Numérique Mentale",
          experts: "Stanislas Dehaene",
          desc: "Notre cerveau spatialise naturellement les nombres (de gauche à droite). Utiliser l'espace 3D stimule directement le lobe pariétal, siège du sens du nombre.",
          ref: "Ouvrage : 'La Bosse des Maths'"
        },
        {
          title: "Maths Multimodales",
          experts: "Jo Boaler",
          desc: "Apprendre les maths par plusieurs sens (vue, ouïe, toucher) favorise la neuroplasticité et élimine l'anxiété liée aux méthodes abstraites classiques.",
          ref: "Travaux : Stanford University"
        }
      ],
      footer: "Une méthode validée par les neurosciences pour un apprentissage sans stress."
    },
    legalPage: {
      title: "TRANSPARENCE & CONFIDENTIALITÉ",
      subtitle: "Votre vie privée est une forteresse",
      back: "Retour",
      tabs: {
        cgu: "CGU",
        privacy: "Confidentialité",
        transparency: "Technologie"
      },
      transparency: {
        title: "Comment fonctionne Just Math ?",
        intro: "Nous croyons en une transparence totale sur le fonctionnement technique de notre application.",
        points: [
          {
            title: "Calcul Local (Edge AI)",
            desc: "L'intelligence artificielle qui détecte vos mains (MediaPipe) tourne directement dans votre navigateur. Aucune image de votre caméra n'est jamais envoyée sur internet."
          },
          {
            title: "Zéro Serveur",
            desc: "Just Math n'a pas de base de données centrale. Vos profils et scores sont stockés dans le 'LocalStorage' de votre navigateur, un espace qui vous appartient exclusivement."
          },
          {
            title: "Open Technology",
            desc: "Nous utilisons des bibliothèques standards et reconnues (React, Three.js, Google MediaPipe) sans aucun code caché de tracking."
          },
          {
            title: "Analyse d'Audience Éthique",
            desc: "Nous n'avons même pas de compteur d'utilisateurs dans l'application. Nous savons que vous êtes là uniquement grâce aux statistiques globales de notre hébergeur web. Votre présence est un nombre, pas un dossier."
          }
        ]
      },
      cgu: {
        title: "Conditions Générales d'Utilisation",
        content: `Bienvenue sur Just Math. En utilisant cette application, vous acceptez les conditions suivantes :\n\n1. Usage Éducatif : Just Math est fourni à titre gratuit pour un usage éducatif et personnel.\n2. Propriété : Le contenu et le design sont la propriété de Mega Joule.\n3. Responsabilité : Mega Joule ne peut être tenu responsable d'un usage détourné de l'application.\n4. Accès Caméra : L'application nécessite l'accès à votre caméra pour fonctionner. Cet accès est strictement local.`
      },
      privacy: {
        title: "Politique de Confidentialité",
        content: `Just Math a été conçu comme une 'Forteresse de Confidentialité' :\n\n- Données Personnelles : Nous ne collectons aucune donnée personnelle (nom, email, etc.). Les prénoms saisis restent sur votre appareil.\n- Cookies : Nous n'utilisons aucun cookie de tracking ou publicitaire.\n- Tiers : Aucune information n'est partagée avec des tiers.\n- Droits : Vous pouvez supprimer toutes vos données instantanément en vidant le cache de votre navigateur ou en supprimant vos profils dans l'application.`
      }
    },
    profiles: {
      title: "Qui va s'entraîner ?",
      newStudent: "Nouvel Élève",
      placeholder: "Prénom...",
      create: "Créer le profil",
      delete: "Supprimer",
      guest: "Invité",
      lastScore: "Dernier : ",
      bestScore: "Record : "
    },
    mainMenu: {
      useHands: "Utilisez vos mains",
      solveMath: "Résolvez les calculs",
      enterAcademy: "LET'S GO !",
      ourApproach: "NOTRE APPROCHE",
      freeBadge: "100% GRATUIT"
    },
    levelSelect: {
      title: "Choisissez votre classe",
      back: "Retour au menu",
      speed: "Vitesse",
      base: "Base",
      uplink: "Établissement du lien neural...",
      cameraAccess: "Veuillez autoriser l'accès à la caméra",
      levels: {
        [DifficultyLevel.CP]: { label: 'CP', desc: 'Additions & Soustractions (0-10)' },
        [DifficultyLevel.CE1]: { label: 'CE1', desc: 'Calculs jusqu\'à 20 & Doubles' },
        [DifficultyLevel.CE2]: { label: 'CE2', desc: 'Multiplications (x2, x5, x10)' },
        [DifficultyLevel.CM1]: { label: 'CM1', desc: 'Multiplications & Divisions simples' },
        [DifficultyLevel.CM2]: { label: 'CM2', desc: 'Priorités & Grands Nombres' }
      }
    },
    gameUI: {
      energyCore: "Cœur d'Énergie",
      targetAnswer: "Visez la bonne réponse",
      score: "pts",
      energy: "Énergie"
    },
    gameOver: {
      title: "COURS TERMINÉ",
      finalScore: "Score Final",
      bestScore: "Nouveau Record !",
      tryAgain: "Réessayer",
      mainMenu: "Menu Principal",
      history: "Tes Records",
      progress: "Ta Progression",
      attempts: "essais"
    },
    legal: {
      publisher: "Éditeur",
      company: "Méga Joule",
      role: "Éditeur de la plateforme Just Math",
      siren: "SIREN : 995 382 512",
      ape: "Code APE : 6201Z",
      address: "3 allée Rouget de Lisle – 78300 Poissy – France",
      director: "Directeur de la publication",
      directorName: "Khalfallah MAHFOUD",
      email: "Email de contact",
      emailValue: "khalfallah.mahfoud@outlook.com"
    },
    math: {
      doubleOf: "Double de"
    }
  },
  en: {
    appTitle: "JUST MATH",
    academyEdition: "ACADEMY EDITION",
    loadingModel: "Initializing Neural Link...",
    privacy: {
      childFriendly: "100% Safe for Kids",
      noDataCollection: "Zero collection, pinky swear!",
      localStorageOnly: "Everything stays on your device",
      noTracking: "No data snatching here! Mega Joule guarantees: no cloud, no stats, no tracking. Your scores and names are your secrets, they never leave your computer.",
      guarantee: "The Mega Joule Privacy Guarantee"
    },
    parentSpace: {
      button: "Parents Corner",
      title: "Learning Dashboard",
      subtitle: "Track your children's progress",
      gateTitle: "Parents Only",
      gateQuestion: "Solve this to enter:",
      gateError: "Oops! Try again.",
      stats: {
        totalSessions: "Total sessions",
        avgScore: "Average score",
        bestLevel: "Favorite level",
        noData: "No data available"
      },
      tabs: {
        overview: "Overview",
        details: "History",
        manage: "Profiles"
      }
    },
    approach: {
      title: "OUR APPROACH",
      subtitle: "Science through movement",
      back: "Back to menu",
      intro: "Why move to calculate? Just Math is based on solid scientific pillars that turn learning into a physical and memorable experience.",
      pillars: [
        {
          title: "Embodied Cognition",
          experts: "G. Lakoff & R. Núñez",
          desc: "The brain is not an isolated computer. Arm movement towards numbers creates a sensory link that anchors abstract concepts in physical reality.",
          ref: "Book: 'Where Mathematics Comes From'"
        },
        {
          title: "Pedagogical Gestures",
          experts: "Susan Goldin-Meadow",
          desc: "Touching or slicing an answer reduces mental load. The gesture 'unloads' the brain from part of the thinking process, speeding up resolution.",
          ref: "Works: University of Chicago"
        },
        {
          title: "Mental Number Line",
          experts: "Stanislas Dehaene",
          desc: "Our brain naturally spatializes numbers (left to right). Using 3D space directly stimulates the parietal lobe, the seat of the number sense.",
          ref: "Book: 'The Number Sense'"
        },
        {
          title: "Multimodal Math",
          experts: "Jo Boaler",
          desc: "Learning math through multiple senses (visual, auditory, tactile) promotes neuroplasticity and eliminates anxiety linked to classical abstract methods.",
          ref: "Works: Stanford University"
        }
      ],
      footer: "A method validated by neuroscience for stress-free learning."
    },
    legalPage: {
      title: "TRANSPARENCY & PRIVACY",
      subtitle: "Your privacy is a fortress",
      back: "Back",
      tabs: {
        cgu: "Terms",
        privacy: "Privacy",
        transparency: "Technology"
      },
      transparency: {
        title: "How does Just Math work?",
        intro: "We believe in total transparency regarding the technical operation of our application.",
        points: [
          {
            title: "Local Computing (Edge AI)",
            desc: "The AI that detects your hands (MediaPipe) runs directly in your browser. No camera images are ever sent to the internet."
          },
          {
            title: "Zero Server",
            desc: "Just Math has no central database. Your profiles and scores are stored in your browser's 'LocalStorage', a space that belongs exclusively to you."
          },
          {
            title: "Open Technology",
            desc: "We use standard and recognized libraries (React, Three.js, Google MediaPipe) without any hidden tracking code."
          },
          {
            title: "Ethical Audience Analysis",
            desc: "We don't even have a user counter in the application. We only know you're here through global hosting statistics. Your presence is a number, not a file."
          }
        ]
      },
      cgu: {
        title: "Terms of Use",
        content: `Welcome to Just Math. By using this application, you agree to the following conditions:\n\n1. Educational Use: Just Math is provided free of charge for educational and personal use.\n2. Ownership: The content and design are the property of Mega Joule.\n3. Liability: Mega Joule cannot be held responsible for any misuse of the application.\n4. Camera Access: The application requires camera access to function. This access is strictly local.`
      },
      privacy: {
        title: "Privacy Policy",
        content: `Just Math was designed as a 'Privacy Fortress':\n\n- Personal Data: We do not collect any personal data (name, email, etc.). Entered names stay on your device.\n- Cookies: We do not use any tracking or advertising cookies.\n- Third Parties: No information is shared with third parties.\n- Rights: You can delete all your data instantly by clearing your browser cache or deleting your profiles in the app.`
      }
    },
    profiles: {
      title: "Who is practicing?",
      newStudent: "New Student",
      placeholder: "Name...",
      create: "Create profile",
      delete: "Delete",
      guest: "Guest",
      lastScore: "Last: ",
      bestScore: "Record: "
    },
    mainMenu: {
      useHands: "Use your hands",
      solveMath: "Solve calculations",
      enterAcademy: "LET'S GO !",
      ourApproach: "OUR APPROACH",
      freeBadge: "100% FREE"
    },
    levelSelect: {
      title: "Select Your Class",
      back: "Back to Menu",
      speed: "Speed",
      base: "Base",
      uplink: "Establishing Neural Uplink...",
      cameraAccess: "Please allow camera access",
      levels: {
        [DifficultyLevel.CP]: { label: '1st Grade', desc: 'Add & Sub (0-10)' },
        [DifficultyLevel.CE1]: { label: '2nd Grade', desc: 'Up to 20 & Doubles' },
        [DifficultyLevel.CE2]: { label: '3rd Grade', desc: 'Tables (2, 5, 10)' },
        [DifficultyLevel.CM1]: { label: '4th Grade', desc: 'Mult & Simple Div' },
        [DifficultyLevel.CM2]: { label: '5th Grade', desc: 'Priorities & Large Numbers' }
      }
    },
    gameUI: {
      energyCore: "Energy Core",
      targetAnswer: "Target the correct answer",
      score: "pts",
      energy: "Energy"
    },
    gameOver: {
      title: "CLASS DISMISSED",
      finalScore: "Final Score",
      bestScore: "New Record!",
      tryAgain: "Try Again",
      mainMenu: "Main Menu",
      history: "Your Records",
      progress: "Your Progress",
      attempts: "attempts"
    },
    legal: {
      publisher: "Publisher",
      company: "Mega Joule",
      role: "Publisher of Just Math platform",
      siren: "SIREN: 995 382 512",
      ape: "Code APE: 6201Z",
      address: "3 allée Rouget de Lisle – 78300 Poissy – France",
      director: "Director of publication",
      directorName: "Khalfallah MAHFOUD",
      email: "Contact Email",
      emailValue: "khalfallah.mahfoud@outlook.com"
    },
    math: {
      doubleOf: "Double of"
    }
  }
};

export const getBrowserLanguage = (): Language => {
  const lang = navigator.language || (navigator as any).userLanguage || 'fr';
  return lang.startsWith('en') ? 'en' : 'fr';
};
