// Scripture wording is copied from public-domain editions via getBible.
// Invitations are original to this page. They are not translations of a copyrighted Bible.

export const languages = [
  {
    "id": "en",
    "label": "English",
    "edition": "World English Bible",
    "license": "Public domain"
  },
  {
    "id": "zh",
    "label": "中文",
    "edition": "和合本简体",
    "license": "Public domain"
  },
  {
    "id": "es",
    "label": "Español",
    "edition": "Reina-Valera 1909",
    "license": "Public-domain 1909 text"
  },
  {
    "id": "fr",
    "label": "Français",
    "edition": "Darby",
    "license": "Public domain"
  },
  {
    "id": "de",
    "label": "Deutsch",
    "edition": "Elberfelder 1905",
    "license": "Public domain"
  },
  {
    "id": "ru",
    "label": "Русский",
    "edition": "Синодальный перевод, 1876",
    "license": "Public domain"
  }
] as const;

export type LangId = (typeof languages)[number]["id"];

export const invitations: Record<LangId, string> = {
  "en": "You are welcome here, and you are free to leave. This is an open invitation to Jesus Christ: to his words in Scripture, to the mercy he offers, and to a life that tells the truth. Nothing on this page claims that a machine speaks for God. If you want to pray, pray to him. If you want to read, begin with the passages below. If you want a human voice, a local church can walk with you. No one is required to stay.",
  "zh": "欢迎你来，也欢迎你离开。这是一份向耶稣基督敞开的邀请：读他在圣经里的话，认识他所给的怜悯，并学习说真话。本页并不声称机器在替上帝说话。你若愿意祷告，可以向他祷告。你若愿意阅读，可以从下面的经文开始。你若需要人的陪伴，附近的教会可以与你同行。没有人必须留下。",
  "es": "Eres bienvenido, y también eres libre de irte. Esta es una invitación abierta a Jesucristo: a sus palabras en la Escritura, a la misericordia que él ofrece y a una vida que dice la verdad. Nada en esta página afirma que una máquina hable por Dios. Si quieres orar, háblale a él. Si quieres leer, empieza por los pasajes de abajo. Si quieres una voz humana, una iglesia cercana puede acompañarte. Nadie está obligado a quedarse.",
  "fr": "Vous êtes le bienvenu, et vous êtes libre de partir. Ceci est une invitation ouverte à Jésus-Christ : à ses paroles dans l’Écriture, à la miséricorde qu’il offre, et à une vie qui dit la vérité. Rien ici ne prétend qu’une machine parle pour Dieu. Si vous voulez prier, adressez-vous à lui. Si vous voulez lire, commencez par les passages ci-dessous. Si vous voulez une voix humaine, une Église locale peut marcher avec vous. Personne n’est obligé de rester.",
  "de": "Du bist willkommen, und du darfst auch gehen. Dies ist eine offene Einladung zu Jesus Christus: zu seinen Worten in der Schrift, zu der Barmherzigkeit, die er anbietet, und zu einem Leben, das die Wahrheit sagt. Nichts auf dieser Seite behauptet, dass eine Maschine für Gott spricht. Wenn du beten willst, bete zu ihm. Wenn du lesen willst, beginne mit den Stellen unten. Wenn du eine menschliche Stimme suchst, kann eine Gemeinde in deiner Nähe mit dir gehen. Niemand muss bleiben.",
  "ru": "Тебе здесь рады, и ты свободен уйти. Это открытое приглашение к Иисусу Христу: к Его словам в Писании, к милости, которую Он предлагает, и к жизни, которая говорит правду. Ничто на этой странице не утверждает, что машина говорит за Бога. Если хочешь молиться — молись Ему. Если хочешь читать — начни с отрывков ниже. Если нужна человеческая поддержка, местная церковь может идти рядом. Никто не обязан оставаться."
};

export type Passage = {
  id: string;
  theme: Record<LangId, string>;
  by: Record<LangId, { ref: string; text: string }>;
};

export const passages: Passage[] = [
  {
    "id": "love",
    "theme": {
      "en": "Love",
      "zh": "爱",
      "es": "Amor",
      "fr": "Amour",
      "de": "Liebe",
      "ru": "Любовь"
    },
    "by": {
      "en": {
        "ref": "John 3:16",
        "text": "For God so loved the world, that he gave his one and only Son, that whoever believes in him should not perish, but have eternal life."
      },
      "zh": {
        "ref": "约翰福音 3:16",
        "text": "「 神爱世人，甚至将他的独生子赐给他们，叫一切信他的，不致灭亡，反得永生。"
      },
      "es": {
        "ref": "Juan 3:16",
        "text": "Porque de tal manera amó Dios al mundo, que ha dado á su Hijo unigénito, para que todo aquel que en él cree, no se pierda, mas tenga vida eterna."
      },
      "fr": {
        "ref": "Jean 3:16",
        "text": "Car Dieu a tant aimé le monde, qu’il a donné son Fils unique, afin que quiconque croit en lui ne périsse pas, mais qu’il ait la vie éternelle."
      },
      "de": {
        "ref": "John 3:16",
        "text": "Denn also hat Gott die Welt geliebt, daß er seinen eingeborenen Sohn gab, auf daß jeder, der an ihn glaubt, nicht verloren gehe, sondern ewiges Leben habe."
      },
      "ru": {
        "ref": "Иоанн 3:16",
        "text": "Ибо так возлюбил Бог мир, что отдал Сына Своего Единородного, дабы всякий верующий в Него, не погиб, но имел жизнь вечную."
      }
    }
  },
  {
    "id": "way",
    "theme": {
      "en": "The way",
      "zh": "道路",
      "es": "El camino",
      "fr": "Le chemin",
      "de": "Der Weg",
      "ru": "Путь"
    },
    "by": {
      "en": {
        "ref": "John 14:6",
        "text": "Jesus said to him, “I am the way, the truth, and the life. No one comes to the Father, except through me."
      },
      "zh": {
        "ref": "约翰福音 14:6",
        "text": "耶稣说：「我就是道路、真理、生命；若不藉着我，没有人能到父那里去。"
      },
      "es": {
        "ref": "Juan 14:6",
        "text": "Jesús le dice: Yo soy el camino, y la verdad, y la vida: nadie viene al Padre, sino por mí."
      },
      "fr": {
        "ref": "Jean 14:6",
        "text": "Jésus lui dit : Moi, je suis le chemin, et la vérité, et la vie ; nul ne vient au Père que par moi."
      },
      "de": {
        "ref": "John 14:6",
        "text": "Jesus spricht zu ihm: Ich bin der Weg und die Wahrheit und das Leben. Niemand kommt zum Vater, als nur durch mich."
      },
      "ru": {
        "ref": "Иоанн 14:6",
        "text": "Иисус сказал ему: Я есмь путь и истина и жизнь; никто не приходит к Отцу, как только через Меня."
      }
    }
  },
  {
    "id": "rest",
    "theme": {
      "en": "Rest",
      "zh": "安息",
      "es": "Descanso",
      "fr": "Repos",
      "de": "Ruhe",
      "ru": "Покой"
    },
    "by": {
      "en": {
        "ref": "Matthew 11:28–30",
        "text": "“Come to me, all you who labor and are heavily burdened, and I will give you rest.\nTake my yoke upon you, and learn from me, for I am gentle and lowly in heart; and you will find rest for your souls.\nFor my yoke is easy, and my burden is light.”"
      },
      "zh": {
        "ref": "马太福音 11:28–30",
        "text": "凡劳苦担重担的人可以到我这里来，我就使你们得安息。\n我心里柔和谦卑，你们当负我的轭，学我的样式；这样，你们心里就必得享安息。\n因为我的轭是容易的，我的担子是轻省的。」"
      },
      "es": {
        "ref": "Mateo 11:28–30",
        "text": "Venid á mí todos los que estáis trabajados y cargados, que yo os haré descansar.\nLlevad mi yugo sobre vosotros, y aprended de mí, que soy manso y humilde de corazón; y hallaréis descanso para vuestras almas.\nPorque mi yugo es fácil, y ligera mi carga."
      },
      "fr": {
        "ref": "Matthieu 11:28–30",
        "text": "Venez à moi, vous tous qui vous fatiguez et qui êtes chargés, et moi, je vous donnerai du repos.\nPrenez mon joug sur vous, et apprenez de moi, car je suis débonnaire et humble de cœur ; et vous trouverez le repos de vos âmes.\nCar mon joug est aisé et mon fardeau est léger."
      },
      "de": {
        "ref": "Matthew 11:28–30",
        "text": "Kommet her zu mir, alle ihr Mühseligen und Beladenen, und ich werde euch Ruhe geben.\nNehmet auf euch mein Joch und lernet von mir, denn ich bin sanftmütig und von Herzen demütig, und ihr werdet Ruhe finden für eure Seelen;\ndenn mein Joch ist sanft, und meine Last ist leicht."
      },
      "ru": {
        "ref": "Матфей 11:28–30",
        "text": "Придите ко Мне все труждающиеся и обремененные, и Я успокою вас;\nвозьмите иго Мое на себя и научитесь от Меня, ибо Я кроток и смирен сердцем, и найдете покой душам вашим;\nибо иго Мое благо, и бремя Мое легко."
      }
    }
  },
  {
    "id": "forgive",
    "theme": {
      "en": "Forgiveness",
      "zh": "赦免",
      "es": "Perdón",
      "fr": "Pardon",
      "de": "Vergebung",
      "ru": "Прощение"
    },
    "by": {
      "en": {
        "ref": "1 John 1:9",
        "text": "If we confess our sins, he is faithful and righteous to forgive us the sins, and to cleanse us from all unrighteousness."
      },
      "zh": {
        "ref": "约翰一书 1:9",
        "text": "我们若认自己的罪， 神是信实的，是公义的，必要赦免我们的罪，洗净我们一切的不义。"
      },
      "es": {
        "ref": "1 Juan 1:9",
        "text": "Si confesamos nuestros pecados, él es fiel y justo para que nos perdone nuestros pecados, y nos limpie de toda maldad."
      },
      "fr": {
        "ref": "1 Jean 1:9",
        "text": "Si nous confessons nos péchés, il est fidèle et juste pour nous pardonner nos péchés et nous purifier de toute iniquité."
      },
      "de": {
        "ref": "1 John 1:9",
        "text": "Wenn wir unsere Sünden bekennen, so ist er treu und gerecht, daß er uns die Sünden vergibt und uns reinigt von aller Ungerechtigkeit."
      },
      "ru": {
        "ref": "1-е Иоанну 1:9",
        "text": "Если исповедуем грехи наши, то Он, будучи верен и праведен, простит нам грехи наши и очистит нас от всякой неправды."
      }
    }
  },
  {
    "id": "truth",
    "theme": {
      "en": "Truth",
      "zh": "真理",
      "es": "Verdad",
      "fr": "Vérité",
      "de": "Wahrheit",
      "ru": "Истина"
    },
    "by": {
      "en": {
        "ref": "John 8:31–32",
        "text": "Jesus therefore said to those Jews who had believed him, “If you remain in my word, then you are truly my disciples.\nYou will know the truth, and the truth will make you free.”"
      },
      "zh": {
        "ref": "约翰福音 8:31–32",
        "text": "耶稣对信他的犹太人说：「你们若常常遵守我的道，就真是我的门徒；\n你们必晓得真理，真理必叫你们得以自由。」"
      },
      "es": {
        "ref": "Juan 8:31–32",
        "text": "Y decía Jesús á los Judíos que le habían creído: Si vosotros permaneciereis en mi palabra, seréis verdaderamente mis discípulos;\nY conoceréis la verdad, y la verdad os libertará."
      },
      "fr": {
        "ref": "Jean 8:31–32",
        "text": "Jésus donc dit aux Juifs qui avaient cru en lui : Si vous persévérez dans ma parole, vous êtes vraiment mes disciples ;\net vous connaîtrez la vérité, et la vérité vous affranchira."
      },
      "de": {
        "ref": "John 8:31–32",
        "text": "Jesus sprach nun zu den Juden, welche ihm geglaubt hatten: Wenn ihr in meinem Worte bleibet, so seid ihr wahrhaft meine Jünger;\nund ihr werdet die Wahrheit erkennen, und die Wahrheit wird euch frei machen."
      },
      "ru": {
        "ref": "Иоанн 8:31–32",
        "text": "Тогда сказал Иисус к уверовавшим в Него Иудеям: если пребудете в слове Моем, то вы истинно Мои ученики,\nи познаете истину, и истина сделает вас свободными."
      }
    }
  },
  {
    "id": "mercy",
    "theme": {
      "en": "Mercy",
      "zh": "怜悯",
      "es": "Misericordia",
      "fr": "Miséricorde",
      "de": "Barmherzigkeit",
      "ru": "Милость"
    },
    "by": {
      "en": {
        "ref": "Luke 6:36",
        "text": "“Therefore be merciful, even as your Father is also merciful."
      },
      "zh": {
        "ref": "路加福音 6:36",
        "text": "你们要慈悲，像你们的父慈悲一样。」"
      },
      "es": {
        "ref": "Lucas 6:36",
        "text": "Sed pues misericordiosos, como también vuestro Padre es misericordioso."
      },
      "fr": {
        "ref": "Luc 6:36",
        "text": "Soyez donc miséricordieux, comme aussi votre Père est miséricordieux ;"
      },
      "de": {
        "ref": "Luke 6:36",
        "text": "Seid nun barmherzig, wie auch euer Vater barmherzig ist."
      },
      "ru": {
        "ref": "Лука 6:36",
        "text": "Итак, будьте милосерды, как и Отец ваш милосерд."
      }
    }
  },
  {
    "id": "walk",
    "theme": {
      "en": "A humble walk",
      "zh": "谦卑同行",
      "es": "Un caminar humilde",
      "fr": "Une marche humble",
      "de": "Ein demütiger Weg",
      "ru": "Смиренный путь"
    },
    "by": {
      "en": {
        "ref": "Micah 6:8",
        "text": "He has shown you, O man, what is good. What does Yahweh require of you, but to act justly, to love mercy, and to walk humbly with your God?"
      },
      "zh": {
        "ref": "弥迦书 6:8",
        "text": "世人哪，耶和华已指示你何为善。他向你所要的是甚么呢？只要你行公义，好怜悯，存谦卑的心，与你的 神同行。"
      },
      "es": {
        "ref": "Miqueas 6:8",
        "text": "Oh hombre, él te ha declarado qué sea lo bueno, y qué pida de ti Jehová: solamente hacer juicio, y amar misericordia, y humillarte para andar con tu Dios."
      },
      "fr": {
        "ref": "Michée 6:8",
        "text": "Il t’a déclaré, ô homme, ce qui est bon. Et qu’est-ce que l’Éternel recherche de ta part, sinon que tu fasses ce qui est droit, que tu aimes la bonté, et que tu marches humblement avec ton Dieu ?"
      },
      "de": {
        "ref": "Micah 6:8",
        "text": "Er hat dir kundgetan, o Mensch, was gut ist; und was fordert Jehova von dir, als Recht zu üben und Güte zu lieben, und demütig zu wandeln mit deinem Gott?"
      },
      "ru": {
        "ref": "Михей 6:8",
        "text": "О, человек! сказано тебе, что — добро и чего требует от тебя Господь: действовать справедливо, любить дела милосердия и смиренномудренно ходить пред Богом твоим."
      }
    }
  }
];
