window.LinguaData = window.LinguaData || { themes: [], decks: {}, lessons: {} };

const extraLessons = {
  en: [
    {
      id: "numbers-time",
      number: "07",
      kicker: "REPÈRES · 5 MIN",
      title: "Nombres, prix et heure",
      summary: "Lire une heure, comprendre un prix et réserver un horaire en anglais.",
      tags: ["Temps", "Audio"],
      goal: "daily",
      steps: [
        {
          type: "intro",
          title: "Dire l’heure et un prix simplement",
          body: "À l’oral, l’anglais emploie souvent « o’clock », « half past » et les dizaines simples.",
          items: [
            { term: "What time is it?", phonetic: "quelle heure est-il ?", meaning: "Question standard pour demander l’heure", example: "Excuse me, what time is it?", exampleFr: "Excusez-moi, quelle heure est-il ?" },
            { term: "It’s half past eight", phonetic: "il est huit heures et demie", meaning: "« Half past » = et demie", example: "The train leaves at half past eight.", exampleFr: "Le train part à huit heures et demie." },
            { term: "Twelve pounds fifty", phonetic: "douze livres cinquante", meaning: "Annoncer un prix naturellement", example: "That will be twelve pounds fifty, please.", exampleFr: "Cela fera douze livres cinquante, s’il vous plaît." }
          ]
        },
        {
          type: "quiz",
          prompt: "Écoute l’horaire et choisis la bonne heure.",
          audioText: "The meeting starts at half past nine.",
          options: ["9 h 30", "8 h 30", "9 h 15"],
          answer: 0,
          explanation: "« Half past nine » signifie littéralement « une demi-heure après neuf heures » (9 h 30)."
        },
        {
          type: "builder",
          prompt: "Demande l’heure poliment :",
          french: "Excusez-moi, quelle heure est-il ?",
          tokens: ["Excuse", "me,", "what", "time", "is", "it?"],
          distractors: ["how"],
          explanation: "« What time is it? » est la tournure la plus courante."
        }
      ]
    },
    {
      id: "past-basics",
      number: "08",
      kicker: "RACONTER · 7 MIN",
      title: "Parler au passé simplement",
      summary: "Utilise « -ed », « was / were » et les 3 verbes irréguliers les plus fréquents.",
      tags: ["Grammaire", "Phrases"],
      goal: "daily",
      steps: [
        {
          type: "intro",
          title: "Raconter hier sans se compliquer la vie",
          body: "Le prétérit anglais est identique à toutes les personnes (I, you, we, they…).",
          items: [
            { term: "Verbe + -ed", phonetic: "worked / visited / watched", meaning: "Passé régulier pour la plupart des verbes", example: "Yesterday I visited a museum.", exampleFr: "Hier j’ai visité un musée." },
            { term: "Was / Were", phonetic: "j’étais / nous étions", meaning: "Passé de « to be »", example: "The movie was really good.", exampleFr: "Le film était vraiment bien." },
            { term: "Went / Had / Did", phonetic: "suis allé / ai eu / ai fait", meaning: "Trois irréguliers incontournables", example: "We went to the park and had lunch.", exampleFr: "Nous sommes allés au parc et avons déjeuné." }
          ]
        },
        {
          type: "quiz",
          prompt: "Quelle phrase signifie « Je suis allé à Londres hier » ?",
          options: ["I went to London yesterday.", "I goed to London yesterday.", "I go to London yesterday."],
          answer: 0,
          explanation: "Le passé de « go » est irrégulier : « went »."
        },
        {
          type: "builder",
          prompt: "Raconte une sortie :",
          french: "Hier, le concert était génial.",
          tokens: ["Yesterday,", "the", "concert", "was", "great."],
          distractors: ["were"],
          explanation: "Avec un sujet singulier (« the concert »), on utilise « was »."
        }
      ]
    },
    {
      id: "questions",
      number: "09",
      kicker: "ÉCHANGER · 6 MIN",
      title: "Poser des questions utiles",
      summary: "Maîtrise les mots interrogatifs : Who, What, Where, When, Why et How.",
      tags: ["Conversation", "Pratique"],
      goal: "work",
      steps: [
        {
          type: "intro",
          title: "Les 6 mots qui ouvrent toutes les questions",
          body: "Place le mot interrogatif en tête, suivi de « do / does / is / are ».",
          items: [
            { term: "Where / When", phonetic: "où / quand", meaning: "Situer un lieu ou un moment", example: "When does the flight arrive?", exampleFr: "Quand arrive le vol ?" },
            { term: "Why / Because", phonetic: "pourquoi / parce que", meaning: "Demander et donner une raison", example: "Why do you like this city?", exampleFr: "Pourquoi aimes-tu cette ville ?" },
            { term: "How long / How much", phonetic: "combien de temps / combien", meaning: "Durée ou quantité", example: "How long does it take by train?", exampleFr: "Combien de temps cela prend-il en train ?" }
          ]
        },
        {
          type: "quiz",
          prompt: "Comment demander « Combien de temps cela prend-il ? »",
          audioText: "How long does it take?",
          options: ["How long does it take?", "Where long does it take?", "Who long does it take?"],
          answer: 0,
          explanation: "« How long » sert toujours à demander une durée."
        },
        {
          type: "builder",
          prompt: "Pose une question pratique :",
          french: "Quand commence la réunion ?",
          tokens: ["When", "does", "the", "meeting", "start?"],
          distractors: ["who"],
          explanation: "À la 3e personne du singulier (« the meeting »), l’auxiliaire devient « does »."
        }
      ]
    },
    {
      id: "restaurant-health",
      number: "10",
      kicker: "SITUATIONS RÉELLES · 7 MIN",
      title: "Au restaurant et chez le médecin",
      summary: "Commander un plat, signaler une allergie ou décrire un petit souci de santé.",
      tags: ["Voyage", "Santé"],
      goal: "travel",
      steps: [
        {
          type: "dialogue",
          title: "Table pour deux",
          context: "Écoute cet échange rapide au restaurant.",
          lines: [
            { speaker: "Server", text: "Good evening! Do you have a reservation?", translation: "Bonsoir ! Avez-vous une réservation ?" },
            { speaker: "Guest", text: "No, do you have a table for two?", translation: "Non, avez-vous une table pour deux ?" },
            { speaker: "Server", text: "Yes, follow me. Are you allergic to anything?", translation: "Oui, suivez-moi. Êtes-vous allergique à quelque chose ?" },
            { speaker: "Guest", text: "No, thank you. Could we see the menu, please?", translation: "Non, merci. Pourrions-nous voir la carte, s’il vous plaît ?" }
          ]
        },
        {
          type: "quiz",
          prompt: "Comment dire poliment « J’ai mal à la tête » chez le pharmacien ?",
          audioText: "I have a headache.",
          options: ["I have a headache.", "I have a reservation.", "I have a ticket."],
          answer: 0,
          explanation: "« Headache » (head + ache) signifie littéralement « mal de tête »."
        },
        {
          type: "builder",
          prompt: "Demande une table :",
          french: "Avez-vous une table pour deux ?",
          tokens: ["Do", "you", "have", "a", "table", "for", "two?"],
          distractors: ["is"],
          explanation: "« A table for two » est la formule standard au restaurant."
        }
      ]
    }
  ],

  it: [
    {
      id: "numbers-time",
      number: "07",
      kicker: "REPÈRES · 5 MIN",
      title: "Nombres, prix et heure",
      summary: "Demander l’heure (« Che ore sono? »), lire un horaire et comprendre un prix.",
      tags: ["Temps", "Audio"],
      goal: "daily",
      steps: [
        {
          type: "intro",
          title: "L’heure en italien",
          body: "En italien, l’heure est au pluriel (« Sono le… ») sauf pour une heure (« È l’una »).",
          items: [
            { term: "Che ore sono?", phonetic: "quelle heure est-il ?", meaning: "Tournure la plus fréquente", example: "Scusi, che ore sono?", exampleFr: "Excusez-moi, quelle heure est-il ?" },
            { term: "Sono le otto e mezza", phonetic: "il est huit heures et demie", meaning: "« e mezza » = et demie", example: "Il treno parte alle otto e mezza.", exampleFr: "Le train part à huit heures et demie." },
            { term: "Dodici euro e cinquanta", phonetic: "douze euros cinquante", meaning: "Comprendre un montant", example: "Il conto è dodici euro e cinquanta.", exampleFr: "L’addition est de douze euros cinquante." }
          ]
        },
        {
          type: "quiz",
          prompt: "Écoute l’horaire et choisis la bonne heure.",
          audioText: "Sono le nove e mezza.",
          options: ["9 h 30", "9 h 15", "8 h 30"],
          answer: 0,
          explanation: "« Le nove e mezza » = neuf heures et demie."
        },
        {
          type: "builder",
          prompt: "Demande l’heure :",
          french: "Excusez-moi, quelle heure est-il ?",
          tokens: ["Scusi,", "che", "ore", "sono?"],
          distractors: ["dove"],
          explanation: "« Che ore sono? » s’emploie partout en Italie."
        }
      ]
    },
    {
      id: "past-basics",
      number: "08",
      kicker: "RACONTER · 7 MIN",
      title: "Parler au passé composé",
      summary: "Utilise « ho » (avoir) et « sono » (être) pour raconter ta journée d’hier.",
      tags: ["Grammaire", "Phrases"],
      goal: "daily",
      steps: [
        {
          type: "intro",
          title: "Le « passato prossimo » ressemble au français",
          body: "Bonne nouvelle : comme en français, on combine l’auxiliaire « avere » ou « essere » + le participe passé.",
          items: [
            { term: "Ho mangiato / Ho visto", phonetic: "j’ai mangé / j’ai vu", meaning: "Actions courantes avec « avere »", example: "Ieri ho visto un bel film.", exampleFr: "Hier j’ai vu un beau film." },
            { term: "Sono andato / andata", phonetic: "je suis allé(e)", meaning: "Déplacements avec « essere »", example: "Siamo andati a Roma in treno.", exampleFr: "Nous sommes allés à Rome en train." },
            { term: "È stato bello", phonetic: "c’était bien", meaning: "Donner son impression au passé", example: "Il viaggio è stato molto bello.", exampleFr: "Le voyage a été très agréable." }
          ]
        },
        {
          type: "quiz",
          prompt: "Comment dire « Hier j’ai visité un musée » ?",
          options: ["Ieri ho visitato un museo.", "Ieri sono visitato un museo.", "Ieri visitare un museo."],
          answer: 0,
          explanation: "« Visitare » se conjugue avec l’auxiliaire « avere » : « ho visitato »."
        },
        {
          type: "builder",
          prompt: "Raconte un souvenir :",
          french: "Hier j’ai vu un beau film.",
          tokens: ["Ieri", "ho", "visto", "un", "bel", "film."],
          distractors: ["sono"],
          explanation: "« Visto » est le participe passé de « vedere » (voir)."
        }
      ]
    },
    {
      id: "questions",
      number: "09",
      kicker: "ÉCHANGER · 6 MIN",
      title: "Poser des questions utiles",
      summary: "Utilise Chi, Cosa, Dove, Quando, Perché et Quanto dans la conversation.",
      tags: ["Conversation", "Pratique"],
      goal: "work",
      steps: [
        {
          type: "intro",
          title: "Des mots interrogatifs transparents",
          body: "Il suffit de placer le mot interrogatif au début et de monter la voix à la fin.",
          items: [
            { term: "Dove / Quando", phonetic: "où / quand", meaning: "Lieu et moment", example: "Quando inizia la riunione?", exampleFr: "Quand commence la réunion ?" },
            { term: "Quanto tempo?", phonetic: "combien de temps ?", meaning: "Demander une durée", example: "Quanto tempo ci vuole a piedi?", exampleFr: "Combien de temps faut-il à pied ?" },
            { term: "Chi / Che cosa", phonetic: "qui / quoi", meaning: "Personne ou objet", example: "Che cosa preferisci?", exampleFr: "Que préfères-tu ?" }
          ]
        },
        {
          type: "quiz",
          prompt: "Que signifie « Quando inizia la riunione? » ?",
          audioText: "Quando inizia la riunione?",
          options: ["Quand commence la réunion ?", "Où est la réunion ?", "Qui organise la réunion ?"],
          answer: 0,
          explanation: "« Quando » = quand, « inizia » = commence."
        },
        {
          type: "builder",
          prompt: "Pose la question :",
          french: "Quand commence la réunion ?",
          tokens: ["Quando", "inizia", "la", "riunione?"],
          distractors: ["chi"],
          explanation: "L’italien place souvent le sujet après le verbe dans une question courte."
        }
      ]
    },
    {
      id: "restaurant-health",
      number: "10",
      kicker: "SITUATIONS RÉELLES · 7 MIN",
      title: "Au restaurant et chez le médecin",
      summary: "Réserver une table, demander la carte ou expliquer un mal de tête en pharmacie.",
      tags: ["Voyage", "Santé"],
      goal: "travel",
      steps: [
        {
          type: "dialogue",
          title: "À la trattoria",
          context: "Écoute ce petit dialogue pour réserver et commander.",
          lines: [
            { speaker: "Cameriere", text: "Buonasera! Avete prenotato?", translation: "Bonsoir ! Avez-vous réservé ?" },
            { speaker: "Cliente", text: "No, c’è un tavolo per due?", translation: "Non, y a-t-il une table pour deux ?" },
            { speaker: "Cameriere", text: "Certo, accomodatevi. Ecco il menù.", translation: "Bien sûr, installez-vous. Voici la carte." },
            { speaker: "Cliente", text: "Grazie mille! Vorremmo anche dell’acqua naturale.", translation: "Merci beaucoup ! Nous voudrions aussi de l’eau plate." }
          ]
        },
        {
          type: "quiz",
          prompt: "Comment dire « J’ai mal à la tête » à la pharmacie ?",
          audioText: "Ho mal di testa.",
          options: ["Ho mal di testa.", "Ho un tavolo per due.", "Ho il biglietto."],
          answer: 0,
          explanation: "« Ho mal di… » sert pour exprimer une douleur (testa = tête, gola = gorge)."
        },
        {
          type: "builder",
          prompt: "Demande une table :",
          french: "Y a-t-il une table pour deux ?",
          tokens: ["C’è", "un", "tavolo", "per", "due?"],
          distractors: ["sono"],
          explanation: "« C’è » signifie « il y a / y a-t-il » au singulier."
        }
      ]
    }
  ],

  es: [
    {
      id: "numbers-time",
      number: "07",
      kicker: "REPÈRES · 5 MIN",
      title: "Nombres, prix et heure",
      summary: "Demander l’heure (« ¿Qué hora es? »), lire un horaire et comprendre un prix.",
      tags: ["Temps", "Audio"],
      goal: "daily",
      steps: [
        {
          type: "intro",
          title: "Dire l’heure en espagnol",
          body: "On utilise « Son las… » pour toutes les heures sauf une heure (« Es la una »).",
          items: [
            { term: "¿Qué hora es?", phonetic: "quelle heure est-il ?", meaning: "Formule directe et courante", example: "Disculpe, ¿qué hora es?", exampleFr: "Excusez-moi, quelle heure est-il ?" },
            { term: "Son las ocho y media", phonetic: "il est huit heures et demie", meaning: "« y media » = et demie, « y cuarto » = et quart", example: "El tren sale a las ocho y media.", exampleFr: "Le train part à huit heures et demie." },
            { term: "Doce euros con cincuenta", phonetic: "douze euros cinquante", meaning: "Lire un prix couramment", example: "Son doce euros con cincuenta.", exampleFr: "Cela fait douze euros cinquante." }
          ]
        },
        {
          type: "quiz",
          prompt: "Écoute l’horaire et choisis la bonne heure.",
          audioText: "Son las nueve y media.",
          options: ["9 h 30", "9 h 15", "8 h 30"],
          answer: 0,
          explanation: "« Las nueve y media » correspond à 9 h 30."
        },
        {
          type: "builder",
          prompt: "Demande l’heure :",
          french: "Excusez-moi, quelle heure est-il ?",
          tokens: ["Disculpe,", "¿qué", "hora", "es?"],
          distractors: ["dónde"],
          explanation: "« ¿Qué hora es? » reste au singulier même si la réponse est au pluriel."
        }
      ]
    },
    {
      id: "past-basics",
      number: "08",
      kicker: "RACONTER · 7 MIN",
      title: "Parler au passé simplement",
      summary: "Utilise le passé composé (« he + participe ») pour raconter ta journée ou ta semaine.",
      tags: ["Grammaire", "Phrases"],
      goal: "daily",
      steps: [
        {
          type: "intro",
          title: "Le passé composé avec « haber »",
          body: "En Espagne, on utilise « he / has / hemos + participe » pour tout ce qui s’est passé aujourd’hui ou récemment.",
          items: [
            { term: "He visitado / He comido", phonetic: "j’ai visité / j’ai mangé", meaning: "Toujours l’auxiliaire « haber »", example: "Hoy he visitado un museo precioso.", exampleFr: "Aujourd’hui j’ai visité un superbe musée." },
            { term: "Hemos ido", phonetic: "nous sommes allés", meaning: "Même les verbes de mouvement prennent « haber »", example: "Esta mañana hemos ido al mercado.", exampleFr: "Ce matin nous sommes allés au marché." },
            { term: "Fue genial", phonetic: "c’était génial", meaning: "Passé simple très courant pour résumer une expérience", example: "El concierto de ayer fue genial.", exampleFr: "Le concert d’hier était génial." }
          ]
        },
        {
          type: "quiz",
          prompt: "Comment dit-on « Aujourd’hui j’ai mangé des tapas » ?",
          options: ["Hoy he comido tapas.", "Hoy soy comido tapas.", "Hoy comer tapas."],
          answer: 0,
          explanation: "En espagnol, le passé composé se forme toujours avec « haber » (« he comido »)."
        },
        {
          type: "builder",
          prompt: "Raconte une visite :",
          french: "Aujourd’hui j’ai visité un musée.",
          tokens: ["Hoy", "he", "visitado", "un", "museo."],
          distractors: ["soy"],
          explanation: "« He visitado » signifie « j’ai visité »."
        }
      ]
    },
    {
      id: "questions",
      number: "09",
      kicker: "ÉCHANGER · 6 MIN",
      title: "Poser des questions utiles",
      summary: "Retiens Quién, Qué, Dónde, Cuándo, Por qué et Cuánto (avec leur accent écrit).",
      tags: ["Conversation", "Pratique"],
      goal: "work",
      steps: [
        {
          type: "intro",
          title: "Les mots interrogatifs portent toujours un accent",
          body: "L’accent distingue le mot interrogatif (« ¿Cuándo? ») de la conjonction (« cuando »).",
          items: [
            { term: "¿Dónde? / ¿Cuándo?", phonetic: "où ? / quand ?", meaning: "Lieu et moment", example: "¿Cuándo empieza la reunión?", exampleFr: "Quand commence la réunion ?" },
            { term: "¿Cuánto tiempo?", phonetic: "combien de temps ?", meaning: "Demander une durée", example: "¿Cuánto tiempo se tarda en metro?", exampleFr: "Combien de temps faut-il en métro ?" },
            { term: "¿Por qué? / Porque", phonetic: "pourquoi ? / parce que", meaning: "Deux mots pour la question, un seul pour la réponse", example: "¿Por qué estudias español?", exampleFr: "Pourquoi étudies-tu l’espagnol ?" }
          ]
        },
        {
          type: "quiz",
          prompt: "Que signifie « ¿Cuándo empieza la reunión? » ?",
          audioText: "¿Cuándo empieza la reunión?",
          options: ["Quand commence la réunion ?", "Où se passe la réunion ?", "Combien dure la réunion ?"],
          answer: 0,
          explanation: "« ¿Cuándo? » = quand, « empieza » = commence."
        },
        {
          type: "builder",
          prompt: "Pose la question :",
          french: "Quand commence la réunion ?",
          tokens: ["¿Cuándo", "empieza", "la", "reunión?"],
          distractors: ["dónde"],
          explanation: "N’oublie pas le point d’interrogation ouvrant « ¿ »."
        }
      ]
    },
    {
      id: "restaurant-health",
      number: "10",
      kicker: "SITUATIONS RÉELLES · 7 MIN",
      title: "Au restaurant et chez le médecin",
      summary: "Demander une table, consulter la carte ou expliquer un mal de tête en pharmacie.",
      tags: ["Voyage", "Santé"],
      goal: "travel",
      steps: [
        {
          type: "dialogue",
          title: "Dîner à Valence",
          context: "Écoute cet échange pour demander une table.",
          lines: [
            { speaker: "Camarero", text: "¡Buenas noches! ¿Tienen reserva?", translation: "Bonsoir ! Avez-vous une réservation ?" },
            { speaker: "Cliente", text: "No, ¿hay una mesa para dos?", translation: "Non, y a-t-il une table pour deux ?" },
            { speaker: "Camarero", text: "Sí, pasen por aquí. Aquí tienen la carta.", translation: "Oui, passez par ici. Voici la carte." },
            { speaker: "Cliente", text: "Muchas gracias. ¿Nos trae agua sin gas, por favor?", translation: "Merci beaucoup. Pouvez-vous nous apporter de l’eau plate, s’il vous plaît ?" }
          ]
        },
        {
          type: "quiz",
          prompt: "Comment dire « J’ai mal à la tête » en pharmacie ?",
          audioText: "Me duele la cabeza.",
          options: ["Me duele la cabeza.", "Tengo una reserva.", "La cuenta, por favor."],
          answer: 0,
          explanation: "On utilise « Me duele… » (singulier) ou « Me duelen… » (pluriel) pour indiquer une douleur."
        },
        {
          type: "builder",
          prompt: "Demande une table :",
          french: "Y a-t-il une table pour deux ?",
          tokens: ["¿Hay", "una", "mesa", "para", "dos?"],
          distractors: ["está"],
          explanation: "« ¿Hay…? » signifie « Y a-t-il…? »."
        }
      ]
    }
  ]
};

for (const lang of ["en", "it", "es"]) {
  window.LinguaData.lessons[lang] = (window.LinguaData.lessons[lang] || []).concat(extraLessons[lang]);
}
