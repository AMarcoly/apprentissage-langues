window.LinguaData = window.LinguaData || { themes: [], decks: {}, lessons: {} };

window.LinguaData.scenarios = [
  {
    id: "greetings-meet",
    title: "Salutations & première rencontre",
    icon: "👋",
    themeId: "salutations",
    themeHint: "Salutations & échanges",
    role: "Un(e) nouvel(le) habitant(e) sympathique rencontré(e) à un événement local",
    objective: "Se saluer, se présenter, dire d’où l’on vient et poser 2 questions simples.",
    opening: {
      en: { text: "Hello! Nice to meet you. My name is Sam. Where are you from?", translationFr: "Bonjour ! Ravi de te rencontrer. Je m’appelle Sam. D’où viens-tu ?" },
      it: { text: "Ciao! Piacere di conoscerti. Mi chiamo Giulia. Di dove sei?", translationFr: "Salut ! Ravie de te rencontrer. Je m’appelle Giulia. D’où viens-tu ?" },
      es: { text: "¡Hola! Mucho gusto. Me llamo Diego. ¿De dónde eres?", translationFr: "Bonjour ! Enchanté. Je m’appelle Diego. D’où viens-tu ?" }
    },
    starters: {
      en: [
        { text: "Hi Sam! My name is Alex, I’m from France.", translationFr: "Salut Sam ! Je m’appelle Alex, je viens de France." },
        { text: "Nice to meet you! I live in Lyon and I’m learning English.", translationFr: "Ravi de te rencontrer ! J’habite à Lyon et j’apprends l’anglais." }
      ],
      it: [
        { text: "Ciao Giulia! Mi chiamo Alex e sono francese.", translationFr: "Salut Giulia ! Je m’appelle Alex et je suis français." },
        { text: "Piacere! Abito in Francia e studio italiano.", translationFr: "Enchanté ! J’habite en France et j’étudie l’italien." }
      ],
      es: [
        { text: "¡Hola Diego! Me llamo Alex y soy de Francia.", translationFr: "Salut Diego ! Je m’appelle Alex et je suis de France." },
        { text: "Mucho gusto. Vivo en Francia y estoy aprendiendo español.", translationFr: "Enchanté. J’habite en France et j’apprends l’espagnol." }
      ]
    },
    demoReplies: {
      en: [
        { reply: "That’s wonderful! How long have you been learning English?", translationFr: "C’est super ! Depuis combien de temps apprends-tu l’anglais ?" },
        { reply: "You’re doing great already! What do you like to do in your free time?", translationFr: "Tu te débrouilles déjà très bien ! Qu’aimes-tu faire pendant ton temps libre ?" },
        { reply: "That sounds lovely. It was really nice talking with you!", translationFr: "Ça a l’air chouette. C’était vraiment agréable de discuter avec toi !" }
      ],
      it: [
        { reply: "Che bello! Da quanto tempo studi italiano?", translationFr: "Super ! Depuis combien de temps étudies-tu l’italien ?" },
        { reply: "Bravissimo! Cosa ti piace fare nel tempo libero?", translationFr: "Bravo ! Qu’aimes-tu faire pendant ton temps libre ?" },
        { reply: "Mi fa molto piacere conoscerti. A presto!", translationFr: "Je suis très contente de te connaître. À bientôt !" }
      ],
      es: [
        { reply: "¡Qué bien! ¿Desde cuándo estudias español?", translationFr: "Super ! Depuis quand étudies-tu l’espagnol ?" },
        { reply: "¡Lo haces muy bien! ¿Qué te gusta hacer en tu tiempo libre?", translationFr: "Tu te débrouilles très bien ! Qu’aimes-tu faire pendant ton temps libre ?" },
        { reply: "Ha sido un placer hablar contigo. ¡Hasta pronto!", translationFr: "C’était un plaisir de parler avec toi. À bientôt !" }
      ]
    },
    keyVocab: {
      en: [
        { prompt: "Enchanté de vous rencontrer", answer: "Nice to meet you", example: "Hello, nice to meet you!", exampleFr: "Bonjour, ravi de vous rencontrer !" },
        { prompt: "Depuis combien de temps ?", answer: "How long?", example: "How long have you lived here?", exampleFr: "Depuis combien de temps habites-tu ici ?" }
      ],
      it: [
        { prompt: "Ravi de te connaître", answer: "Piacere di conoscerti", example: "Ciao, piacere di conoscerti!", exampleFr: "Salut, ravi de te connaître !" },
        { prompt: "Temps libre", answer: "Tempo libero", example: "Nel tempo libero leggo molto.", exampleFr: "Pendant mon temps libre je lis beaucoup." }
      ],
      es: [
        { prompt: "Enchanté", answer: "Mucho gusto", example: "Hola, mucho gusto en conocerte.", exampleFr: "Bonjour, ravi de te connaître." },
        { prompt: "Temps libre", answer: "Tiempo libre", example: "En mi tiempo libre escucho música.", exampleFr: "Pendant mon temps libre j’écoute de la musique." }
      ]
    }
  },
  {
    id: "cafe-restaurant",
    title: "Au café & au restaurant",
    icon: "☕",
    themeId: "alimentation",
    themeHint: "Nourriture & boissons",
    role: "Serveur/serveuse chaleureux(se) dans un café-restaurant",
    objective: "Commander une boisson et un plat, préciser une préférence et demander l’addition.",
    opening: {
      en: { text: "Good morning! Welcome to our café. What would you like to drink today?", translationFr: "Bonjour ! Bienvenue dans notre café. Que souhaitez-vous boire aujourd’hui ?" },
      it: { text: "Buongiorno! Benvenuto al nostro bar. Cosa desidera da bere?", translationFr: "Bonjour ! Bienvenue dans notre bar. Que désirez-vous boire ?" },
      es: { text: "¡Buenos días! Bienvenido a nuestra cafetería. ¿Qué le gustaría tomar hoy?", translationFr: "Bonjour ! Bienvenue dans notre café. Que souhaiteriez-vous prendre aujourd’hui ?" }
    },
    starters: {
      en: [
        { text: "I would like a coffee and a glass of water, please.", translationFr: "Je voudrais un café et un verre d’eau, s’il vous plaît." },
        { text: "Could I see the menu, please?", translationFr: "Pourrais-je voir la carte, s’il vous plaît ?" }
      ],
      it: [
        { text: "Vorrei un cappuccino e un bicchiere d’acqua, per favore.", translationFr: "Je voudrais un cappuccino et un verre d’eau, s’il vous plaît." },
        { text: "Posso vedere il menù, per favore?", translationFr: "Puis-je voir le menu, s’il vous plaît ?" }
      ],
      es: [
        { text: "Quiero un café con leche y un vaso de agua, por favor.", translationFr: "Je voudrais un café au lait et un verre d’eau, s’il vous plaît." },
        { text: "¿Me puede traer la carta, por favor?", translationFr: "Pouvez-vous m’apporter la carte, s’il vous plaît ?" }
      ]
    },
    demoReplies: {
      en: [
        { reply: "Of course! Would you like something to eat with that?", translationFr: "Bien sûr ! Souhaitez-vous quelque chose à manger avec cela ?" },
        { reply: "Great choice, I’ll bring it right away. Anything else?", translationFr: "Excellent choix, je vous apporte ça tout de suite. Autre chose ?" },
        { reply: "Here is your bill. Thank you very much and have a lovely day!", translationFr: "Voici votre addition. Merci beaucoup et bonne journée !" }
      ],
      it: [
        { reply: "Subito! Vuole anche qualcosa da mangiare?", translationFr: "Tout de suite ! Voulez-vous aussi quelque chose à manger ?" },
        { reply: "Ottima scelta! Glielo porto subito. Desidera altro?", translationFr: "Excellent choix ! Je vous l’apporte tout de suite. Désirez-vous autre chose ?" },
        { reply: "Ecco il conto. Grazie mille e buona giornata!", translationFr: "Voici l’addition. Merci beaucoup et bonne journée !" }
      ],
      es: [
        { reply: "¡Por supuesto! ¿Le gustaría algo para comer?", translationFr: "Bien sûr ! Souhaiteriez-vous quelque chose à manger ?" },
        { reply: "Muy buena elección, enseguida se lo traigo. ¿Algo más?", translationFr: "Très bon choix, je vous l’apporte tout de suite. Autre chose ?" },
        { reply: "Aquí tiene la cuenta. ¡Muchas gracias y buen día!", translationFr: "Voici l’addition. Merci beaucoup et bonne journée !" }
      ]
    },
    keyVocab: {
      en: [{ prompt: "L’addition, s’il vous plaît", answer: "The bill, please", example: "Could we have the bill, please?", exampleFr: "Pourrions-nous avoir l’addition, s’il vous plaît ?" }],
      it: [{ prompt: "L’addition, s’il vous plaît", answer: "Il conto, per favore", example: "Scusi, il conto per favore.", exampleFr: "Excusez-moi, l’addition s’il vous plaît." }],
      es: [{ prompt: "L’addition, s’il vous plaît", answer: "La cuenta, por favor", example: "Perdone, la cuenta por favor.", exampleFr: "Pardon, l’addition s’il vous plaît." }]
    }
  },
  {
    id: "travel-directions",
    title: "Voyages, gare & directions",
    icon: "✈",
    themeId: "voyage",
    themeHint: "Ville & voyages",
    role: "Agent d’accueil à la gare ou passant serviable",
    objective: "Demander un billet, un horaire ou son chemin vers un lieu précis.",
    opening: {
      en: { text: "Hello! Can I help you find a train or a place in the city?", translationFr: "Bonjour ! Puis-je vous aider à trouver un train ou un lieu dans la ville ?" },
      it: { text: "Buongiorno! Posso aiutarla a trovare un treno o una strada?", translationFr: "Bonjour ! Puis-je vous aider à trouver un train ou une rue ?" },
      es: { text: "¡Hola! ¿Puedo ayudarle a encontrar un tren o algún lugar de la ciudad?", translationFr: "Bonjour ! Puis-je vous aider à trouver un train ou un lieu dans la ville ?" }
    },
    starters: {
      en: [
        { text: "Excuse me, where is the platform for the next train?", translationFr: "Excusez-moi, où est le quai du prochain train ?" },
        { text: "I would like a return ticket, please.", translationFr: "Je voudrais un billet aller-retour, s’il vous plaît." }
      ],
      it: [
        { text: "Mi scusi, da quale binario parte il prossimo treno?", translationFr: "Excusez-moi, de quel quai part le prochain train ?" },
        { text: "Vorrei un biglietto andata e ritorno, per favore.", translationFr: "Je voudrais un billet aller-retour, s’il vous plaît." }
      ],
      es: [
        { text: "Disculpe, ¿de qué andén sale el próximo tren?", translationFr: "Excusez-moi, de quel quai part le prochain train ?" },
        { text: "Quiero un billete de ida y vuelta, por favor.", translationFr: "Je voudrais un billet aller-retour, s’il vous plaît." }
      ]
    },
    demoReplies: {
      en: [
        { reply: "Go straight ahead and turn left near the bookshop. Do you need a ticket?", translationFr: "Allez tout droit et tournez à gauche près de la librairie. Avez-vous besoin d’un billet ?" },
        { reply: "The next departure is in twenty minutes from platform 4. Have a safe trip!", translationFr: "Le prochain départ est dans vingt minutes au quai 4. Bon voyage !" }
      ],
      it: [
        { reply: "Vada sempre dritto e poi giri a sinistra. Ha già il biglietto?", translationFr: "Allez tout droit puis tournez à gauche. Avez-vous déjà votre billet ?" },
        { reply: "Il treno parte tra venti minuti dal binario 4. Buon viaggio!", translationFr: "Le train part dans vingt minutes du quai 4. Bon voyage !" }
      ],
      es: [
        { reply: "Siga todo recto y gire a la izquierda. ¿Necesita comprar un billete?", translationFr: "Allez tout droit et tournez à gauche. Avez-vous besoin d’acheter un billet ?" },
        { reply: "El próximo tren sale en veinte minutos del andén 4. ¡Buen viaje!", translationFr: "Le prochain train part dans vingt minutes du quai 4. Bon voyage !" }
      ]
    },
    keyVocab: {
      en: [{ prompt: "Aller-retour", answer: "Return ticket", example: "One return ticket to Oxford, please.", exampleFr: "Un aller-retour pour Oxford, s’il vous plaît." }],
      it: [{ prompt: "Aller-retour", answer: "Andata e ritorno", example: "Un biglietto andata e ritorno per Milano.", exampleFr: "Un billet aller-retour pour Milan." }],
      es: [{ prompt: "Aller-retour", answer: "Ida y vuelta", example: "Un billete de ida y vuelta a Madrid.", exampleFr: "Un billet aller-retour pour Madrid." }]
    }
  },
  {
    id: "daily-routine",
    title: "Raconter sa journée",
    icon: "☀",
    themeId: "maison",
    themeHint: "Maison & quotidien",
    role: "Un(e) ami(e) curieux(se) qui te demande comment se passe ta journée",
    objective: "Décrire ses horaires, ses activités habituelles et ses projets du soir.",
    opening: {
      en: { text: "Hey! How is your day going so far? What time did you wake up?", translationFr: "Salut ! Comment se passe ta journée jusqu’ici ? À quelle heure t’es-tu réveillé ?" },
      it: { text: "Ciao! Come sta andando la tua giornata? A che ora ti sei svegliato?", translationFr: "Salut ! Comment se passe ta journée ? À quelle heure t’es-tu réveillé ?" },
      es: { text: "¡Hola! ¿Cómo va tu día? ¿A qué hora te despertaste hoy?", translationFr: "Salut ! Comment se passe ta journée ? À quelle heure t’es-tu réveillé aujourd’hui ?" }
    },
    starters: {
      en: [{ text: "Usually I wake up at seven and have breakfast.", translationFr: "D’habitude je me réveille à sept heures et je prends mon petit-déjeuner." }],
      it: [{ text: "Di solito mi sveglio alle sette e faccio colazione.", translationFr: "D’habitude je me réveille à sept heures et je prends mon petit-déjeuner." }],
      es: [{ text: "Normalmente me despierto a las siete y desayuno.", translationFr: "D’habitude je me réveille à sept heures et je prends mon petit-déjeuner." }]
    },
    demoReplies: {
      en: [{ reply: "Nice routine! What are you planning to do this evening?", translationFr: "Belle routine ! Que prévois-tu de faire ce soir ?" }],
      it: [{ reply: "Che bella abitudine! Cosa fai stasera?", translationFr: "Quelle belle habitude ! Que fais-tu ce soir ?" }],
      es: [{ reply: "¡Qué buena rutina! ¿Qué vas a hacer esta noche?", translationFr: "Quelle bonne routine ! Que vas-tu faire ce soir ?" }]
    },
    keyVocab: {
      en: [{ prompt: "D’habitude", answer: "Usually", example: "Usually I read before sleeping.", exampleFr: "D’habitude je lis avant de dormir." }],
      it: [{ prompt: "D’habitude", answer: "Di solito", example: "Di solito cucino a casa.", exampleFr: "D’habitude je cuisine à la maison." }],
      es: [{ prompt: "D’habitude", answer: "Normalmente", example: "Normalmente salgo a caminar.", exampleFr: "D’habitude je sors marcher." }]
    }
  },
  {
    id: "work-interview",
    title: "Travail & entretien simple",
    icon: "💼",
    themeId: "travail",
    themeHint: "Travail & communication",
    role: "Collègue ou recruteur bienveillant lors d’un premier échange professionnel",
    objective: "Parler de son métier, de ses projets et de ce que l’on aime dans son travail.",
    opening: {
      en: { text: "Hello! Thanks for joining today. Could you tell me a bit about your work or studies?", translationFr: "Bonjour ! Merci d’être là aujourd’hui. Peux-tu me parler un peu de ton travail ou de tes études ?" },
      it: { text: "Buongiorno! Grazie per essere qui. Può raccontarmi del suo lavoro o dei suoi studi?", translationFr: "Bonjour ! Merci d’être là. Pouvez-vous me parler de votre travail ou de vos études ?" },
      es: { text: "¡Buenos días! Gracias por venir. ¿Puedes contarme un poco sobre tu trabajo o tus estudios?", translationFr: "Bonjour ! Merci d’être venu. Peux-tu me parler un peu de ton travail ou de tes études ?" }
    },
    starters: {
      en: [{ text: "I work on digital projects and I enjoy collaborating with a team.", translationFr: "Je travaille sur des projets numériques et j’aime collaborer en équipe." }],
      it: [{ text: "Lavoro su progetti digitali e mi piace lavorare in squadra.", translationFr: "Je travaille sur des projets numériques et j’aime travailler en équipe." }],
      es: [{ text: "Trabajo en proyectos digitales y me gusta trabajar en equipo.", translationFr: "Je travaille sur des projets numériques et j’aime travailler en équipe." }]
    },
    demoReplies: {
      en: [{ reply: "That sounds very interesting! What skills would you like to develop this year?", translationFr: "Cela a l’air très intéressant ! Quelles compétences aimerais-tu développer cette année ?" }],
      it: [{ reply: "Molto interessante! Quali competenze vorrebbe sviluppare quest’anno?", translationFr: "Très intéressant ! Quelles compétences souhaiteriez-vous développer cette année ?" }],
      es: [{ reply: "¡Muy interesante! ¿Qué habilidades te gustaría desarrollar este año?", translationFr: "Très intéressant ! Quelles compétences aimerais-tu développer cette année ?" }]
    },
    keyVocab: {
      en: [{ prompt: "Travailler en équipe", answer: "Work in a team", example: "I enjoy working in a team.", exampleFr: "J’aime travailler en équipe." }],
      it: [{ prompt: "Travailler en équipe", answer: "Lavorare in squadra", example: "Amo lavorare in squadra.", exampleFr: "J’aime travailler en équipe." }],
      es: [{ prompt: "Travailler en équipe", answer: "Trabajar en equipo", example: "Me gusta trabajar en equipo.", exampleFr: "J’aime travailler en équipe." }]
    }
  },
  {
    id: "doctor-pharmacy",
    title: "Chez le médecin & pharmacie",
    icon: "🩺",
    themeId: "nature",
    themeHint: "Corps, santé & nature",
    role: "Pharmacien(ne) attentionné(e)",
    objective: "Expliquer un symptôme simple, depuis quand et comprendre une recommandation.",
    opening: {
      en: { text: "Hello, how can I help you today? Are you feeling unwell?", translationFr: "Bonjour, comment puis-je vous aider aujourd’hui ? Ne vous sentez-vous pas bien ?" },
      it: { text: "Buongiorno, come posso aiutarla? Non si sente bene?", translationFr: "Bonjour, comment puis-je vous aider ? Vous ne vous sentez pas bien ?" },
      es: { text: "Buenos días, ¿en qué puedo ayudarle? ¿No se encuentra bien?", translationFr: "Bonjour, comment puis-je vous aider ? Vous ne vous sentez pas bien ?" }
    },
    starters: {
      en: [{ text: "Hello, I have a headache since this morning.", translationFr: "Bonjour, j’ai mal à la tête depuis ce matin." }],
      it: [{ text: "Buongiorno, ho mal di testa da questa mattina.", translationFr: "Bonjour, j’ai mal à la tête depuis ce matin." }],
      es: [{ text: "Buenos días, me duele la cabeza desde esta mañana.", translationFr: "Bonjour, j’ai mal à la tête depuis ce matin." }]
    },
    demoReplies: {
      en: [{ reply: "I’m sorry to hear that. Do you also have a fever or a sore throat?", translationFr: "Je suis désolé d’entendre cela. Avez-vous aussi de la fièvre ou mal à la gorge ?" }],
      it: [{ reply: "Mi dispiace. Ha anche la febbre o mal di gola?", translationFr: "Je suis désolé. Avez-vous aussi de la fièvre ou mal à la gorge ?" }],
      es: [{ reply: "Lo siento mucho. ¿Tiene también fiebre o dolor de garganta?", translationFr: "Je suis vraiment désolé. Avez-vous aussi de la fièvre ou mal à la gorge ?" }]
    },
    keyVocab: {
      en: [{ prompt: "Mal à la tête", answer: "Headache", example: "I have a slight headache.", exampleFr: "J’ai un léger mal de tête." }],
      it: [{ prompt: "Mal à la tête", answer: "Mal di testa", example: "Ho un po’ di mal di testa.", exampleFr: "J’ai un peu mal à la tête." }],
      es: [{ prompt: "Mal à la tête", answer: "Dolor de cabeza", example: "Tengo dolor de cabeza.", exampleFr: "J’ai mal à la tête." }]
    }
  },
  {
    id: "shopping",
    title: "Courses & achats",
    icon: "🛍",
    themeId: "alimentation",
    themeHint: "Nourriture & boissons",
    role: "Commerçant(e) dans une boutique ou au marché",
    objective: "Demander un article, sa taille ou son prix et choisir un moyen de paiement.",
    opening: {
      en: { text: "Welcome! Are you looking for anything specific today?", translationFr: "Bienvenue ! Cherchez-vous quelque chose en particulier aujourd’hui ?" },
      it: { text: "Benvenuto! Cerca qualcosa in particolare oggi?", translationFr: "Bienvenue ! Cherchez-vous quelque chose en particulier aujourd’hui ?" },
      es: { text: "¡Bienvenido! ¿Busca algo en especial hoy?", translationFr: "Bienvenue ! Cherchez-vous quelque chose en particulier aujourd’hui ?" }
    },
    starters: {
      en: [{ text: "Hello, how much is this jacket? Can I try it on?", translationFr: "Bonjour, combien coûte cette veste ? Puis-je l’essayer ?" }],
      it: [{ text: "Buongiorno, quanto costa questa giacca? Posso provarla?", translationFr: "Bonjour, combien coûte cette veste ? Puis-je l’essayer ?" }],
      es: [{ text: "Hola, ¿cuánto cuesta esta chaqueta? ¿Puedo probármela?", translationFr: "Bonjour, combien coûte cette veste ? Puis-je l’essayer ?" }]
    },
    demoReplies: {
      en: [{ reply: "It’s 45 pounds, and the fitting room is on the right. Would you like to pay by card?", translationFr: "Elle coûte 45 livres, et la cabine d’essayage est à droite. Souhaitez-vous payer par carte ?" }],
      it: [{ reply: "Costa 45 euro e il camerino è a destra. Preferisce pagare con la carta?", translationFr: "Elle coûte 45 euros et la cabine est à droite. Préférez-vous payer par carte ?" }],
      es: [{ reply: "Cuesta 45 euros y el probador está a la derecha. ¿Prefiere pagar con tarjeta?", translationFr: "Elle coûte 45 euros et la cabine est à droite. Préférez-vous payer par carte ?" }]
    },
    keyVocab: {
      en: [{ prompt: "Payer par carte", answer: "Pay by card", example: "Can I pay by card?", exampleFr: "Puis-je payer par carte ?" }],
      it: [{ prompt: "Payer par carte", answer: "Pagare con la carta", example: "Posso pagare con la carta?", exampleFr: "Puis-je payer par carte ?" }],
      es: [{ prompt: "Payer par carte", answer: "Pagar con tarjeta", example: "¿Puedo pagar con tarjeta?", exampleFr: "Puis-je payer par carte ?" }]
    }
  },
  {
    id: "hobbies-cinema",
    title: "Loisirs, sorties & cinéma",
    icon: "🎬",
    themeId: "verbes",
    themeHint: "Verbes essentiels",
    role: "Un(e) ami(e) qui propose une sortie ce week-end",
    objective: "Parler de ses goûts (films, musique, sport) et convenir d’un rendez-vous.",
    opening: {
      en: { text: "Hey! Do you have plans for the weekend? Would you like to go to the cinema?", translationFr: "Salut ! As-tu des plans pour le week-end ? Voudrais-tu aller au cinéma ?" },
      it: { text: "Ciao! Hai programmi per il fine settimana? Ti va di andare al cinema?", translationFr: "Salut ! As-tu des plans pour le week-end ? Ça te dit d’aller au cinéma ?" },
      es: { text: "¡Hola! ¿Tienes planes para el fin de semana? ¿Te apetece ir al cine?", translationFr: "Salut ! As-tu des plans pour le week-end ? Ça te dit d’aller au cinéma ?" }
    },
    starters: {
      en: [{ text: "Yes, I’d love to! What kind of movie do you want to watch?", translationFr: "Oui, avec plaisir ! Quel genre de film veux-tu voir ?" }],
      it: [{ text: "Sì, volentieri! Che tipo di film vuoi vedere?", translationFr: "Oui, volontiers ! Quel genre de film veux-tu voir ?" }],
      es: [{ text: "¡Sí, me encantaría! ¿Qué tipo de película quieres ver?", translationFr: "Oui, j’adorerais ! Quel genre de film veux-tu voir ?" }]
    },
    demoReplies: {
      en: [{ reply: "Let’s watch a comedy at 7 pm! Shall we meet in front of the cinema?", translationFr: "Regardons une comédie à 19 h ! On se retrouve devant le cinéma ?" }],
      it: [{ reply: "Guardiamo una commedia alle sette! Ci vediamo davanti al cinema?", translationFr: "Regardons une comédie à 19 h ! On se voit devant le cinéma ?" }],
      es: [{ reply: "¡Veamos una comedia a las siete! ¿Quedamos delante del cine?", translationFr: "Regardons une comédie à 19 h ! On se retrouve devant le cinéma ?" }]
    },
    keyVocab: {
      en: [{ prompt: "Avec plaisir", answer: "I’d love to", example: "Yes, I’d love to join you!", exampleFr: "Oui, je vous rejoins avec plaisir !" }],
      it: [{ prompt: "Avec plaisir", answer: "Volentieri", example: "Vengo molto volentieri!", exampleFr: "Je viens très volontiers !" }],
      es: [{ prompt: "Avec plaisir", answer: "Con mucho gusto", example: "Sí, con mucho gusto.", exampleFr: "Oui, avec grand plaisir." }]
    }
  },
  {
    id: "past-holidays",
    title: "Parler de ses vacances passées",
    icon: "🏖",
    themeId: "temps",
    themeHint: "Temps, dates & nombres",
    role: "Un(e) ami(e) qui veut tout savoir de ton dernier voyage",
    objective: "Utiliser le passé simple / composé pour raconter où tu es allé et ce que tu as préféré.",
    opening: {
      en: { text: "Welcome back! Where did you go on your last holiday? Did you enjoy it?", translationFr: "Bon retour ! Où es-tu allé pour tes dernières vacances ? Est-ce que ça t’a plu ?" },
      it: { text: "Bentornato! Dove sei andato per le tue ultime vacanze? Ti sei divertito?", translationFr: "Bon retour ! Où es-tu allé pour tes dernières vacances ? T’es-tu bien amusé ?" },
      es: { text: "¡Bienvenido de vuelta! ¿Dónde fuiste en tus últimas vacaciones? ¿Te gustó?", translationFr: "Bon retour ! Où es-tu allé pour tes dernières vacances ? Est-ce que ça t’a plu ?" }
    },
    starters: {
      en: [{ text: "I went to the seaside for a week and the weather was sunny.", translationFr: "Je suis allé au bord de la mer une semaine et il a fait beau." }],
      it: [{ text: "Sono andato al mare per una settimana e il tempo è stato bellissimo.", translationFr: "Je suis allé à la mer pendant une semaine et le temps a été magnifique." }],
      es: [{ text: "Fui a la playa durante una semana y hizo muy buen tiempo.", translationFr: "Je suis allé à la plage pendant une semaine et il a fait très beau." }]
    },
    demoReplies: {
      en: [{ reply: "That sounds relaxing! What was your favourite moment of the trip?", translationFr: "Ça a l’air reposant ! Quel a été ton moment préféré du voyage ?" }],
      it: [{ reply: "Che meraviglia! Qual è stato il tuo momento preferito del viaggio?", translationFr: "Quelle merveille ! Quel a été ton moment préféré du voyage ?" }],
      es: [{ reply: "¡Qué maravilla! ¿Cuál fue tu momento favorito del viaje?", translationFr: "Quelle merveille ! Quel a été ton moment préféré du voyage ?" }]
    },
    keyVocab: {
      en: [{ prompt: "La semaine dernière", answer: "Last week", example: "We travelled by train last week.", exampleFr: "Nous avons voyagé en train la semaine dernière." }],
      it: [{ prompt: "La semaine dernière", answer: "La settimana scorsa", example: "La settimana scorsa ero in Italia.", exampleFr: "La semaine dernière j’étais en Italie." }],
      es: [{ prompt: "La semaine dernière", answer: "La semana pasada", example: "La semana pasada visité un museo.", exampleFr: "La semana pasada j’ai visité un musée." }]
    }
  },
  {
    id: "opinions-debate",
    title: "Donner son opinion simplement",
    icon: "💬",
    themeId: "adjectifs",
    themeHint: "Adjectifs & mots de liaison",
    role: "Partenaire de conversation curieux sur la vie moderne (télétravail, voyages, lectures)",
    objective: "Exprimer son avis (« je pense que », « parce que ») et nuancer avec des connecteurs.",
    opening: {
      en: { text: "Do you think working from home is better than working in an office? Why?", translationFr: "Penses-tu que le télétravail est mieux que le travail au bureau ? Pourquoi ?" },
      it: { text: "Secondo te lavorare da casa è meglio che lavorare in ufficio? Perché?", translationFr: "Selon toi, travailler de la maison est-il mieux que travailler au bureau ? Pourquoi ?" },
      es: { text: "¿Crees que trabajar desde casa es mejor que trabajar en una oficina? ¿Por qué?", translationFr: "Penses-tu que travailler de la maison est mieux que travailler au bureau ? Pourquoi ?" }
    },
    starters: {
      en: [{ text: "I think working from home is great because it saves time, but I also like seeing colleagues.", translationFr: "Je pense que le télétravail est super parce qu’il fait gagner du temps, mais j’aime aussi voir mes collègues." }],
      it: [{ text: "Secondo me lavorare da casa è comodo perché fa risparmiare tempo, ma mi piace anche vedere i colleghi.", translationFr: "Selon moi, le télétravail est pratique parce qu’il fait gagner du temps, mais j’aime aussi voir mes collègues." }],
      es: [{ text: "Creo que trabajar desde casa es bueno porque ahorra tiempo, pero también me gusta ver a los compañeros.", translationFr: "Je pense que le télétravail est bien parce qu’il fait gagner du temps, mais j’aime aussi voir mes collègues." }]
    },
    demoReplies: {
      en: [{ reply: "That’s a very balanced point of view! Would you prefer a hybrid schedule then?", translationFr: "C’est un point de vue très équilibré ! Préférerais-tu un rythme hybride alors ?" }],
      it: [{ reply: "È un punto di vista molto equilibrato! Quindi preferiresti un lavoro ibrido?", translationFr: "C’est un point de vue très équilibré ! Tu préférerais donc un travail hybride ?" }],
      es: [{ reply: "¡Es un punto de vista muy equilibrado! ¿Entonces preferirías un horario híbrido?", translationFr: "C’est un point de vue très équilibré ! Alors tu préférerais un emploi du temps hybride ?" }]
    },
    keyVocab: {
      en: [{ prompt: "À mon avis", answer: "In my opinion", example: "In my opinion, balance is essential.", exampleFr: "À mon avis, l’équilibre est essentiel." }],
      it: [{ prompt: "À mon avis", answer: "Secondo me", example: "Secondo me l’equilibrio è fondamentale.", exampleFr: "À mon avis, l’équilibre est fondamental." }],
      es: [{ prompt: "À mon avis", answer: "En mi opinión", example: "En mi opinión, el equilibrio es esencial.", exampleFr: "À mon avis, l’équilibre est essentiel." }]
    }
  }
];
