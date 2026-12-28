(function () {
  window.LinguaData = window.LinguaData || {};

  // Essential verb conjugations per language, tagged by CEFR level (A1..B2).
  // Each verb: { id, infinitive, fr, level, tenses: { present: [...], past: [...], future: [...] } }
  // Pronouns per language are defined in `pronouns`.
  window.LinguaData.conjugations = {
    en: {
      pronouns: ["I", "you", "he / she", "we", "they"],
      tenses: [
        { id: "present", label: "Présent simple", level: "A1" },
        { id: "past", label: "Prétérit (Past simple)", level: "A2" },
        { id: "future", label: "Futur (will)", level: "A2" },
        { id: "present_perf", label: "Present Perfect", level: "B1" }
      ],
      verbs: [
        {
          id: "be", infinitive: "to be", fr: "être", level: "A1",
          tenses: {
            present: ["am", "are", "is", "are", "are"],
            past: ["was", "were", "was", "were", "were"],
            future: ["will be", "will be", "will be", "will be", "will be"],
            present_perf: ["have been", "have been", "has been", "have been", "have been"]
          }
        },
        {
          id: "have", infinitive: "to have", fr: "avoir", level: "A1",
          tenses: {
            present: ["have", "have", "has", "have", "have"],
            past: ["had", "had", "had", "had", "had"],
            future: ["will have", "will have", "will have", "will have", "will have"],
            present_perf: ["have had", "have had", "has had", "have had", "have had"]
          }
        },
        {
          id: "do", infinitive: "to do", fr: "faire", level: "A1",
          tenses: {
            present: ["do", "do", "does", "do", "do"],
            past: ["did", "did", "did", "did", "did"],
            future: ["will do", "will do", "will do", "will do", "will do"],
            present_perf: ["have done", "have done", "has done", "have done", "have done"]
          }
        },
        {
          id: "go", infinitive: "to go", fr: "aller", level: "A1",
          tenses: {
            present: ["go", "go", "goes", "go", "go"],
            past: ["went", "went", "went", "went", "went"],
            future: ["will go", "will go", "will go", "will go", "will go"],
            present_perf: ["have gone", "have gone", "has gone", "have gone", "have gone"]
          }
        },
        {
          id: "speak", infinitive: "to speak", fr: "parler", level: "A1",
          tenses: {
            present: ["speak", "speak", "speaks", "speak", "speak"],
            past: ["spoke", "spoke", "spoke", "spoke", "spoke"],
            future: ["will speak", "will speak", "will speak", "will speak", "will speak"],
            present_perf: ["have spoken", "have spoken", "has spoken", "have spoken", "have spoken"]
          }
        },
        {
          id: "eat", infinitive: "to eat", fr: "manger", level: "A1",
          tenses: {
            present: ["eat", "eat", "eats", "eat", "eat"],
            past: ["ate", "ate", "ate", "ate", "ate"],
            future: ["will eat", "will eat", "will eat", "will eat", "will eat"],
            present_perf: ["have eaten", "have eaten", "has eaten", "have eaten", "have eaten"]
          }
        },
        {
          id: "take", infinitive: "to take", fr: "prendre", level: "A2",
          tenses: {
            present: ["take", "take", "takes", "take", "take"],
            past: ["took", "took", "took", "took", "took"],
            future: ["will take", "will take", "will take", "will take", "will take"],
            present_perf: ["have taken", "have taken", "has taken", "have taken", "have taken"]
          }
        },
        {
          id: "see", infinitive: "to see", fr: "voir", level: "A2",
          tenses: {
            present: ["see", "see", "sees", "see", "see"],
            past: ["saw", "saw", "saw", "saw", "saw"],
            future: ["will see", "will see", "will see", "will see", "will see"],
            present_perf: ["have seen", "have seen", "has seen", "have seen", "have seen"]
          }
        },
        {
          id: "write", infinitive: "to write", fr: "écrire", level: "A2",
          tenses: {
            present: ["write", "write", "writes", "write", "write"],
            past: ["wrote", "wrote", "wrote", "wrote", "wrote"],
            future: ["will write", "will write", "will write", "will write", "will write"],
            present_perf: ["have written", "have written", "has written", "have written", "have written"]
          }
        },
        {
          id: "know", infinitive: "to know", fr: "savoir / connaître", level: "B1",
          tenses: {
            present: ["know", "know", "knows", "know", "know"],
            past: ["knew", "knew", "knew", "knew", "knew"],
            future: ["will know", "will know", "will know", "will know", "will know"],
            present_perf: ["have known", "have known", "has known", "have known", "have known"]
          }
        },
        {
          id: "think", infinitive: "to think", fr: "penser", level: "B1",
          tenses: {
            present: ["think", "think", "thinks", "think", "think"],
            past: ["thought", "thought", "thought", "thought", "thought"],
            future: ["will think", "will think", "will think", "will think", "will think"],
            present_perf: ["have thought", "have thought", "has thought", "have thought", "have thought"]
          }
        },
        {
          id: "choose", infinitive: "to choose", fr: "choisir", level: "B2",
          tenses: {
            present: ["choose", "choose", "chooses", "choose", "choose"],
            past: ["chose", "chose", "chose", "chose", "chose"],
            future: ["will choose", "will choose", "will choose", "will choose", "will choose"],
            present_perf: ["have chosen", "have chosen", "has chosen", "have chosen", "have chosen"]
          }
        }
      ]
    },

    it: {
      pronouns: ["io", "tu", "lui / lei", "noi", "voi", "loro"],
      tenses: [
        { id: "present", label: "Presente", level: "A1" },
        { id: "past", label: "Passato prossimo", level: "A2" },
        { id: "future", label: "Futuro semplice", level: "B1" }
      ],
      verbs: [
        {
          id: "essere", infinitive: "essere", fr: "être", level: "A1",
          tenses: {
            present: ["sono", "sei", "è", "siamo", "siete", "sono"],
            past: ["sono stato", "sei stato", "è stato", "siamo stati", "siete stati", "sono stati"],
            future: ["sarò", "sarai", "sarà", "saremo", "sarete", "saranno"]
          }
        },
        {
          id: "avere", infinitive: "avere", fr: "avoir", level: "A1",
          tenses: {
            present: ["ho", "hai", "ha", "abbiamo", "avete", "hanno"],
            past: ["ho avuto", "hai avuto", "ha avuto", "abbiamo avuto", "avete avuto", "hanno avuto"],
            future: ["avrò", "avrai", "avrà", "avremo", "avrete", "avranno"]
          }
        },
        {
          id: "fare", infinitive: "fare", fr: "faire", level: "A1",
          tenses: {
            present: ["faccio", "fai", "fa", "facciamo", "fate", "fanno"],
            past: ["ho fatto", "hai fatto", "ha fatto", "abbiamo fatto", "avete fatto", "hanno fatto"],
            future: ["farò", "farai", "farà", "faremo", "farete", "faranno"]
          }
        },
        {
          id: "andare", infinitive: "andare", fr: "aller", level: "A1",
          tenses: {
            present: ["vado", "vai", "va", "andiamo", "andate", "vanno"],
            past: ["sono andato", "sei andato", "è andato", "siamo andati", "siete andati", "sono andati"],
            future: ["andrò", "andrai", "andrà", "andremo", "andrete", "andranno"]
          }
        },
        {
          id: "parlare", infinitive: "parlare", fr: "parler", level: "A1",
          tenses: {
            present: ["parlo", "parli", "parla", "parliamo", "parlate", "parlano"],
            past: ["ho parlato", "hai parlato", "ha parlato", "abbiamo parlato", "avete parlato", "hanno parlato"],
            future: ["parlerò", "parlerai", "parlerà", "parleremo", "parlerete", "parleranno"]
          }
        },
        {
          id: "mangiare", infinitive: "mangiare", fr: "manger", level: "A1",
          tenses: {
            present: ["mangio", "mangi", "mangia", "mangiamo", "mangiate", "mangiano"],
            past: ["ho mangiato", "hai mangiato", "ha mangiato", "abbiamo mangiato", "avete mangiato", "hanno mangiato"],
            future: ["mangerò", "mangerai", "mangerà", "mangeremo", "mangerete", "mangeranno"]
          }
        },
        {
          id: "prendere", infinitive: "prendere", fr: "prendre", level: "A2",
          tenses: {
            present: ["prendo", "prendi", "prende", "prendiamo", "prendete", "prendono"],
            past: ["ho preso", "hai preso", "ha preso", "abbiamo preso", "avete preso", "hanno preso"],
            future: ["prenderò", "prenderai", "prenderà", "prenderemo", "prenderete", "prenderanno"]
          }
        },
        {
          id: "potere", infinitive: "potere", fr: "pouvoir", level: "A2",
          tenses: {
            present: ["posso", "puoi", "può", "possiamo", "potete", "possono"],
            past: ["ho potuto", "hai potuto", "ha potuto", "abbiamo potuto", "avete potuto", "hanno potuto"],
            future: ["potrò", "potrai", "potrà", "potremo", "potrete", "potranno"]
          }
        },
        {
          id: "volere", infinitive: "volere", fr: "vouloir", level: "A2",
          tenses: {
            present: ["voglio", "vuoi", "vuole", "vogliamo", "volete", "vogliono"],
            past: ["ho voluto", "hai voluto", "ha voluto", "abbiamo voluto", "avete voluto", "hanno voluto"],
            future: ["vorrò", "vorrai", "vorrà", "vorremo", "vorrete", "vorranno"]
          }
        },
        {
          id: "sapere", infinitive: "sapere", fr: "savoir", level: "B1",
          tenses: {
            present: ["so", "sai", "sa", "sappiamo", "sapete", "sanno"],
            past: ["ho saputo", "hai saputo", "ha saputo", "abbiamo saputo", "avete saputo", "hanno saputo"],
            future: ["saprò", "saprai", "saprà", "sapremo", "saprete", "sapranno"]
          }
        },
        {
          id: "venire", infinitive: "venire", fr: "venir", level: "B1",
          tenses: {
            present: ["vengo", "vieni", "viene", "veniamo", "venite", "vengono"],
            past: ["sono venuto", "sei venuto", "è venuto", "siamo venuti", "siete venuti", "sono venuti"],
            future: ["verrò", "verrai", "verrà", "verremo", "verrete", "verranno"]
          }
        },
        {
          id: "scegliere", infinitive: "scegliere", fr: "choisir", level: "B2",
          tenses: {
            present: ["scelgo", "scegli", "sceglie", "scegliamo", "scegliete", "scelgono"],
            past: ["ho scelto", "hai scelto", "ha scelto", "abbiamo scelto", "avete scelto", "hanno scelto"],
            future: ["sceglierò", "sceglierai", "sceglierà", "sceglieremo", "sceglierete", "sceglieranno"]
          }
        }
      ]
    },

    es: {
      pronouns: ["yo", "tú", "él / ella", "nosotros", "vosotros", "ellos"],
      tenses: [
        { id: "present", label: "Presente", level: "A1" },
        { id: "past", label: "Pretérito indefinido", level: "A2" },
        { id: "future", label: "Futuro simple", level: "B1" }
      ],
      verbs: [
        {
          id: "ser", infinitive: "ser", fr: "être (identité)", level: "A1",
          tenses: {
            present: ["soy", "eres", "es", "somos", "sois", "son"],
            past: ["fui", "fuiste", "fue", "fuimos", "fuisteis", "fueron"],
            future: ["seré", "serás", "será", "seremos", "seréis", "serán"]
          }
        },
        {
          id: "estar", infinitive: "estar", fr: "être (état / lieu)", level: "A1",
          tenses: {
            present: ["estoy", "estás", "está", "estamos", "estáis", "están"],
            past: ["estuve", "estuviste", "estuvo", "estuvimos", "estuvisteis", "estuvieron"],
            future: ["estaré", "estarás", "estará", "estaremos", "estaréis", "estarán"]
          }
        },
        {
          id: "tener", infinitive: "tener", fr: "avoir", level: "A1",
          tenses: {
            present: ["tengo", "tienes", "tiene", "tenemos", "tenéis", "tienen"],
            past: ["tuve", "tuviste", "tuvo", "tuvimos", "tuvisteis", "tuvieron"],
            future: ["tendré", "tendrás", "tendrá", "tendremos", "tendréis", "tendrán"]
          }
        },
        {
          id: "hacer", infinitive: "hacer", fr: "faire", level: "A1",
          tenses: {
            present: ["hago", "haces", "hace", "hacemos", "hacéis", "hacen"],
            past: ["hice", "hiciste", "hizo", "hicimos", "hicisteis", "hicieron"],
            future: ["haré", "harás", "hará", "haremos", "haréis", "harán"]
          }
        },
        {
          id: "ir", infinitive: "ir", fr: "aller", level: "A1",
          tenses: {
            present: ["voy", "vas", "va", "vamos", "vais", "van"],
            past: ["fui", "fuiste", "fue", "fuimos", "fuisteis", "fueron"],
            future: ["iré", "irás", "irá", "iremos", "iréis", "irán"]
          }
        },
        {
          id: "hablar", infinitive: "hablar", fr: "parler", level: "A1",
          tenses: {
            present: ["hablo", "hablas", "habla", "hablamos", "habláis", "hablan"],
            past: ["hablé", "hablaste", "habló", "hablamos", "hablasteis", "hablaron"],
            future: ["hablaré", "hablarás", "hablará", "hablaremos", "hablaréis", "hablarán"]
          }
        },
        {
          id: "comer", infinitive: "comer", fr: "manger", level: "A1",
          tenses: {
            present: ["como", "comes", "come", "comemos", "coméis", "comen"],
            past: ["comí", "comiste", "comió", "comimos", "comisteis", "comieron"],
            future: ["comeré", "comerás", "comerá", "comeremos", "comeréis", "comerán"]
          }
        },
        {
          id: "poder", infinitive: "poder", fr: "pouvoir", level: "A2",
          tenses: {
            present: ["puedo", "puedes", "puede", "podemos", "podéis", "pueden"],
            past: ["pude", "pudiste", "pudo", "pudimos", "pudisteis", "pudieron"],
            future: ["podré", "podrás", "podrá", "podremos", "podréis", "podrán"]
          }
        },
        {
          id: "querer", infinitive: "querer", fr: "vouloir", level: "A2",
          tenses: {
            present: ["quiero", "quieres", "quiere", "queremos", "queréis", "quieren"],
            past: ["quise", "quisiste", "quiso", "quisimos", "quisisteis", "quisieron"],
            future: ["querré", "querrás", "querrá", "querremos", "querréis", "querrán"]
          }
        },
        {
          id: "saber", infinitive: "saber", fr: "savoir", level: "B1",
          tenses: {
            present: ["sé", "sabes", "sabe", "sabemos", "sabéis", "saben"],
            past: ["supe", "supiste", "supo", "supimos", "supisteis", "supieron"],
            future: ["sabré", "sabrás", "sabrá", "sabremos", "sabréis", "sabrán"]
          }
        },
        {
          id: "venir", infinitive: "venir", fr: "venir", level: "B1",
          tenses: {
            present: ["vengo", "vienes", "viene", "venimos", "venís", "vienen"],
            past: ["vine", "viniste", "vino", "vinimos", "vinisteis", "vinieron"],
            future: ["vendré", "vendrás", "vendrá", "vendremos", "vendréis", "vendrán"]
          }
        },
        {
          id: "decir", infinitive: "decir", fr: "dire", level: "B2",
          tenses: {
            present: ["digo", "dices", "dice", "decimos", "decís", "dicen"],
            past: ["dije", "dijiste", "dijo", "dijimos", "dijisteis", "dijeron"],
            future: ["diré", "dirás", "dirá", "diremos", "diréis", "dirán"]
          }
        }
      ]
    }
  };
})();
