// Short reference notes for the selection screen ("More") and the hint.
// Meanings, formation rules and examples follow the grammar commentaries of
// Korean Grammar in Use: Beginning (Russian edition: Ан Чинмён, Ли Кёна, Хан Хуён,
// «Грамматика корейского языка для начинающих», АСТ, 2018; page numbers in comments).
// `note` holds what the book says about combining with another grammar of the app;
// the control-group version (control.js) does not show it.

const GRAMMAR_INFO = {
  past_tense: { // Урок 1-03, с. 49
    ru: {
      meaning: "Прошедшее время.",
      rule: "Если основа оканчивается на ㅏ или ㅗ — 았어요, на другие гласные — 었어요; 하다 → 했어요.",
      examples: ["만나다 → 만났어요", "씻다 → 씻었어요", "청소하다 → 청소했어요"]
    },
    en: {
      meaning: "Past tense.",
      rule: "Stem ending in ㅏ or ㅗ → 았어요, other vowels → 었어요; 하다 → 했어요.",
      examples: ["만나다 → 만났어요", "씻다 → 씻었어요", "청소하다 → 청소했어요"]
    }
  },
  go_sipda: { // Урок 8-01, с. 182
    ru: {
      meaning: "Желание говорящего: «хотеть». Говорят о себе (1-е лицо) или спрашивают собеседника (2-е лицо); о третьем лице — -고 싶어하다.",
      rule: "Основа глагола + 고 싶다.",
      examples: ["가다 → 가고 싶어요", "먹다 → 먹고 싶어요", "결혼하다 → 결혼하고 싶어요"]
    },
    en: {
      meaning: "The speaker’s wish: “want to”. Used about yourself (1st person) or when asking the listener (2nd person); for a third person, -고 싶어하다.",
      rule: "Verb stem + 고 싶다.",
      examples: ["가다 → 가고 싶어요", "먹다 → 먹고 싶어요", "결혼하다 → 결혼하고 싶어요"]
    }
  },
  neuryeogo_hada: { // Урок 15-03, с. 243
    ru: {
      meaning: "Намерение, планы: «собираться», «намереваться».",
      rule: "Основа на гласную или ㄹ + 려고 하다, на согласную + 으려고 하다.",
      note: "В прошедшем времени (-(으)려고 했다) — только когда планы не осуществились.",
      examples: ["보다 → 보려고 해요", "받다 → 받으려고 해요", "놀다 → 놀려고 해요"]
    },
    en: {
      meaning: "Intention, plans: “to be going to”, “to intend to”.",
      rule: "Stem ending in a vowel or ㄹ + 려고 하다, in a consonant + 으려고 하다.",
      note: "In the past (-(으)려고 했다) only when the plan did not happen.",
      examples: ["보다 → 보려고 해요", "받다 → 받으려고 해요", "놀다 → 놀려고 해요"]
    }
  },
  aseo_eoseo: { // Урок 9-01, с. 188–189 (причина); Урок 5-04, с. 139 (последовательность)
    ru: {
      meaning: "Причина: «…, поэтому…», «так как…». Также связь двух действий: второе происходит после первого и связано с ним («и»).",
      rule: "Основа на ㅏ или ㅗ + 아서, на другие гласные + 어서; 하다 → 해서. Не используется в повелительных и пригласительных предложениях.",
      note: "Перед -아서/어서 не ставятся -았/었- и -겠-.",
      examples: ["오다 → 와서", "읽다 → 읽어서", "피곤하다 → 피곤해서"]
    },
    en: {
      meaning: "Reason: “…, so…”, “since…”. Also two linked actions: the second follows the first (“and”).",
      rule: "Stem ending in ㅏ or ㅗ + 아서, other vowels + 어서; 하다 → 해서. Not used in commands or suggestions.",
      note: "-았/었- and -겠- are not used before -아서/어서.",
      examples: ["오다 → 와서", "읽다 → 읽어서", "피곤하다 → 피곤해서"]
    }
  },
  jiman: { // Урок 4-03, с. 125
    ru: {
      meaning: "Противопоставление: «но», «хотя».",
      rule: "Основа глагола или прилагательного + 지만.",
      note: "В прошедшем времени: -았/었지만.",
      examples: ["사다 → 사지만", "좋다 → 좋지만", "작다 → 작지만"]
    },
    en: {
      meaning: "Contrast: “but”, “although”.",
      rule: "Verb or adjective stem + 지만.",
      note: "In the past: -았/었지만.",
      examples: ["사다 → 사지만", "좋다 → 좋지만", "작다 → 작지만"]
    }
  },
  eul_ttae: { // Урок 5-05, с. 142
    ru: {
      meaning: "Время, когда происходит действие или состояние: «когда…», «во время…».",
      rule: "Основа на гласную или ㄹ + ㄹ 때, на согласную + 을 때 (после существительного — просто 때).",
      examples: ["만나다 → 만날 때", "받다 → 받을 때", "끝나다 → 끝날 때"]
    },
    en: {
      meaning: "The time of an action or state: “when…”, “during…”.",
      rule: "Stem ending in a vowel or ㄹ + ㄹ 때, in a consonant + 을 때 (after a noun, just 때).",
      examples: ["만나다 → 만날 때", "받다 → 받을 때", "끝나다 → 끝날 때"]
    }
  },
  ji_anta: { // Урок 2-02, с. 62
    ru: {
      meaning: "Отрицание действия или состояния: «не…» (то же, что 안 перед словом).",
      rule: "Основа глагола или прилагательного + 지 않다.",
      examples: ["가다 → 가지 않아요", "크다 → 크지 않아요", "먹다 → 먹지 않아요"]
    },
    en: {
      meaning: "Negation of an action or state: “not…” (the same as 안 before the word).",
      rule: "Verb or adjective stem + 지 않다.",
      examples: ["가다 → 가지 않아요", "크다 → 크지 않아요", "먹다 → 먹지 않아요"]
    }
  },
  geot_gatda_adj: { // Урок 17-04, с. 267
    ru: {
      meaning: "Предположение или вежливо высказанное мнение: «кажется», «видимо» (прилагательные, настоящее время).",
      rule: "Основа прилагательного на гласную + ㄴ 것 같다, на согласную + 은 것 같다.",
      note: "Так же присоединяется к -고 싶다: 가고 싶은 것 같아요.",
      examples: ["짜다 → 짠 것 같아요", "좋다 → 좋은 것 같아요", "작다 → 작은 것 같아요"]
    },
    en: {
      meaning: "A guess or a politely stated opinion: “it seems”, “apparently” (adjectives, present).",
      rule: "Adjective stem ending in a vowel + ㄴ 것 같다, in a consonant + 은 것 같다.",
      note: "It attaches to -고 싶다 the same way: 가고 싶은 것 같아요.",
      examples: ["짜다 → 짠 것 같아요", "좋다 → 좋은 것 같아요", "작다 → 작은 것 같아요"]
    }
  },
  geot_gatda_verb_present: { // Урок 17-04, с. 267
    ru: {
      meaning: "Предположение: «кажется», «видимо» (глаголы, настоящее время).",
      rule: "Основа глагола + 는 것 같다 (у основ на ㄹ ㄹ выпадает: 만들다 → 만드는).",
      examples: ["오다 → 오는 것 같아요", "먹다 → 먹는 것 같아요", "만들다 → 만드는 것 같아요"]
    },
    en: {
      meaning: "A guess: “it seems”, “apparently” (verbs, present).",
      rule: "Verb stem + 는 것 같다 (ㄹ-stems drop ㄹ: 만들다 → 만드는).",
      examples: ["오다 → 오는 것 같아요", "먹다 → 먹는 것 같아요", "만들다 → 만드는 것 같아요"]
    }
  },
  ajida_eojida: { // Урок 19-03, с. 290–291
    ru: {
      meaning: "Изменение состояния с течением времени: «становиться». Только с прилагательными.",
      rule: "Основа прилагательного на ㅏ или ㅗ + 아지다, на другие гласные + 어지다; 하다 → 해지다.",
      examples: ["작다 → 작아져요", "길다 → 길어져요", "따뜻하다 → 따뜻해져요"]
    },
    en: {
      meaning: "A change of state over time: “to become”. Only with adjectives.",
      rule: "Adjective stem ending in ㅏ or ㅗ + 아지다, other vowels + 어지다; 하다 → 해지다.",
      examples: ["작다 → 작아져요", "길다 → 길어져요", "따뜻하다 → 따뜻해져요"]
    }
  },
  myeon_eumyeon: { // Урок 16-01, с. 252
    ru: {
      meaning: "Условие: «если», «(каждый раз) когда…».",
      rule: "Основа на гласную или ㄹ + 면, на согласную + 으면.",
      examples: ["가다 → 가면", "먹다 → 먹으면", "만들다 → 만들면"]
    },
    en: {
      meaning: "Condition: “if”, “(whenever)…”.",
      rule: "Stem ending in a vowel or ㄹ + 면, in a consonant + 으면.",
      examples: ["가다 → 가면", "먹다 → 먹으면", "만들다 → 만들면"]
    }
  }
};
