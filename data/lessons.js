window.LinguaData = window.LinguaData || {
  themes: [],
  decks: {},
  lessons: {}
};

window.LinguaData.lessons = {
  en: [
    {
      id: "sounds",
      number: "01",
      kicker: "SONS & ÉCRITURE · 4 MIN",
      title: "Découvrir les sons de l’anglais",
      summary: "Apprivoise le « th », le « h » aspiré et les voyelles longues sans stress.",
      tags: ["Prononciation", "Audio"],
      goal: "daily",
      pathStep: 2,
      steps: [
        {
          type: "intro",
          title: "Quatre sons clés pour bien démarrer",
          body: "L’anglais ne se prononce pas toujours comme il s’écrit. Écoute chaque exemple à vitesse normale ou lente.",
          items: [
            {
              term: "th — Thank you / This",
              phonetic: "langue entre les dents",
              meaning: "Son doux (thank) ou voisé (this)",
              example: "Thank you for this coffee.",
              exampleFr: "Merci pour ce café."
            },
            {
              term: "h — Hello / House",
              phonetic: "h aspiré (souffle léger)",
              meaning: "Contrairement au français, le « h » s’entend",
              example: "Hello, welcome to my house.",
              exampleFr: "Bonjour, bienvenue chez moi."
            },
            {
              term: "r — Red / Right",
              phonetic: "langue recourbée, sans rouler",
              meaning: "Son doux vers l’arrière de la bouche",
              example: "Yes, that is right.",
              exampleFr: "Oui, c’est exact."
            },
            {
              term: "ee / ea — Please / Tea",
              phonetic: "« i » long",
              meaning: "Deux lettres donnent souvent un « i » étiré",
              example: "A cup of tea, please.",
              exampleFr: "Une tasse de thé, s’il vous plaît."
            }
          ]
        },
        {
          type: "quiz",
          prompt: "Écoute la phrase et choisis ce que tu entends.",
          audioText: "Thank you for your help.",
          options: [
            "Merci pour votre aide.",
            "Bonjour, comment allez-vous ?",
            "Un café, s’il vous plaît."
          ],
          answer: 0,
          explanation: "« Thank you for your help » signifie « Merci pour votre aide »."
        },
        {
          type: "quiz",
          prompt: "Dans quel mot le « h » initial est-il bien prononcé (aspiré) ?",
          audioText: "Hello, how are you?",
          options: [
            "Hello (bonjour)",
            "Hour (heure)",
            "Honest (honnête)"
          ],
          answer: 0,
          explanation: "Dans « Hello » et « How », on expire légèrement sur le « h ». « Hour » et « honest » font partie des rares exceptions muettes."
        },
        {
          type: "builder",
          prompt: "Remets les mots dans l’ordre pour dire :",
          french: "Une tasse de thé, s’il vous plaît.",
          tokens: ["A", "cup", "of", "tea,", "please."],
          distractors: ["hello"],
          explanation: "En anglais, « please » se place très naturellement à la fin de la demande."
        }
      ]
    },
    {
      id: "greetings",
      number: "02",
      kicker: "LES PREMIERS MOTS · 5 MIN",
      title: "Dire bonjour et se présenter",
      summary: "Saluer quelqu’un, dire ton prénom et engager un premier échange.",
      tags: ["Vocabulaire", "Audio"],
      goal: "daily",
      steps: [
        {
          type: "intro",
          title: "Les indispensables d’une rencontre",
          body: "Avec quatre formules simples, tu peux déjà ouvrir une conversation polie.",
          items: [
            {
              term: "Hello / Good morning",
              phonetic: "bonjour / bonjour (matin)",
              meaning: "Formules polyvalentes et chaleureuses",
              example: "Good morning! Nice to meet you.",
              exampleFr: "Bonjour ! Ravi de vous rencontrer."
            },
            {
              term: "My name is… / I am…",
              phonetic: "je m’appelle… / je suis…",
              meaning: "Pour se présenter simplement",
              example: "Hi, my name is Claire.",
              exampleFr: "Salut, je m’appelle Claire."
            },
            {
              term: "I am from France.",
              phonetic: "je viens de France",
              meaning: "Indiquer son origine",
              example: "I am from Lyon, in France.",
              exampleFr: "Je viens de Lyon, en France."
            },
            {
              term: "Nice to meet you.",
              phonetic: "ravi(e) de faire ta connaissance",
              meaning: "Formule de politesse après les prénoms",
              example: "Nice to meet you, Sam!",
              exampleFr: "Ravi de te rencontrer, Sam !"
            }
          ]
        },
        {
          type: "quiz",
          prompt: "Comment réponds-tu poliment quand quelqu’un vient de te dire son prénom ?",
          audioText: "Nice to meet you.",
          options: [
            "Nice to meet you.",
            "Goodbye, see you tomorrow.",
            "Excuse me, where is the station?"
          ],
          answer: 0,
          explanation: "« Nice to meet you » est la formule standard pour dire « Enchanté / Ravi de vous rencontrer »."
        },
        {
          type: "builder",
          prompt: "Construis la phrase pour te présenter :",
          french: "Bonjour, je m’appelle Alex.",
          tokens: ["Hello,", "my", "name", "is", "Alex."],
          distractors: ["are"],
          explanation: "On utilise « my name is » suivi directement du prénom."
        },
        {
          type: "builder",
          prompt: "Indique d’où tu viens :",
          french: "Je viens de France.",
          tokens: ["I", "am", "from", "France."],
          distractors: ["to"],
          explanation: "« To be from » permet d’indiquer sa ville ou son pays d’origine."
        }
      ]
    },
    {
      id: "sentences",
      number: "03",
      kicker: "FAIRE UNE PHRASE · 7 MIN",
      title: "Construire ses premières phrases",
      summary: "Maîtrise l’ordre Sujet + Verbe + Complément, la négation et les questions simples.",
      tags: ["Phrases", "Grammaire"],
      goal: "daily",
      pathStep: 4,
      steps: [
        {
          type: "intro",
          title: "Trois schémas qui débloquent tout",
          body: "L’anglais suit un ordre très régulier. Retiens ces trois structures modèles.",
          items: [
            {
              term: "Sujet + verbe + objet",
              phonetic: "I speak English",
              meaning: "Phrase affirmative directe",
              example: "I learn English every day.",
              exampleFr: "J’apprends l’anglais tous les jours."
            },
            {
              term: "don’t + verbe",
              phonetic: "négation au présent",
              meaning: "Placé juste avant le verbe principal",
              example: "I don’t understand this word.",
              exampleFr: "Je ne comprends pas ce mot."
            },
            {
              term: "Do you + verbe ?",
              phonetic: "question ouverte simple",
              meaning: "Ajoute « Do » devant le sujet pour poser une question",
              example: "Do you speak French?",
              exampleFr: "Parlez-vous français ?"
            }
          ]
        },
        {
          type: "quiz",
          prompt: "Quelle phrase signifie « Je ne parle pas très vite » ?",
          options: [
            "I don’t speak very fast.",
            "I no speak very fast.",
            "Don’t I speak very fast."
          ],
          answer: 0,
          explanation: "Avec un verbe courant au présent, la négation se forme avec « don’t » entre le sujet et le verbe."
        },
        {
          type: "builder",
          prompt: "Pose une question simple :",
          french: "Parles-tu français ?",
          tokens: ["Do", "you", "speak", "French?"],
          distractors: ["is"],
          explanation: "« Do you + verbe » permet de poser la majorité des questions au présent."
        },
        {
          type: "builder",
          prompt: "Exprime une négation :",
          french: "Je ne comprends pas ce mot.",
          tokens: ["I", "don’t", "understand", "this", "word."],
          distractors: ["not"],
          explanation: "« I don’t understand » est une phrase réflexe précieuse dès les premières conversations."
        }
      ]
    },
    {
      id: "dialogue",
      number: "04",
      kicker: "ÉCOUTER ET COMPRENDRE · 6 MIN",
      title: "Une petite conversation",
      summary: "Écoute un échange naturel entre deux personnes et vérifie ta compréhension.",
      tags: ["Compréhension", "Audio"],
      goal: "daily",
      steps: [
        {
          type: "dialogue",
          title: "Rencontre dans un café",
          context: "Écoute chaque réplique. Tu peux afficher la traduction si besoin.",
          lines: [
            { speaker: "Emma", text: "Hello! Is this seat free?", translation: "Bonjour ! Cette place est-elle libre ?" },
            { speaker: "Lucas", text: "Yes, of course. Please sit down.", translation: "Oui, bien sûr. Je vous en prie, asseyez-vous." },
            { speaker: "Emma", text: "Thank you. My name is Emma. Are you from here?", translation: "Merci. Je m’appelle Emma. Vous êtes d’ici ?" },
            { speaker: "Lucas", text: "Nice to meet you, Emma. I’m Lucas, I’m visiting London for a week.", translation: "Ravi de vous rencontrer, Emma. Je suis Lucas, je visite Londres pour une semaine." }
          ]
        },
        {
          type: "quiz",
          prompt: "Que demande Emma au début du dialogue ?",
          audioText: "Hello! Is this seat free?",
          options: [
            "Si la place est libre.",
            "Où se trouve la gare.",
            "Quelle heure il est."
          ],
          answer: 0,
          explanation: "« Is this seat free? » signifie « Cette place est-elle libre ? »."
        },
        {
          type: "quiz",
          prompt: "Pourquoi Lucas est-il à Londres ?",
          audioText: "I’m visiting London for a week.",
          options: [
            "Il visite la ville pendant une semaine.",
            "Il habite à Londres depuis dix ans.",
            "Il cherche son train pour Paris."
          ],
          answer: 0,
          explanation: "« Visiting London for a week » indique un séjour d’une semaine."
        },
        {
          type: "builder",
          prompt: "Reconstruis la réponse polie de Lucas :",
          french: "Oui, bien sûr. Asseyez-vous s’il vous plaît.",
          tokens: ["Yes,", "of", "course.", "Please", "sit", "down."],
          distractors: ["no"],
          explanation: "« Of course » signifie « bien sûr » et adoucit la réponse."
        }
      ]
    },
    {
      id: "travel-cafe",
      number: "05",
      kicker: "EN VOYAGE · 6 MIN",
      title: "Au café et dans la ville",
      summary: "Commander une boisson, demander ton chemin et payer sereinement.",
      tags: ["Voyage", "Pratique"],
      goal: "travel",
      steps: [
        {
          type: "intro",
          title: "Formules utiles en déplacement",
          body: "En anglais, « Could I have… » et « Excuse me » rendent toutes tes demandes très naturelles.",
          items: [
            {
              term: "I would like…",
              phonetic: "je voudrais…",
              meaning: "Poli pour commander au restaurant ou au café",
              example: "I would like a coffee and some water.",
              exampleFr: "Je voudrais un café et de l’eau."
            },
            {
              term: "How much is it?",
              phonetic: "combien ça coûte ?",
              meaning: "Pour demander le prix",
              example: "Excuse me, how much is this ticket?",
              exampleFr: "Excusez-moi, combien coûte ce billet ?"
            },
            {
              term: "Where is the…?",
              phonetic: "où est le / la… ?",
              meaning: "Pour trouver un lieu",
              example: "Where is the train station, please?",
              exampleFr: "Où est la gare, s’il vous plaît ?"
            }
          ]
        },
        {
          type: "quiz",
          prompt: "Écoute la commande et identifie ce que la personne demande.",
          audioText: "I would like a tea and a sandwich, please.",
          options: [
            "Un thé et un sandwich.",
            "Un café et l’addition.",
            "Un billet de train."
          ],
          answer: 0,
          explanation: "« A tea and a sandwich » correspond à un thé et un sandwich."
        },
        {
          type: "builder",
          prompt: "Demande ton chemin poliment :",
          french: "Excusez-moi, où est la gare ?",
          tokens: ["Excuse", "me,", "where", "is", "the", "station?"],
          distractors: ["who"],
          explanation: "« Where is the… ? » sert à situer n’importe quel lieu précis."
        }
      ]
    },
    {
      id: "daily-life",
      number: "06",
      kicker: "CONVERSATION · 7 MIN",
      title: "Décrire sa journée et donner son avis",
      summary: "Relier ses idées avec des connecteurs simples pour parler de sa routine ou du travail.",
      tags: ["Conversation", "Travail"],
      goal: "work",
      steps: [
        {
          type: "intro",
          title: "Relier ses phrases pour sonner naturel",
          body: "Quelques mots de liaison suffisent pour passer de phrases isolées à un vrai récit.",
          items: [
            {
              term: "Usually / Every morning",
              phonetic: "d’habitude / chaque matin",
              meaning: "Décrire une habitude",
              example: "Usually, I start work at nine.",
              exampleFr: "D’habitude, je commence le travail à neuf heures."
            },
            {
              term: "Because",
              phonetic: "parce que",
              meaning: "Expliquer une raison",
              example: "I like this project because it is useful.",
              exampleFr: "J’aime ce projet parce qu’il est utile."
            },
            {
              term: "I think that…",
              phonetic: "je pense que…",
              meaning: "Exprimer son opinion avec nuance",
              example: "I think that we have enough time.",
              exampleFr: "Je pense que nous avons assez de temps."
            }
          ]
        },
        {
          type: "quiz",
          prompt: "Quel mot complète le mieux : « I learn English ___ I want to travel » ?",
          options: [
            "because",
            "where",
            "tomorrow"
          ],
          answer: 0,
          explanation: "« Because » introduit la cause : « J’apprends l’anglais parce que je veux voyager »."
        },
        {
          type: "builder",
          prompt: "Exprime ton avis en réunion ou en discussion :",
          french: "Je pense que cette idée est bonne.",
          tokens: ["I", "think", "this", "idea", "is", "good."],
          distractors: ["why"],
          explanation: "En anglais courant, « that » après « I think » est souvent facultatif."
        }
      ]
    }
  ],

  it: [
    {
      id: "sounds",
      number: "01",
      kicker: "SONS & ÉCRITURE · 4 MIN",
      title: "Découvrir les sons de l’italien",
      summary: "Maîtrise la lecture fluide : « c/ci/ch », « gn », « gl » et les consonnes doubles.",
      tags: ["Prononciation", "Audio"],
      goal: "daily",
      pathStep: 2,
      steps: [
        {
          type: "intro",
          title: "L’italien se lit presque exactement comme il s’écrit",
          body: "Quelques règles régulières te permettent de lire n’importe quel mot italien à voix haute.",
          items: [
            {
              term: "ci / ce — Ciao / Cena",
              phonetic: "se prononce « tch »",
              meaning: "Devant i ou e, le c est doux",
              example: "Ciao, ci vediamo a cena.",
              exampleFr: "Salut, on se voit au dîner."
            },
            {
              term: "ch — Chiamo / Che",
              phonetic: "se prononce « k »",
              meaning: "Le « h » durcit le c ou le g devant i et e",
              example: "Mi chiamo Marco.",
              exampleFr: "Je m’appelle Marco."
            },
            {
              term: "gn — Bagno / Ogni",
              phonetic: "comme « montagne »",
              meaning: "Identique au « gn » français",
              example: "Studio italiano ogni giorno.",
              exampleFr: "J’étudie l’italien chaque jour."
            },
            {
              term: "Consonnes doubles — Caffè / Grazie",
              phonetic: "appui net sur la consonne",
              meaning: "On prolonge légèrement les consonnes doublées",
              example: "Un caffè caldo, per favore.",
              exampleFr: "Un café chaud, s’il vous plaît."
            }
          ]
        },
        {
          type: "quiz",
          prompt: "Écoute la phrase et choisis sa traduction.",
          audioText: "Un caffè, per favore.",
          options: [
            "Un café, s’il vous plaît.",
            "Au revoir, à demain.",
            "Je ne comprends pas."
          ],
          answer: 0,
          explanation: "« Un caffè, per favore » signifie « Un café, s’il vous plaît »."
        },
        {
          type: "quiz",
          prompt: "Comment se prononce « ch » dans « Mi chiamo » ?",
          audioText: "Mi chiamo Alex.",
          options: [
            "Comme un « k » (kiamo)",
            "Comme un « ch » français (chiamo)",
            "Comme un « tch » (tchiamo)"
          ],
          answer: 0,
          explanation: "En italien, « ch » devant i ou e se prononce toujours « k »."
        },
        {
          type: "builder",
          prompt: "Remets les mots dans l’ordre :",
          french: "Je m’appelle Alex.",
          tokens: ["Mi", "chiamo", "Alex."],
          distractors: ["grazie"],
          explanation: "« Mi chiamo » s’utilise aussi bien dans un cadre amical que poli."
        }
      ]
    },
    {
      id: "greetings",
      number: "02",
      kicker: "LES PREMIERS MOTS · 5 MIN",
      title: "Dire bonjour et se présenter",
      summary: "Choisir entre « Ciao » et « Buongiorno », te présenter et saluer chaleureusement.",
      tags: ["Vocabulaire", "Audio"],
      goal: "daily",
      steps: [
        {
          type: "intro",
          title: "Saluer selon la situation",
          body: "En italien, on distingue le registre familier (« Ciao ») et le registre poli (« Buongiorno / Buonasera »).",
          items: [
            {
              term: "Buongiorno / Buonasera",
              phonetic: "bonjour / bonsoir",
              meaning: "Idéal avec des inconnus ou dans un commerce",
              example: "Buongiorno, come sta?",
              exampleFr: "Bonjour, comment allez-vous ?"
            },
            {
              term: "Ciao, come stai?",
              phonetic: "salut, comment vas-tu ?",
              meaning: "Entre amis, collègues proches ou famille",
              example: "Ciao Giulia, come stai?",
              exampleFr: "Salut Giulia, comment vas-tu ?"
            },
            {
              term: "Piacere!",
              phonetic: "enchanté(e) !",
              meaning: "Court et très naturel après s’être présenté",
              example: "Mi chiamo Sofia, piacere!",
              exampleFr: "Je m’appelle Sofia, enchantée !"
            },
            {
              term: "Sono francese.",
              phonetic: "je suis français(e)",
              meaning: "Pas besoin du pronom « io » devant le verbe",
              example: "Sono francese e abito a Parigi.",
              exampleFr: "Je suis français et j’habite à Paris."
            }
          ]
        },
        {
          type: "quiz",
          prompt: "Tu entres dans une boulangerie à Rome le matin. Quelle formule est la plus adaptée ?",
          audioText: "Buongiorno!",
          options: [
            "Buongiorno!",
            "Arrivederci!",
            "Non capisco."
          ],
          answer: 0,
          explanation: "« Buongiorno » est la salutation polie idéale le matin et en journée."
        },
        {
          type: "builder",
          prompt: "Construis la phrase :",
          french: "Bonjour ! Je m’appelle Claire, enchantée.",
          tokens: ["Buongiorno!", "Mi", "chiamo", "Claire,", "piacere."],
          distractors: ["dove"],
          explanation: "« Piacere » suffit à lui seul pour dire « Enchanté(e) »."
        }
      ]
    },
    {
      id: "sentences",
      number: "03",
      kicker: "FAIRE UNE PHRASE · 7 MIN",
      title: "Construire ses premières phrases",
      summary: "Utilise les verbes sans pronom obligatoire, la négation avec « non » et les questions simples.",
      tags: ["Phrases", "Grammaire"],
      goal: "daily",
      pathStep: 4,
      steps: [
        {
          type: "intro",
          title: "Des phrases légères et directes",
          body: "La terminaison du verbe indique déjà qui parle : on omet souvent « io » (je) ou « tu ».",
          items: [
            {
              term: "Parlo un po’ di italiano",
              phonetic: "je parle un peu italien",
              meaning: "Le « -o » final indique déjà « je »",
              example: "Parlo francese e imparo l’italiano.",
              exampleFr: "Je parle français et j’apprends l’italien."
            },
            {
              term: "Non + verbe",
              phonetic: "négation simple",
              meaning: "Il suffit de placer « non » juste avant le verbe",
              example: "Non capisco questa parola.",
              exampleFr: "Je ne comprends pas ce mot."
            },
            {
              term: "L’intonation pose la question",
              phonetic: "Parli francese?",
              meaning: "Pas besoin d’inverser l’ordre des mots",
              example: "Abiti a Milano?",
              exampleFr: "Habites-tu à Milan ?"
            }
          ]
        },
        {
          type: "quiz",
          prompt: "Comment dit-on « Je ne comprends pas » en italien ?",
          options: [
            "Non capisco.",
            "Capisco non.",
            "No capisco pas."
          ],
          answer: 0,
          explanation: "En italien, « non » se place toujours immédiatement devant le verbe."
        },
        {
          type: "builder",
          prompt: "Assemble la phrase :",
          french: "Je parle un peu italien.",
          tokens: ["Parlo", "un", "po’", "di", "italiano."],
          distractors: ["non"],
          explanation: "« Un po’ » est la forme courante pour « un peu »."
        },
        {
          type: "builder",
          prompt: "Exprime une négation :",
          french: "Je ne comprends pas ce mot.",
          tokens: ["Non", "capisco", "questa", "parola."],
          distractors: ["sì"],
          explanation: "« Questa parola » signifie « ce mot » (féminin en italien)."
        }
      ]
    },
    {
      id: "dialogue",
      number: "04",
      kicker: "ÉCOUTER ET COMPRENDRE · 6 MIN",
      title: "Une petite conversation",
      summary: "Écoute un échange quotidien en Italie et repère les expressions clés.",
      tags: ["Compréhension", "Audio"],
      goal: "daily",
      steps: [
        {
          type: "dialogue",
          title: "Au bar le matin",
          context: "Écoute les répliques et active la traduction uniquement si tu en as besoin.",
          lines: [
            { speaker: "Elena", text: "Buongiorno! Vorrei un cappuccino e un cornetto, per favore.", translation: "Bonjour ! Je voudrais un cappuccino et un croissant, s’il vous plaît." },
            { speaker: "Barista", text: "Subito! Altro?", translation: "Tout de suite ! Autre chose ?" },
            { speaker: "Elena", text: "Un bicchiere d’acqua, grazie. Quanto costa?", translation: "Un verre d’eau, merci. Combien ça coûte ?" },
            { speaker: "Barista", text: "Sono tre euro e cinquanta.", translation: "Cela fait trois euros cinquante." }
          ]
        },
        {
          type: "quiz",
          prompt: "Que commande Elena en premier ?",
          audioText: "Vorrei un cappuccino e un cornetto, per favore.",
          options: [
            "Un cappuccino et un croissant.",
            "Un thé et un sandwich.",
            "Deux cafés noirs."
          ],
          answer: 0,
          explanation: "« Cornetto » désigne le croissant du petit-déjeuner en Italie."
        },
        {
          type: "quiz",
          prompt: "Que signifie la question « Quanto costa? » ?",
          audioText: "Quanto costa?",
          options: [
            "Combien ça coûte ?",
            "Où est la sortie ?",
            "Comment vous appelez-vous ?"
          ],
          answer: 0,
          explanation: "« Quanto costa? » est la formule directe pour demander un prix."
        },
        {
          type: "builder",
          prompt: "Reconstruis la commande polie :",
          french: "Je voudrais un verre d’eau, merci.",
          tokens: ["Vorrei", "un", "bicchiere", "d’acqua,", "grazie."],
          distractors: ["ciao"],
          explanation: "« Vorrei » (conditionnel de volere) signifie « je voudrais »."
        }
      ]
    },
    {
      id: "travel-cafe",
      number: "05",
      kicker: "EN VOYAGE · 6 MIN",
      title: "Se repérer en ville et voyager",
      summary: "Demander une direction, acheter un billet et utiliser les formules de politesse.",
      tags: ["Voyage", "Pratique"],
      goal: "travel",
      steps: [
        {
          type: "intro",
          title: "Les réflexes pour se déplacer en Italie",
          body: "Trois expressions suffisent pour te repérer facilement dans une gare ou en centre-ville.",
          items: [
            {
              term: "Mi scusi, dov’è…?",
              phonetic: "excusez-moi, où est… ?",
              meaning: "Formule polie pour aborder un passant",
              example: "Mi scusi, dov’è la stazione?",
              exampleFr: "Excusez-moi, où est la gare ?"
            },
            {
              term: "Un biglietto per…",
              phonetic: "un billet pour…",
              meaning: "Au guichet de train ou de musée",
              example: "Vorrei un biglietto per Firenze.",
              exampleFr: "Je voudrais un billet pour Florence."
            },
            {
              term: "Sempre dritto / A destra / A sinistra",
              phonetic: "tout droit / à droite / à gauche",
              meaning: "Comprendre les indications simples",
              example: "Vada sempre dritto, poi a sinistra.",
              exampleFr: "Allez tout droit, puis à gauche."
            }
          ]
        },
        {
          type: "quiz",
          prompt: "Écoute l’indication et choisis la bonne direction.",
          audioText: "Sempre dritto, poi a destra.",
          options: [
            "Tout droit, puis à droite.",
            "À gauche, puis derrière.",
            "Tournez tout de suite à gauche."
          ],
          answer: 0,
          explanation: "« Sempre dritto » = tout droit, « a destra » = à droite."
        },
        {
          type: "builder",
          prompt: "Demande où se trouve la gare :",
          french: "Excusez-moi, où est la gare ?",
          tokens: ["Mi", "scusi,", "dov’è", "la", "stazione?"],
          distractors: ["quando"],
          explanation: "« Dov’è » est la contraction de « dove è » (où est)."
        }
      ]
    },
    {
      id: "daily-life",
      number: "06",
      kicker: "CONVERSATION · 7 MIN",
      title: "Décrire sa journée et donner son avis",
      summary: "Parler de son emploi du temps, expliquer une raison avec « perché » et partager son point de vue.",
      tags: ["Conversation", "Travail"],
      goal: "work",
      steps: [
        {
          type: "intro",
          title: "Connecter tes idées en italien",
          body: "Ajoute des repères de temps et de cause pour tenir une petite discussion fluide.",
          items: [
            {
              term: "Di solito",
              phonetic: "d’habitude",
              meaning: "Parler de sa routine",
              example: "Di solito lavoro da casa il venerdì.",
              exampleFr: "D’habitude je travaille de la maison le vendredi."
            },
            {
              term: "Perché",
              phonetic: "parce que / pourquoi",
              meaning: "Sert à la fois pour la question et la réponse",
              example: "Studio italiano perché amo questa lingua.",
              exampleFr: "J’étudie l’italien parce que j’aime cette langue."
            },
            {
              term: "Secondo me…",
              phonetic: "selon moi / à mon avis…",
              meaning: "Donner son avis naturellement",
              example: "Secondo me è una buona idea.",
              exampleFr: "À mon avis, c’est une bonne idée."
            }
          ]
        },
        {
          type: "quiz",
          prompt: "Quelle expression introduit un avis personnel ?",
          options: [
            "Secondo me…",
            "Arrivederci…",
            "Quanto costa…"
          ],
          answer: 0,
          explanation: "« Secondo me » est très utilisé à l’oral comme au travail pour dire « à mon avis »."
        },
        {
          type: "builder",
          prompt: "Exprime ton opinion :",
          french: "À mon avis, c’est une bonne idée.",
          tokens: ["Secondo", "me", "è", "una", "buona", "idea."],
          distractors: ["dove"],
          explanation: "« Una buona idea » signifie « une bonne idée »."
        }
      ]
    }
  ],

  es: [
    {
      id: "sounds",
      number: "01",
      kicker: "SONS & ÉCRITURE · 4 MIN",
      title: "Découvrir les sons de l’espagnol",
      summary: "Repère le « ñ », la « jota », le « r » et la ponctuation inversée ¿ et ¡.",
      tags: ["Prononciation", "Audio"],
      goal: "daily",
      pathStep: 2,
      steps: [
        {
          type: "intro",
          title: "Une orthographe claire et musicale",
          body: "L’espagnol est très phonétique : chaque voyelle garde toujours le même son pur.",
          items: [
            {
              term: "ñ — Mañana / Español",
              phonetic: "comme « montagne »",
              meaning: "Une lettre à part entière de l’alphabet",
              example: "Hasta mañana, hablamos español.",
              exampleFr: "À demain, on parle espagnol."
            },
            {
              term: "j / ge / gi — Juego / Gente",
              phonetic: "son rauque depuis le fond de la gorge",
              meaning: "La « jota », douce mais bien audible",
              example: "La gente aquí es muy amable.",
              exampleFr: "Les gens ici sont très aimables."
            },
            {
              term: "ll — Llamo / Calle",
              phonetic: "proche d’un « y » (yamo)",
              meaning: "Très fréquent dans « Me llamo »",
              example: "Me llamo Diego.",
              exampleFr: "Je m’appelle Diego."
            },
            {
              term: "¿ … ? et ¡ … !",
              phonetic: "ponctuation d’ouverture",
              meaning: "Annonce dès le début l’intonation de la phrase",
              example: "¡Hola! ¿Cómo estás?",
              exampleFr: "Bonjour ! Comment vas-tu ?"
            }
          ]
        },
        {
          type: "quiz",
          prompt: "Écoute la phrase et choisis sa signification.",
          audioText: "Adiós, hasta mañana.",
          options: [
            "Au revoir, à demain.",
            "Un café, s’il vous plaît.",
            "Merci pour ton aide."
          ],
          answer: 0,
          explanation: "« Hasta mañana » signifie « À demain »."
        },
        {
          type: "quiz",
          prompt: "À quoi sert le point d’interrogation inversé « ¿ » au début d’une question ?",
          audioText: "¿Cómo estás?",
          options: [
            "Il signale dès le début qu’il s’agit d’une question.",
            "Il indique que la phrase est au passé.",
            "Il remplace le point final."
          ],
          answer: 0,
          explanation: "En espagnol, les questions s’ouvrent par « ¿ » et se ferment par « ? »."
        },
        {
          type: "builder",
          prompt: "Remets les mots dans l’ordre :",
          french: "Bonjour ! Comment vas-tu ?",
          tokens: ["¡Hola!", "¿Cómo", "estás?"],
          distractors: ["adiós"],
          explanation: "« ¿Cómo estás? » s’emploie avec quelqu’un qu’on tutoie."
        }
      ]
    },
    {
      id: "greetings",
      number: "02",
      kicker: "LES PREMIERS MOTS · 5 MIN",
      title: "Dire bonjour et se présenter",
      summary: "Saluer selon le moment de la journée et te présenter naturellement.",
      tags: ["Vocabulaire", "Audio"],
      goal: "daily",
      steps: [
        {
          type: "intro",
          title: "Ouvrir la conversation avec chaleur",
          body: "Les salutations espagnoles varient légèrement selon le moment de la journée.",
          items: [
            {
              term: "Buenos días / Buenas tardes",
              phonetic: "bonjour (matin) / bonjour (après-midi)",
              meaning: "Toujours au pluriel en espagnol",
              example: "Buenos días, ¿qué tal?",
              exampleFr: "Bonjour, comment ça va ?"
            },
            {
              term: "Me llamo… / Soy…",
              phonetic: "je m’appelle… / je suis…",
              meaning: "Deux façons courantes de se présenter",
              example: "Hola, me llamo Clara.",
              exampleFr: "Salut, je m’appelle Clara."
            },
            {
              term: "Mucho gusto / Encantado",
              phonetic: "ravi(e) de faire ta connaissance",
              meaning: "Formule chaleureuse après les prénoms",
              example: "Mucho gusto, Carlos.",
              exampleFr: "Enchanté, Carlos."
            },
            {
              term: "Soy de Francia.",
              phonetic: "je suis de France",
              meaning: "« Ser » indique l’origine",
              example: "Soy de Francia y vivo en Lyon.",
              exampleFr: "Je suis de France et j’habite à Lyon."
            }
          ]
        },
        {
          type: "quiz",
          prompt: "Que signifie l’expression très courante « ¿Qué tal? » ?",
          audioText: "Hola, ¿qué tal?",
          options: [
            "Ça va ? / Comment ça va ?",
            "Quelle heure est-il ?",
            "Où habites-tu ?"
          ],
          answer: 0,
          explanation: "« ¿Qué tal? » est une manière simple et amicale de demander comment ça va."
        },
        {
          type: "builder",
          prompt: "Construis ta présentation :",
          french: "Bonjour, je m’appelle Alex et je suis de France.",
          tokens: ["Hola,", "me", "llamo", "Alex", "y", "soy", "de", "Francia."],
          distractors: ["estoy"],
          explanation: "On utilise « soy de » (verbe ser) pour indiquer son pays d’origine."
        }
      ]
    },
    {
      id: "sentences",
      number: "03",
      kicker: "FAIRE UNE PHRASE · 7 MIN",
      title: "Construire ses premières phrases",
      summary: "Distingue l’essentiel de « ser » et « estar », forme la négation et pose des questions.",
      tags: ["Phrases", "Grammaire"],
      goal: "daily",
      pathStep: 4,
      steps: [
        {
          type: "intro",
          title: "Trois clés pour construire tes phrases",
          body: "Comme en italien, le pronom sujet (« yo », « tú ») est souvent sous-entendu.",
          items: [
            {
              term: "Ser (identité) vs Estar (état / lieu)",
              phonetic: "Soy francés / Estoy bien",
              meaning: "Ser pour qui on est, Estar pour comment ou où on est",
              example: "Estoy en Madrid y estoy contento.",
              exampleFr: "Je suis à Madrid et je suis content."
            },
            {
              term: "No + verbe",
              phonetic: "négation directe",
              meaning: "Un seul mot « no » avant le verbe suffit",
              example: "No entiendo esta palabra.",
              exampleFr: "Je ne comprends pas ce mot."
            },
            {
              term: "¿Hablas francés?",
              phonetic: "question par intonation",
              meaning: "Même ordre que la phrase affirmative",
              example: "¿Hablas inglés o francés?",
              exampleFr: "Parles-tu anglais ou français ?"
            }
          ]
        },
        {
          type: "quiz",
          prompt: "Quel verbe utilise-t-on pour dire « Je suis à la gare » (un lieu) ?",
          options: [
            "Estoy en la estación.",
            "Soy en la estación.",
            "Tengo en la estación."
          ],
          answer: 0,
          explanation: "Pour situer une personne ou un objet dans l’espace, on utilise toujours « estar »."
        },
        {
          type: "builder",
          prompt: "Forme une phrase négative :",
          french: "Je ne comprends pas ce mot.",
          tokens: ["No", "entiendo", "esta", "palabra."],
          distractors: ["sí"],
          explanation: "La négation espagnole place simplement « no » avant le verbe."
        },
        {
          type: "builder",
          prompt: "Pose une question simple :",
          french: "Parles-tu français ?",
          tokens: ["¿Hablas", "francés?"],
          distractors: ["no"],
          explanation: "Le « -s » final de « hablas » indique déjà le tutoiement (« tu »)."
        }
      ]
    },
    {
      id: "dialogue",
      number: "04",
      kicker: "ÉCOUTER ET COMPRENDRE · 6 MIN",
      title: "Une petite conversation",
      summary: "Écoute un petit échange au café en Espagne et vérifie ce que tu as compris.",
      tags: ["Compréhension", "Audio"],
      goal: "daily",
      steps: [
        {
          type: "dialogue",
          title: "Une pause café à Séville",
          context: "Écoute chaque phrase puis réponds aux questions.",
          lines: [
            { speaker: "Mateo", text: "¡Buenos días! Quiero un café con leche, por favor.", translation: "Bonjour ! Je voudrais un café au lait, s’il vous plaît." },
            { speaker: "Camarera", text: "Muy bien. ¿Algo para comer?", translation: "Très bien. Quelque chose à manger ?" },
            { speaker: "Mateo", text: "Sí, una tostada con tomate, gracias.", translation: "Oui, une tartine à la tomate, merci." },
            { speaker: "Camarera", text: "Perfecto, enseguida se lo traigo.", translation: "Parfait, je vous l’apporte tout de suite." }
          ]
        },
        {
          type: "quiz",
          prompt: "Quelle boisson commande Mateo ?",
          audioText: "Quiero un café con leche, por favor.",
          options: [
            "Un café au lait.",
            "Un jus d’orange.",
            "Un thé glacé."
          ],
          answer: 0,
          explanation: "« Café con leche » signifie littéralement « café avec du lait »."
        },
        {
          type: "quiz",
          prompt: "Que demande la serveuse avec « ¿Algo para comer? » ?",
          audioText: "¿Algo para comer?",
          options: [
            "S’il veut quelque chose à manger.",
            "S’il paie par carte.",
            "S’il veut s’asseoir en terrasse."
          ],
          answer: 0,
          explanation: "« Algo » = quelque chose, « para comer » = à manger."
        },
        {
          type: "builder",
          prompt: "Reconstruis la commande :",
          french: "Je veux un café au lait, s’il vous plaît.",
          tokens: ["Quiero", "un", "café", "con", "leche,", "por", "favor."],
          distractors: ["adiós"],
          explanation: "En Espagne, « quiero » suivi de « por favor » est tout à fait courant et poli."
        }
      ]
    },
    {
      id: "travel-cafe",
      number: "05",
      kicker: "EN VOYAGE · 6 MIN",
      title: "Se repérer en ville et voyager",
      summary: "Demander ton chemin, le prix d’un billet et l’addition sans hésiter.",
      tags: ["Voyage", "Pratique"],
      goal: "travel",
      steps: [
        {
          type: "intro",
          title: "Indispensables en voyage",
          body: "Ces trois tournures couvrent la majorité des situations pratiques.",
          items: [
            {
              term: "Disculpe, ¿dónde está…?",
              phonetic: "excusez-moi, où est… ?",
              meaning: "Demander un lieu avec courtoisie",
              example: "Disculpe, ¿dónde está la estación?",
              exampleFr: "Excusez-moi, où est la gare ?"
            },
            {
              term: "¿Cuánto cuesta?",
              phonetic: "combien ça coûte ?",
              meaning: "Demander le prix d’un billet ou d’un objet",
              example: "¿Cuánto cuesta un billete de metro?",
              exampleFr: "Combien coûte un ticket de métro ?"
            },
            {
              term: "La cuenta, por favor.",
              phonetic: "l’addition, s’il vous plaît",
              meaning: "Demander à régler au restaurant",
              example: "Perdone, la cuenta, por favor.",
              exampleFr: "Pardon, l’addition, s’il vous plaît."
            }
          ]
        },
        {
          type: "quiz",
          prompt: "Écoute la phrase et choisis la bonne situation.",
          audioText: "La cuenta, por favor.",
          options: [
            "Tu demandes l’addition au restaurant.",
            "Tu demandes où sont les toilettes.",
            "Tu réserves une chambre d’hôtel."
          ],
          answer: 0,
          explanation: "« La cuenta » désigne l’addition."
        },
        {
          type: "builder",
          prompt: "Demande ton chemin :",
          french: "Excusez-moi, où est la gare ?",
          tokens: ["Disculpe,", "¿dónde", "está", "la", "estación?"],
          distractors: ["cuándo"],
          explanation: "On utilise « está » car il s’agit de la localisation d’un lieu."
        }
      ]
    },
    {
      id: "daily-life",
      number: "06",
      kicker: "CONVERSATION · 7 MIN",
      title: "Décrire sa journée et donner son avis",
      summary: "Parler de tes habitudes, expliquer un choix avec « porque » et exprimer ton opinion.",
      tags: ["Conversation", "Travail"],
      goal: "work",
      steps: [
        {
          type: "intro",
          title: "Structurer une idée simplement",
          body: "Ces connecteurs te permettent de nuancer tes phrases en discussion ou au travail.",
          items: [
            {
              term: "Normalmente",
              phonetic: "normalement / d’habitude",
              meaning: "Présenter une habitude quotidienne",
              example: "Normalmente empiezo a trabajar a las nueve.",
              exampleFr: "D’habitude je commence à travailler à neuf heures."
            },
            {
              term: "Porque",
              phonetic: "parce que (en un mot, sans accent)",
              meaning: "Expliquer une raison",
              example: "Aprendo español porque me gusta viajar.",
              exampleFr: "J’apprends l’espagnol parce que j’aime voyager."
            },
            {
              term: "Creo que…",
              phonetic: "je crois que / je pense que…",
              meaning: "Partager son avis en douceur",
              example: "Creo que es una buena idea.",
              exampleFr: "Je pense que c’est une bonne idée."
            }
          ]
        },
        {
          type: "quiz",
          prompt: "Complète la phrase : « Estudio español ___ quiero hablar con mis amigos. »",
          options: [
            "porque",
            "dónde",
            "mañana"
          ],
          answer: 0,
          explanation: "« Porque » (en un seul mot) signifie « parce que »."
        },
        {
          type: "builder",
          prompt: "Exprime ton point de vue :",
          french: "Je pense que c’est une bonne idée.",
          tokens: ["Creo", "que", "es", "una", "buena", "idea."],
          distractors: ["está"],
          explanation: "« Creo que » + verbe « ser » (« es ») sert à évaluer une idée ou un projet."
        }
      ]
    }
  ]
};
