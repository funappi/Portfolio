/* Contenu du portfolio : modifie ce fichier pour changer les textes, liens ou couleurs. */
window.SITE = {
  name: "funappi",
  github: "https://github.com/orgs/funappi/repositories",
  email: "", // ajoute ton adresse ici pour l'afficher dans le contact
  linkedin: "" // idem
};

window.UI = {
  fr: {
    intro: "Treize applis que j'ai conçues et codées. Choisis-en une pour entrer dans son univers.",
    skip: "Passer l'intro",
    all: "Toutes les applis",
    prev: "Appli précédente",
    next: "Appli suivante",
    open: "Ouvrir l'appli",
    code: "Voir le code",
    demo: "Voir la démo",
    gallery: "Captures d'écran",
    challenge: "Le défi",
    stack: "Construit avec",
    soonVideo: "Vidéo en préparation",
    preview: "Aperçu en images, la vidéo arrive bientôt",
    soonText: "Ce projet arrive bientôt sur GitHub.",
    contact: "Contact",
    contactLine: "Une idée, une question, une appli à faire ? Écris-moi.",
    made: "Made by Funappi",
    effects: "Effets",
    max: "Max",
    lite: "Léger",
    close: "Fermer",
    playDemo: "Lire la démo",
    enter: "Entrer",
    status: { live: "En ligne", wip: "En cours" },
    lang: "English",
    sortBy: "Trier les applis",
    sorts: { pick: ["Sélection", "Sélection"], effort: ["Plus chronophage", "Plus simple"], start: ["Plus récent", "Plus ancien"], useful: ["Plus utile", "Plus niche"] },
    flip: "Cliquer à nouveau pour inverser",
    metric: { effort: "Effort", useful: "Utilité" }
  },
  en: {
    intro: "Thirteen apps I designed and built. Pick one to step into its world.",
    skip: "Skip intro",
    all: "All apps",
    prev: "Previous app",
    next: "Next app",
    open: "Open the app",
    code: "View the code",
    demo: "Watch the demo",
    gallery: "Screenshots",
    challenge: "The challenge",
    stack: "Built with",
    soonVideo: "Video in the works",
    preview: "Image preview, the video is coming soon",
    soonText: "This project is coming to GitHub soon.",
    contact: "Contact",
    contactLine: "An idea, a question, an app to build? Get in touch.",
    made: "Made by Funappi",
    effects: "Effects",
    max: "Max",
    lite: "Light",
    close: "Close",
    playDemo: "Play the demo",
    enter: "Open",
    status: { live: "Live", wip: "In progress" },
    lang: "Français",
    sortBy: "Sort the apps",
    sorts: { pick: ["Featured", "Featured"], effort: ["Most time-consuming", "Simplest"], start: ["Newest", "Oldest"], useful: ["Most useful", "Most niche"] },
    flip: "Click again to reverse",
    metric: { effort: "Effort", useful: "Usefulness" }
  }
};

/* Spécificités affichées en pastilles */
window.PILLS = {
  offline: { fr: "Fonctionne hors ligne", en: "Works offline" },
  install: { fr: "Installable", en: "Installable" },
  ai: { fr: "IA intégrée, avec ta clé", en: "Built-in AI, your own key" },
  noaccount: { fr: "Sans compte", en: "No account" },
  local: { fr: "Données sur l'appareil", en: "Data stays on device" },
  multi: { fr: "Multijoueur", en: "Multiplayer" },
  motion: { fr: "Se joue au gyroscope", en: "Motion controls" },
  extension: { fr: "Extension Chrome", en: "Chrome extension" },
  voice: { fr: "Alertes vocales", en: "Voice alerts" },
  auto: { fr: "Mise à jour chaque nuit", en: "Updates every night" },
  free: { fr: "Gratuit", en: "Free" },
  export: { fr: "Export Excel", en: "Excel export" },
  sync: { fr: "Synchro entre appareils", en: "Syncs across devices" }
};

window.PLATFORMS = {
  tablet: { fr: "Tablette", en: "Tablet" },
  phone: { fr: "Téléphone", en: "Phone" },
  desktop: { fr: "Ordinateur", en: "Desktop" },
  browser: { fr: "Navigateur", en: "Browser" }
};

/* effort : temps passé, de 1 (rapide) à 10 (très chronophage)
   start : date de début du projet (premier commit, ou estimation pour les projets hors GitHub)
   useful : utilité pour le grand public, de 1 (niche) à 10 (utile à tout le monde)
   size : taille de la case dans la grille d'accueil (big = 2x2, wide = 2x1, tall = 1x2, sm = 1x1)
   colors : [fond profond, couleur principale, couleur 2, couleur 3] pour le bokeh et l'univers
   floats : captures qui flottent autour de la carte vidéo (numéros dans media/<id>/shots) */
window.APPS = [
  {
    id: "fourtimer", effort: 6, start: "2026-11-20", useful: 5, name: "FourTimer", size: "big", repo: "FourTime",
    live: "https://funappi.github.io/FourTime/", status: "live", media: "real",
    colors: ["#1a0d05", "#ff7a1a", "#ff3b3b", "#38e0a4"],
    platforms: ["tablet", "phone"], pills: ["offline", "install", "voice"],
    tech: ["HTML", "CSS", "JavaScript", "PWA", "Service Worker"], license: "PolyForm NC",
    floats: [2, 3, 6, 7],
    tagline: { fr: "Le multi-minuteur des fours de restaurant", en: "A multi-timer for restaurant ovens" },
    desc: {
      fr: "Les fours de la cuisine s'affichent niveau par niveau. On glisse un plat sur une place libre et son minuteur démarre : temps restant, carte rouge, bip et voix quand c'est prêt. Pensé pour une tablette posée en cuisine, même avec des gants.",
      en: "The kitchen's ovens appear shelf by shelf. Drag a dish onto a free spot and its timer starts: time left, a red card, a beep and a voice when it's done. Built for a tablet in the kitchen, even with gloves on."
    },
    challenge: {
      fr: "Des minuteurs calés sur l'heure réelle, qui restent justes même si la tablette ferme l'appli en plein service.",
      en: "Timers tied to the real clock, so they stay right even if the tablet closes the app mid-service."
    }
  },
  {
    id: "freeflix", effort: 6, start: "2026-11-05", useful: 8, name: "Autoplay + Watchlist", size: "big", repo: "",
    live: "", status: "live", media: "real",
    colors: ["#1a0305", "#e50914", "#ff5a4d", "#b20710"],
    platforms: ["browser", "phone", "desktop"], pills: ["extension", "sync"],
    tech: ["JavaScript", "Manifest V3", "PWA"], license: "",
    floats: [],
    page: "freeflix/",
    tagline: { fr: "Catégories, registre et lecture automatique, assistés par une interface graphique : un Netflix relié à des sites de streaming gratuits", en: "Categories, a watch log and automatic playback, driven by a graphical interface: a Netflix connected to free streaming sites" },
    desc: { fr: "", en: "" },
    challenge: null
  },
  {
    id: "watchlist", effort: 6, start: "2026-12-22", useful: 8, name: "Watchlist", size: "tall", repo: "watchlist",
    live: "https://funappi.github.io/watchlist/", status: "live", media: "real",
    colors: ["#140c24", "#ffd479", "#e0563f", "#8a5cff"],
    platforms: ["phone", "desktop"], pills: ["install", "noaccount", "sync"],
    tech: ["HTML", "CSS", "JavaScript", "PWA", "AniList", "TVmaze"], license: "",
    floats: [2, 4, 5],
    parent: "freeflix",
    tagline: { fr: "Tes animés, séries et films, à l'épisode près", en: "Your anime, shows and films, down to the episode" },
    desc: {
      fr: "Animés, séries et films rangés par genre, en rangées d'affiches, avec une page complète par catégorie, des filtres et un tri. Chaque fiche garde la saison, l'épisode et ton avis. L'appli signale ce qui est sorti cette semaine, et une roue choisit pour toi quand tu hésites.",
      en: "Anime, shows and films sorted by genre in poster rows, with a full page per category, filters and sorting. Each title keeps your season, episode and rating. The app flags what came out this week, and a wheel picks for you when you can't decide."
    },
    challenge: {
      fr: "Garder le PC et le téléphone à jour sans serveur : tout passe par un fichier privé que l'extension Autoplay peut aussi remplir.",
      en: "Keeping PC and phone in sync without a server: everything goes through one private file, which the Autoplay extension can fill in too."
    }
  },
  {
    id: "compteur", effort: 5, start: "2026-12-04", useful: 7, name: "Compteur de points", size: "tall", repo: "compteur-de-point",
    live: "https://funappi.github.io/compteur-de-point/", status: "live", media: "real",
    colors: ["#0b0d2a", "#7c6cff", "#ffd166", "#22c55e"],
    platforms: ["phone", "tablet"], pills: ["offline", "install", "multi", "noaccount"],
    tech: ["HTML", "CSS", "JavaScript", "PWA", "WebRTC"], license: "",
    floats: [2, 3, 5],
    tagline: { fr: "Le score de la soirée, animé en direct", en: "Game night scores, animated live" },
    desc: {
      fr: "Tape +35 et le classement bouge sous tes yeux. Un seul téléphone suffit, ou les autres scannent un QR code pour suivre et proposer leurs points. Champs multiples pour Donjons & Dragons, thèmes, récap à voix haute et titres moqueurs pour le dernier.",
      en: "Type +35 and watch the ranking move. One phone is enough, or others scan a QR code to follow along and suggest points. Multiple fields for Dungeons & Dragons, themes, a spoken recap and teasing titles for whoever's last."
    },
    challenge: {
      fr: "Relier les téléphones entre eux en direct, sans garder les données de la partie sur un serveur.",
      en: "Linking the phones together live, without keeping any game data on a server."
    }
  },
  {
    id: "volt", effort: 10, start: "2026-10-29", useful: 7, name: "VOLT Athlete", size: "tall", repo: "Liftrack",
    live: "https://funappi.github.io/Liftrack/", status: "live", media: "real",
    colors: ["#14051c", "#e040fb", "#ff4fa3", "#ff9d42"],
    platforms: ["phone"], pills: ["offline", "install", "noaccount"],
    tech: ["React 19", "TypeScript", "Vite", "Tailwind CSS 4", "PWA"], license: "PolyForm NC",
    floats: [2, 3, 5],
    tagline: { fr: "Ton suivi de musculation dans la poche", en: "Your strength training log, in your pocket" },
    desc: {
      fr: "Crée tes séances, lance-les en direct et suis ta progression : records, charges maximales, régularité et composition corporelle. Une séance interrompue se reprend là où tu l'avais laissée. Le nouveau mode course suit distance, durée et chrono au kilomètre, avec ou sans GPS. Des badges et des défis aident à tenir le rythme.",
      en: "Build your workouts, run them live and track your progress: records, max loads, streaks and body composition. An interrupted workout picks up where you left it. The new running mode tracks distance, time and pace per kilometre, with or without GPS. Badges and challenges help you keep going."
    },
    challenge: {
      fr: "Tout reste sur le téléphone, sans compte, avec une sauvegarde en un fichier pour ne jamais rien perdre.",
      en: "Everything stays on the phone with no account, plus a one-file backup so nothing is ever lost."
    }
  },
  {
    id: "releve", effort: 4, start: "2026-10-25", useful: 9, name: "Relevé d'heures", size: "sm", repo: "releve-dheure",
    live: "https://funappi.github.io/releve-dheure/", status: "live", media: "real",
    colors: ["#06122b", "#2f6bff", "#3cc7ff", "#c7d2fe"],
    platforms: ["desktop", "phone"], pills: ["noaccount", "local", "export"],
    tech: ["HTML", "CSS", "JavaScript"], license: "PolyForm NC",
    floats: [2, 3, 4],
    tagline: { fr: "Tes heures de travail, calculées pendant que tu tapes", en: "Your work hours, calculated as you type" },
    desc: {
      fr: "Tu notes tes horaires comme dans un bloc-notes, et le relevé du mois se calcule tout seul : durée par jour, total par semaine, heures sup, nuits, dimanches et salaire estimé en net et en brut.",
      en: "Jot down your hours like in a notepad and the month's timesheet works itself out: hours per day, weekly totals, overtime, night and Sunday rates, and estimated net and gross pay."
    },
    challenge: {
      fr: "Comprendre une saisie libre comme « lundi 19 9h30-12h10 » et compter juste les nuits qui passent minuit.",
      en: "Reading free-form input like \"Monday 19 9:30-12:10\" and counting night shifts past midnight correctly."
    }
  },
  {
    id: "fire", effort: 5, start: "2026-05-10", useful: 7, name: "FIRE Tracker", size: "sm", repo: "Fire-tracker",
    live: "https://funappi.github.io/Fire-tracker/", status: "live", media: "preview",
    colors: ["#141003", "#ffd21f", "#ff9f1a", "#3ddc84"],
    platforms: ["desktop", "phone"], pills: ["noaccount", "local"],
    tech: ["JavaScript", "Tailwind CSS", "Chart.js", "Google Charts"], license: "PolyForm NC",
    floats: [2, 3],
    tagline: { fr: "À quel âge seras-tu libre financièrement ?", en: "When could you be financially free?" },
    desc: {
      fr: "Trois outils en un : un simulateur d'indépendance financière avec scénarios pessimiste, neutre et optimiste, un suivi de budget avec diagramme de flux, et un calculateur d'intérêts composés.",
      en: "Three tools in one: a financial independence simulator with pessimistic, neutral and optimistic scenarios, a budget tracker with a flow diagram, and a compound interest calculator."
    },
    challenge: {
      fr: "Une horloge macro-économique qui ajuste inflation et croissance à partir des données de la Banque mondiale.",
      en: "A macro-economic clock that tunes inflation and growth using World Bank data."
    }
  },
  {
    id: "legourmet", effort: 9, start: "2026-06-19", useful: 9, name: "Le Gourmet", size: "big", repo: "Legourmet",
    live: "https://funappi.github.io/Legourmet/", status: "live", media: "real",
    colors: ["#1c0710", "#ff4d6d", "#ffb347", "#ff8fab"],
    platforms: ["desktop", "phone"], pills: ["ai", "install"],
    tech: ["Python", "Flask", "Groq · Llama 3.1", "SQLite", "JavaScript"], license: "PolyForm NC",
    floats: [2, 4, 7],
    tagline: { fr: "Le chef IA qui cuisine avec ce que tu as, ou ce que tu as vu en ligne", en: "The AI chef that cooks with what you've got, or what you saw online" },
    desc: {
      fr: "Donne tes ingrédients, ton matériel et tes envies : l'IA propose trois idées, puis décline la recette choisie en quatre versions, originale, healthy, protéinée et gourmande. Le mode Internet récupère une recette depuis un lien TikTok, Instagram, YouTube ou un article. Planning de la semaine et liste de courses inclus.",
      en: "Give it your ingredients, your kitchen gear and your cravings: the AI suggests three ideas, then turns the one you pick into four versions, original, healthy, high-protein and indulgent. Internet mode pulls a recipe from a TikTok, Instagram, YouTube or article link. Weekly planner and shopping list included."
    },
    challenge: {
      fr: "Une IA qui respecte la vraie cuisine : pas de four si tu n'as qu'un airfryer, jamais de lardons dans un tiramisu.",
      en: "An AI that respects a real kitchen: no oven if all you have is an air fryer, and never bacon in a tiramisu."
    }
  },
  {
    id: "codediff", effort: 5, start: "2026-11-07", useful: 6, name: "Code-diff", size: "wide", repo: "Code-diff",
    live: "https://funappi.github.io/Code-diff/", status: "live", media: "real",
    colors: ["#0a0b1c", "#8b7cf6", "#3fb950", "#f85149"],
    platforms: ["desktop"], pills: ["ai", "noaccount", "free"],
    tech: ["HTML", "JavaScript"], license: "MIT",
    floats: [2, 3],
    tagline: { fr: "Compare, corrige et fusionne ton code", en: "Compare, fix and merge your code" },
    desc: {
      fr: "Colle deux versions d'un texte ou d'un code : les différences s'affichent côte à côte, au mot ou au caractère près. Tu corriges directement dans la comparaison, tu fusionnes d'un clic, et une IA peut expliquer chaque changement.",
      en: "Paste two versions of a text or some code: differences show side by side, down to the word or character. Edit right inside the comparison, merge in one click, and let an AI explain each change."
    },
    challenge: {
      fr: "Modifier le texte directement dans la comparaison, avec ré-indentation automatique du code fusionné.",
      en: "Editing right inside the diff, with merged code re-indented automatically."
    }
  },
  {
    id: "devinedevine", effort: 5, start: "2026-11-11", useful: 6, name: "devinedevine", size: "wide", repo: "devinedevine",
    live: "https://funappi.github.io/devinedevine/", status: "live", media: "real",
    colors: ["#0d0b2e", "#ffd60a", "#22c55e", "#ff7a1a"],
    platforms: ["phone"], pills: ["offline", "motion", "multi", "free"],
    tech: ["HTML", "JavaScript"], license: "MIT",
    floats: [1, 4, 5],
    tagline: { fr: "Le jeu de soirée, téléphone sur le front", en: "The party game played with your phone on your forehead" },
    desc: {
      fr: "Pose le téléphone sur ton front : les autres te font deviner le mot. Penche vers le bas pour valider, vers le haut pour passer. Plus de 2 000 mots, mode équipes, mode adulte et QR code pour que tout le monde rejoigne.",
      en: "Put the phone on your forehead and let the others make you guess the word. Tilt down to score, up to pass. Over 2,000 words, team mode, an adult mode and a QR code so everyone can join."
    },
    challenge: {
      fr: "Lire le gyroscope sur iPhone comme sur Android pour valider d'un simple mouvement de tête.",
      en: "Reading the gyroscope on both iPhone and Android so a nod is all it takes."
    }
  },
  {
    id: "findstream", effort: 7, start: "2026-03-09", useful: 4, name: "FindStream", size: "sm", repo: "Find-Stream",
    live: "https://find-stream.netlify.app/", status: "live", media: "preview",
    colors: ["#0b0518", "#8b5cf6", "#e040fb", "#22d3ee"],
    platforms: ["desktop", "phone"], pills: ["auto", "noaccount"],
    tech: ["Python", "GitHub Actions", "Apps Script", "JavaScript"], license: "PolyForm NC",
    floats: [2],
    tagline: { fr: "L'annuaire qui vérifie chaque nuit quels sites répondent", en: "A directory that checks every night which sites are up" },
    desc: {
      fr: "Un tableau de bord qui teste chaque nuit les sites de sa liste, suit leurs changements d'adresse et remplace automatiquement ceux qui ne répondent plus. Vue grille ou liste, favoris et thème jour ou nuit.",
      en: "A dashboard that tests every site on its list each night, follows address changes and automatically replaces the ones that stop responding. Grid or list view, favourites, and a day or night theme."
    },
    challenge: {
      fr: "Un robot Python lancé chaque nuit par GitHub Actions, qui écarte les faux liens avant qu'ils n'arrivent dans la liste.",
      en: "A Python bot run nightly by GitHub Actions that weeds out junk links before they reach the list."
    }
  },
  {
    id: "autoplay", effort: 5, start: "2026-11-05", useful: 5, name: "Autoplay", size: "sm", repo: "",
    live: "", status: "wip", media: "preview",
    colors: ["#120a26", "#ff3d6e", "#7c5cff", "#ffd1dc"],
    platforms: ["browser", "phone"], pills: ["extension", "noaccount"],
    tech: ["JavaScript", "Manifest V3", "Node.js", "Python"], license: "",
    floats: [3, 5, 4],
    parent: "freeflix",
    tagline: { fr: "Les épisodes s'enchaînent sans toucher à rien", en: "Episodes play back to back, hands-free" },
    desc: {
      fr: "Une extension pour Chrome, Edge, Brave et Firefox qui lance la lecture, saute l'intro et le générique, puis passe à l'épisode suivant et le note dans Watchlist. Elle bloque aussi les popups publicitaires et se pilote depuis le téléphone, en scannant un QR code.",
      en: "An extension for Chrome, Edge, Brave and Firefox that starts playback, skips the intro and credits, then moves on to the next episode and logs it in Watchlist. It also blocks ad popups and can be controlled from your phone by scanning a QR code."
    },
    challenge: {
      fr: "Piloter des lecteurs vidéo enfermés dans les pages d'autres sites, tout en bloquant leurs popups sans gêner les vrais clics.",
      en: "Controlling video players locked inside other sites' pages while blocking their popups, without getting in the way of real clicks."
    }
  },
  {
    id: "walkman", effort: 5, start: "2026-10-18", useful: 5, name: "Walkman", size: "sm", repo: "Walkman",
    live: "", status: "live", media: "preview",
    colors: ["#1c120c", "#f08a24", "#c2452d", "#f6e9c8"],
    platforms: ["desktop", "phone"], pills: ["ai", "noaccount"],
    tech: ["Python", "Tkinter", "yt-dlp", "FFmpeg", "Gemini", "JavaScript"], license: "PolyForm NC",
    floats: [2, 3],
    tagline: { fr: "Ta liste de morceaux, en MP3 d'un coup", en: "Your track list, turned into MP3s in one go" },
    desc: {
      fr: "On colle une liste de titres, on choisit MP3 ou MP4, et Walkman télécharge tout avec yt-dlp, écarte les mauvaises versions et explique chaque échec. Un QR code ouvre la même chose sur le téléphone, et une capture de playlist peut devenir une liste. Habillage de vieille cassette à double bobine.",
      en: "Paste a list of titles, pick MP3 or MP4, and Walkman downloads everything with yt-dlp, skips the wrong versions and explains every failure. A QR code opens the same thing on your phone, and a playlist screenshot can become a list. Styled as an old two-reel cassette."
    },
    challenge: {
      fr: "Faire arriver les fichiers directement sur le téléphone, sans rien y installer, avec un petit serveur protégé par un QR code à usage de session.",
      en: "Getting the files straight onto the phone with nothing to install, through a small server protected by a per-session QR code."
    }
  },
  {
    id: "boussole", effort: 10, start: "2026-10-27", useful: 8, name: "Boussole", size: "sm", repo: "",
    live: "", status: "wip", media: "real",
    colors: ["#0b1626", "#f5b70a", "#5b8def", "#38bdf8"],
    platforms: ["phone", "tablet", "desktop"], pills: ["offline", "install", "sync", "ai"],
    tech: ["JavaScript", "PWA", "Python", "Flask", "SQLite", "GTFS"], license: "",
    floats: [2, 7, 4],
    tagline: { fr: "Ton tableau de bord, au quotidien comme en voyage", en: "Your dashboard for everyday life and travel" },
    desc: {
      fr: "Au quotidien : quand partir pour attraper ton bus selon ta position, les horaires de tes restos préférés, les sorties de tes séries et tes objectifs de l'année. En voyage : tes billets lus automatiquement, l'heure de départ pour chacun, les formalités et le trajet depuis l'aéroport.",
      en: "Day to day: when to leave to catch your bus based on where you are, your favourite restaurants' hours, new episodes of your shows and your goals for the year. On a trip: tickets read automatically, when to leave for each one, entry rules and the ride from the airport."
    },
    challenge: {
      fr: "Donner des départs fiables sans clé d'API : l'appli trouve seule les réseaux de transport du lieu, puis lit leurs horaires officiels et leur temps réel.",
      en: "Reliable departures with no API key: the app finds the local transit networks by itself, then reads their official timetables and live data."
    }
  }
];
