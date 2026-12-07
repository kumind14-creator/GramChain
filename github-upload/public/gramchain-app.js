const state = {
  options: null,
  minGrammarSelection: 2,
  maxGrammarSelection: 4,
  exercisesPerSet: 5,
  participantCode: "",
  researchSessionId: null,
  currentMode: null,
  currentExerciseSetId: null,
  currentDifficulty: null,
  selectedGrammarIds: [],
  currentSession: null,
  currentExerciseIndex: 0,
  currentResult: null,
  showHint: false,
  showWhy: false,
  lastSubmittedAnswer: "",
  draftAnswer: "",
  attemptCounts: {},
  exerciseOutcomes: {},
  mistakeHistory: [],
  pendingSkip: false,
  exerciseStartedAt: null,
  exerciseLogKey: null,
  exerciseContextKey: null,
  exerciseExampleKey: null,
  exerciseExample: null,
  exerciseSituationRu: null,
  exerciseSituationTargetRu: null,
  exerciseSituationEn: null,
  exerciseSituationTargetEn: null,
  exerciseSituationStatus: "idle",
  taskTimes: {},
  completedTasks: {},
  pendingTaskEvaluation: null,
  taskDifficultyRatings: {},
  practiceSession: null,
  currentLanguage: "ru",
  currentView: "participant_start"
};

// The five usability tasks (task_started / task_completed logs and the 1-7 ratings)
// belonged to Stage 1, which is finished. Set to true to bring them back.
const USABILITY_TASKS_ENABLED = false;

const MISTAKES_STORAGE_PREFIX = "gramchain_mistakes_";
const MAX_MISTAKE_HISTORY = 200;
let practiceTracker = null;

function getPracticeContext() {
  const { options, practiceSession, mistakeHistory, ...context } = state;
  return context;
}

function sendPracticeCheckpoint(body, urgent) {
  if (urgent && navigator.sendBeacon) {
    const blob = new Blob([JSON.stringify(body)], { type: "application/json" });
    if (navigator.sendBeacon("/api/research/event", blob)) return Promise.resolve();
  }
  return fetch("/api/research/event", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body), keepalive: urgent
  }).then((response) => { if (!response.ok) throw new Error("Practice checkpoint failed"); });
}

function initializePracticeTracking() {
  let storage;
  try { storage = window.localStorage; } catch (_) { /* Tracking still works without local persistence. */ }
  practiceTracker = new PracticeSessionTracker({ storage, send: sendPracticeCheckpoint, getContext: getPracticeContext });
  const expired = () => {
    if (state.practiceSession) state.practiceSession.completed = true;
    if (state.researchSessionId) renderSessionCompleted();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") void practiceTracker.pause();
    else if (practiceTracker.record && !practiceTracker.record.completed && !practiceTracker.resume()) expired();
    else if (practiceTracker.record?.completed && state.practiceSession && !state.practiceSession.completed) expired();
  });
  window.addEventListener("pagehide", () => { void practiceTracker.pause(); });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted && practiceTracker.record && !practiceTracker.resume()) expired();
  });
  window.addEventListener("online", () => {
    if (practiceTracker.record?.completed) void practiceTracker.finish();
    else void practiceTracker.checkpoint();
  });
  let lastActivityHandledAt = 0;
  for (const eventName of ["pointerdown", "keydown", "input", "scroll"]) {
    document.addEventListener(eventName, () => {
      if (document.visibilityState === "hidden" || !practiceTracker.record || practiceTracker.record.completed) return;
      if (Date.now() - lastActivityHandledAt < 1000) return;
      lastActivityHandledAt = Date.now();
      if (!practiceTracker.activity()) expired();
    }, { passive: true, capture: true });
  }
  window.setInterval(() => {
    const wasOpen = practiceTracker.record && !practiceTracker.record.completed;
    if (!practiceTracker.tick() && wasOpen) expired();
  }, 30000);
}
const TASK_TEXT = {
  task_1: {
    ru: "Введите код участника и начните учебную сессию.",
    en: "Enter the access code and start the assigned learning session."
  },
  task_2: {
    ru: "Начните «Свою тренировку», выбрав не менее двух грамматик.",
    en: "Start a Custom practice set by selecting at least two grammar patterns."
  },
  task_3: {
    ru: "Выполните одно упражнение и посмотрите обратную связь.",
    en: "Complete one exercise and review the feedback."
  },
  task_4: {
    ru: "Откройте раздел «Мои ошибки» и просмотрите свои ошибки.",
    en: "Review your mistakes."
  },
  task_5: {
    ru: "Откройте «Свободную тренировку» и выберите любой из двух режимов.",
    en: "Choose either mode in Free practice."
  }
};

const WORD_MEANINGS_EN = {
  gada: "go", oda: "come", meokda: "eat", masida: "drink", hada: "do",
  gongbuhada: "study", ilhada: "work", jada: "sleep", ireonada: "get up",
  mannada: "meet", boda: "see / watch", deutda: "listen", ikda: "read",
  sseuda: "write", sada: "buy", salda: "live", joahada: "like",
  silheohada: "dislike", undonghada: "exercise", swida: "rest", tada: "ride",
  yeolda: "open", datda: "close", gidarida: "wait", nolda: "play / hang out",
  mandeulda: "make", keuda: "big", jakda: "small", nopda: "high", natda: "low",
  johta: "good", nappeuda: "bad", jaemiitda: "interesting", jaemieopda: "boring",
  yeppeuda: "pretty", bappeuda: "busy", haengbokhada: "happy", seulpeuda: "sad",
  deopda: "hot", chupda: "cold", tteutteuthada: "warm", siwonhada: "cool / refreshing",
  bissada: "expensive", ssada: "cheap", eoryeopda: "difficult", swipda: "easy",
  gakkapda: "near", meolda: "far", apeuda: "hurt / be ill", dareuda: "different"
};

const appRoot = document.getElementById("app");

const uiText = {
  ru: {
    siteTitle: "Тренировка соединения корейских грамматик",
    loading: "Загрузка...",
    langLabel: "EN",
    participantCode: "Код участника",
    participantIntro: "Перед началом тренировки введите код участника.",
    codeLabel: "Код",
    codePlaceholder: "Например: 101",
    start: "Начать",
    chooseTraining: "Как будем тренироваться?",
    selfPath: "Своя траектория",
    selfPractice: "Своя тренировка",
    selfPracticeIntro: "Выберите грамматики, соединения которых хотите потренировать.",
    open: "Открыть",
    quickStart: "Быстрый старт",
    freePractice: "Свободная тренировка",
    freePracticeIntro: "Выберите, хотите потренировать цепочки из 2 или из 3-4 грамматик.",
    chooseGrammars: "Выберите от 2 до 4 грамматик, сочетания которых хотите потренировать.",
    patternLegend: "V — глагол, A — прилагательное.",
    selectedNow: "Сейчас выбрано: {count}",
    backHome: "На главную",
    backToStartPage: "На главное меню",
    startTraining: "Начать тренировку",
    chooseDifficulty: "Выберите уровень сложности, и приложение само подберет цепочку грамматик.",
    startShort: "Начать",
    chooseShort: "Выбрать",
    hardDescription: "3-4 грамматики.",
    easyDescription: "2 грамматики.",
    notConnectable: "Эти грамматики не соединяются.",
    chooseOtherGrammars: "Выбрать другие грамматики",
    tryConnect: "Соедините выбранные грамматики с этим словом в правильном порядке. Впишите только получившуюся форму слова, а не полное предложение.",
    exercise: "Упражнение",
    ofTotal: "{current} из {total}",
    word: "Слово",
    exerciseGrammar: "Грамматики",
    situation: "Ситуация:",
    situationLoading: "Подбираем ситуацию для этого упражнения...",
    situationUnavailable: "Не удалось подготовить ситуацию. Попробуйте ещё раз.",
    retrySituation: "Повторить",
    answerPlaceholder: "Введите свой ответ",
    hideHint: "Скрыть подсказку",
    hint: "Подсказка",
    skipWord: "Пропустить слово",
    check: "Проверить",
    result: "Результат",
    correct: "Верно",
    yourAnswer: "Ваш ответ:",
    correctAnswer: "Правильный ответ:",
    tryAgainHelper: "Попробуйте еще раз. Если захотите, можно открыть подсказку или пропустить это слово.",
    hideWhy: "Скрыть объяснение",
    whySo: "Почему так?",
    example: "Пример",
    tryAgain: "Попробовать еще раз",
    next: "Дальше",
    finishChain: "Завершить цепочку",
    finishSession: "Завершить сессию",
    startNewSession: "Начать новую сессию",
    sessionExpiredText: "Перерыв длился 15 минут, поэтому сессия завершена автоматически. Время отсутствия не включено во время занятий.",
    sessionCompletedTitle: "Сессия завершена",
    sessionCompletedText: "Спасибо. Все данные этой учебной сессии сохранены. Теперь можно закрыть эту страницу.",
    newExercise: "Новое упражнение",
    enterParticipantCode: "Введите код участника.",
    minGrammarAlert: "Пожалуйста, выберите минимум {count} грамматики.",
    chainCompleted: "Цепочка завершена",
    summaryGoodJob: "Хорошая работа. Можно перейти к следующей цепочке или повторить эту же еще раз.",
    chain: "Цепочка",
    totalWords: "Всего слов",
    skipped: "Пропущено",
    repeatChain: "Повторить эту цепочку",
    chooseAnotherChain: "Выбрать другую цепочку",
    mistakesTitle: "Мои ошибки",
    mistakesIntro: "Здесь собираются последние ответы, которые стоит повторить еще раз.",
    mistakesEmpty: "Пока здесь пусто. Когда в тренировке появятся ошибки, они отобразятся на этом экране.",
    reviewKicker: "Повторение",
    mistakesCardText: "Откройте список ответов, к которым хотите вернуться позже.",
    taskDifficultyTitle: "Оценка задания",
    taskDifficultyQuestion: "Насколько сложным было это задание?",
    taskLabel: "Задание:",
    difficultyHelper: "Выберите число от 1 до 7, где 1 = очень легко, а 7 = очень сложно.",
    difficultyEasy: "1 = очень легко",
    difficultyHard: "7 = очень сложно",
    taskDifficultyAria: "Оценка сложности задания",
    incorrectRetry: "Порядок верный, но сама форма собрана с ошибкой.",
    missingYoRetry: "Цепочка собрана правильно, но ответ дан без вежливого окончания -요.",
    requestError: "Ошибка запроса.",
    retryError: "Произошла ошибка. Попробуйте еще раз."
  },
  en: {
    siteTitle: "Korean Grammar Chaining Trainer",
    loading: "Loading...",
    langLabel: "RU",
    participantCode: "Participant code",
    participantIntro: "Enter the participant code before starting the practice session.",
    codeLabel: "Code",
    codePlaceholder: "For example: 101",
    easyLevel: "Easier",
    hardLevel: "More challenging",
    start: "Start",
    chooseTraining: "How would you like to practice?",
    selfPath: "Custom path",
    selfPractice: "Custom practice",
    selfPracticeIntro: "Choose the grammar patterns you want to practice.",
    open: "Open",
    quickStart: "Quick start",
    freePractice: "Free practice",
    freePracticeIntro: "Choose whether you want to practice chains of 2 or 3-4 grammar patterns.",
    chooseGrammars: "Choose 2 to 4 grammar patterns whose combinations you want to practise.",
    patternLegend: "V — verb, A — adjective.",
    selectedNow: "Selected now: {count}",
    backHome: "Back to home",
    backToStartPage: "Back to main menu",
    startTraining: "Start practice",
    chooseDifficulty: "Choose the difficulty level and the app will prepare a grammar chain for you.",
    startShort: "Start",
    chooseShort: "Choose",
    hardDescription: "3-4 grammar patterns.",
    easyDescription: "2 grammar patterns.",
    notConnectable: "These grammar patterns do not connect.",
    chooseOtherGrammars: "Choose other grammar patterns",
    tryConnect: "Combine the selected grammar patterns with this word in the correct order. Enter only the completed word form, not a full sentence.",
    exercise: "Exercise",
    ofTotal: "{current} of {total}",
    word: "Word",
    exerciseGrammar: "Grammar",
    situation: "Situation:",
    situationLoading: "Preparing a situation for this exercise...",
    situationUnavailable: "The situation could not be prepared. Please try again.",
    retrySituation: "Try again",
    answerPlaceholder: "Enter your answer",
    hideHint: "Hide hint",
    hint: "Hint",
    skipWord: "Skip word",
    check: "Check",
    result: "Result",
    correct: "Correct",
    yourAnswer: "Your answer:",
    correctAnswer: "Correct answer:",
    tryAgainHelper: "Try again. If you want, you can open the hint or skip this word.",
    hideWhy: "Hide explanation",
    whySo: "Why?",
    example: "Example",
    tryAgain: "Try again",
    next: "Next",
    finishChain: "Finish chain",
    finishSession: "Finish session",
    startNewSession: "Start a new session",
    sessionExpiredText: "The session ended automatically after a 15-minute break. Time away was not included in your study time.",
    sessionCompletedTitle: "Session completed",
    sessionCompletedText: "Thank you. The data for this learning session have been saved. You may now close this page.",
    newExercise: "New exercise",
    enterParticipantCode: "Enter the participant code.",
    minGrammarAlert: "Please choose at least {count} grammar patterns.",
    chainCompleted: "Chain completed",
    summaryGoodJob: "Good job. You can move to the next chain or repeat this one again.",
    chain: "Chain",
    totalWords: "Total words",
    skipped: "Skipped",
    repeatChain: "Repeat this chain",
    chooseAnotherChain: "Choose another chain",
    mistakesTitle: "My mistakes",
    mistakesIntro: "This screen keeps the latest answers that are worth reviewing again.",
    mistakesEmpty: "Nothing is here yet. When mistakes appear during practice, they will show up on this screen.",
    reviewKicker: "Review",
    mistakesCardText: "Open the list of answers you may want to revisit later.",
    taskDifficultyTitle: "Task rating",
    taskDifficultyQuestion: "How difficult was this task?",
    taskLabel: "Task:",
    difficultyHelper: "Choose a number from 1 to 7, where 1 = very easy and 7 = very difficult.",
    difficultyEasy: "1 = very easy",
    difficultyHard: "7 = very difficult",
    taskDifficultyAria: "Task difficulty rating",
    incorrectRetry: "The order is correct, but the form itself is built incorrectly.",
    missingYoRetry: "The chain is correct, but the answer is missing the polite ending -yo.",
    requestError: "Request failed.",
    retryError: "Something went wrong. Please try again."
  }
};

function t(key, params = {}) {
  const pack = uiText[state.currentLanguage] || uiText.ru;
  const template = pack[key] ?? uiText.ru[key] ?? key;
  return String(template).replace(/\{(\w+)\}/g, (_, token) => {
    return params[token] == null ? "" : String(params[token]);
  });
}

function getTaskText(taskId) {
  const task = TASK_TEXT[taskId];
  if (!task) {
    return taskId;
  }

  return state.currentLanguage === "ru" ? task.ru : task.en;
}

function renderLanguageToggle() {
  return `<button class="ghost-btn language-toggle" data-action="toggle-language">${t("langLabel")}</button>`;
}

function setView(view) {
  state.currentView = view;
  document.body.dataset.view = view;
  queueMicrotask(() => practiceTracker?.persist());
}

function updateDocumentLanguage() {
  const title = t("siteTitle");
  document.documentElement.lang = state.currentLanguage;
  document.title = title;

  const heading = document.getElementById("appTitle");
  if (heading) {
    heading.textContent = title;
  }

  const loading = document.getElementById("loadingText");
  if (loading) {
    loading.textContent = t("loading");
  }
}

function refreshCurrentView() {
  window.localStorage?.setItem("gramchain_lang", state.currentLanguage);
  updateDocumentLanguage();

  if (state.pendingTaskEvaluation) {
    renderTaskDifficultyPrompt();
    return;
  }

  switch (state.currentView) {
    case "participant_start":
      renderParticipantStart();
      return;
    case "home":
      renderHome();
      return;
    case "self_selection":
      renderSelfSelection();
      return;
    case "free_selection":
      renderFreeSelection();
      return;
    case "exercise":
      renderExercise();
      return;
    case "result":
      renderResult();
      return;
    case "summary":
      renderCompletionSummary();
      return;
    case "session_completed":
      renderSessionCompleted();
      return;
    case "mistakes":
      renderMistakesScreen();
      return;
    default:
      renderParticipantStart();
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderHighlightedTranslation(text, target, grammarIds = []) {
  const translation = String(text || "");
  const fragment = String(target || "").trim();
  const index = fragment ? translation.indexOf(fragment) : -1;

  if (index === -1) {
    return escapeHtml(translation);
  }

  const ranges = [{ start: index, end: index + fragment.length }];
  const connectorPatterns = [];
  if (grammarIds.includes("jiman")) {
    connectorPatterns.push(/(^|[\s,.;:!?—–])(но|однако|зато|хотя|а|but|although|though|however)(?=$|[\s,.;:!?—–])/giu);
  }
  if (grammarIds.includes("aseo_eoseo")) {
    connectorPatterns.push(/(^|[\s,.;:!?—–])(потому что|поэтому|так что|так как|поскольку|из-за того, что|из-за|вследствие|because of|because|therefore|as a result|so(?=\s+(?:I|you|he|she|it|we|they|the|a|an|my|your|our|his|her|their|this|there|please|let)\b))(?=$|[\s,.;:!?—–])/giu);
  }
  // A target can cover only the predicate; also mark the word that expresses
  // the selected grammatical connection, without highlighting intervening text.
  for (const markers of connectorPatterns) {
    const candidates = [...translation.matchAll(markers)].map((match) => ({
      start: match.index + match[1].length,
      end: match.index + match[1].length + match[2].length
    }));
    const alreadyIncluded = candidates.some((candidate) => ranges.some((range) => candidate.start >= range.start && candidate.end <= range.end));
    if (!alreadyIncluded) {
      const nearby = candidates.map((range) => ({ ...range, distance: Math.max(0, index - range.end, range.start - index - fragment.length) }))
        .sort((a, b) => a.distance - b.distance)[0];
      if (nearby && nearby.distance <= 160) ranges.push(nearby);
    }
  }
  ranges.sort((a, b) => a.start - b.start);
  const merged = [];
  for (const range of ranges) {
    const previous = merged[merged.length - 1];
    if (previous && range.start <= previous.end) previous.end = Math.max(previous.end, range.end);
    else merged.push({ ...range });
  }
  let rendered = "";
  let cursor = 0;
  for (const range of merged) {
    rendered += escapeHtml(translation.slice(cursor, range.start));
    rendered += `<span class="translation-target">${escapeHtml(translation.slice(range.start, range.end))}</span>`;
    cursor = range.end;
  }
  return rendered + escapeHtml(translation.slice(cursor));
}

function getMistakesStorageKey(participantCode) {
  const normalized = String(participantCode || "").trim();
  return normalized ? `${MISTAKES_STORAGE_PREFIX}${normalized}` : null;
}

function loadMistakeHistory(participantCode) {
  const key = getMistakesStorageKey(participantCode);
  if (!key) {
    state.mistakeHistory = [];
    return;
  }

  try {
    const raw = window.localStorage?.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    state.mistakeHistory = Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    state.mistakeHistory = [];
  }
}

function persistMistakeHistory() {
  const key = getMistakesStorageKey(state.participantCode);
  if (!key) {
    return;
  }

  try {
    window.localStorage?.setItem(key, JSON.stringify(state.mistakeHistory));
  } catch (error) {
    // Ignore storage quota or browser privacy errors and keep the in-memory list.
  }
}

function buildTypoHighlightHtml(submittedAnswer, correctAnswer) {
  const submittedChars = Array.from(String(submittedAnswer ?? ""));
  const correctChars = Array.from(String(correctAnswer ?? ""));
  const maxLength = Math.max(submittedChars.length, correctChars.length);
  let html = "";

  for (let index = 0; index < maxLength; index += 1) {
    const submittedChar = submittedChars[index] ?? "";
    const correctChar = correctChars[index] ?? "";

    if (!submittedChar) {
      continue;
    }

    if (submittedChar === correctChar) {
      html += escapeHtml(submittedChar);
      continue;
    }

    html += `<span class="typo-char">${escapeHtml(submittedChar)}</span>`;
  }

  return html;
}

function getCurrentExercise() {
  return state.currentSession?.exercises?.[state.currentExerciseIndex] ?? null;
}

function getExerciseKey(exercise = getCurrentExercise(), index = state.currentExerciseIndex) {
  if (!exercise) {
    return `${index}:missing`;
  }

  return `${index}:${exercise.word?.id || "word"}:${(exercise.resolvedOrder || []).join("__")}`;
}

function createExerciseSetId() {
  if (window.crypto?.randomUUID) {
    return window.crypto.randomUUID();
  }

  return `set_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function getCurrentAttemptCount() {
  return state.attemptCounts[getExerciseKey()] || 0;
}

function getCurrentOutcome() {
  return state.exerciseOutcomes[getExerciseKey()] || null;
}

function setCurrentOutcome(outcome) {
  state.exerciseOutcomes[getExerciseKey()] = outcome;
}

function getSessionSummary() {
  const outcomes = Object.values(state.exerciseOutcomes);

  return {
    total: state.currentSession?.exercises?.length || 0,
    correctFirstTry: outcomes.filter((item) => item?.status === "correct_first_try").length,
    solvedAfterRetry: outcomes.filter((item) => item?.status === "correct_after_retry").length,
    skipped: outcomes.filter((item) => item?.status === "skipped").length
  };
}

function getGrammarLabel(grammarId) {
  const grammar = state.options?.selfPractice?.grammars?.find((item) => item.id === grammarId);
  return grammar?.label || grammarId;
}

function getWordMeaning(word) {
  if (state.currentLanguage === "en") {
    return WORD_MEANINGS_EN[word?.id] || word?.meaningEn || "";
  }

  return word?.meaningRu || "";
}

function getExampleTranslation(example) {
  return state.currentLanguage === "en"
    ? example?.meaningEn || ""
    : example?.meaningRu || "";
}

function getExampleTranslationTarget(example) {
  return state.currentLanguage === "en"
    ? example?.targetEn || ""
    : example?.targetRu || "";
}

function getParticipantBadgeHtml() {
  if (!state.participantCode) {
    return "";
  }

  return `<div class="participant-badge">${t("participantCode")}: ${escapeHtml(state.participantCode)}</div>`;
}

function normalizeAnswerText(value) {
  return String(value ?? "").replace(/\s+/g, "").trim();
}

function isMissingPoliteYo(submittedAnswer, correctAnswer) {
  const normalizedSubmitted = normalizeAnswerText(submittedAnswer);
  const normalizedCorrect = normalizeAnswerText(correctAnswer);

  if (!normalizedSubmitted || !normalizedCorrect || !normalizedCorrect.endsWith("요")) {
    return false;
  }

  return `${normalizedSubmitted}요` === normalizedCorrect;
}

function getResultMessage(result, submittedAnswer = "") {
  if (!result || result.ok === true) {
    return "";
  }

  if (!String(submittedAnswer).trim()) {
    return "";
  }

  if (result.errorType === "not_connectable") {
    return t("notConnectable");
  }

  if (result.errorType === "wrong_order") {
    return state.currentLanguage === "en"
      ? "These grammar patterns can connect, but the order should be different."
      : "Грамматики соединяются, но порядок должен быть другим.";
  }

  if (result.errorType === "wrong_form") {
    const correctAnswer = result.correctAnswer || getCurrentExercise()?.correctAnswer || "";
    if (isMissingPoliteYo(submittedAnswer, correctAnswer)) {
      return t("missingYoRetry");
    }
    return t("incorrectRetry");
  }

  return "";
}

function getHintHtml(exercise) {
  if (!exercise?.resolvedOrder?.length) {
    return "";
  }

  const orderText = exercise.resolvedOrder.map(getGrammarLabel).join(" -> ");

  return `
    <div class="hint-card">
      <div><strong>${state.currentLanguage === "en" ? "Order" : "Порядок"}:</strong> ${escapeHtml(orderText)}</div>
    </div>
  `;
}

function getPoliteInstruction(exercise) {
  if (!exercise?.correctAnswer) {
    return "";
  }

  const endsWithYo = exercise.correctAnswer.endsWith("요");
  // The first word of a chain gets the full instruction; later words only the ending.
  if (state.currentExerciseIndex === 0) {
    if (state.currentLanguage === "en") {
      return `Enter only the completed word form with the grammar patterns, not a full sentence.${endsWithYo ? " Use the 아요/어요 form." : ""}`;
    }
    return `Введите только форму слова с грамматиками, не полное предложение.${endsWithYo ? " Используйте форму 아요/어요." : ""}`;
  }

  if (endsWithYo) {
    return state.currentLanguage === "en"
      ? "End the form with 아요/어요."
      : "Закончите форму на 아요/어요.";
  }

  return "";
}

function getExplanationText(result, exercise) {
  if (state.currentLanguage !== "en") {
    return result?.explanation?.why || "";
  }

  const order = (exercise?.resolvedOrder || []).map(getGrammarLabel).join(" -> ");
  return order
    ? `The grammar patterns are connected in this order: ${order}.`
    : "The grammar patterns are connected in the required order.";
}

function resetExerciseTiming() {
  state.exerciseStartedAt = null;
  state.exerciseLogKey = null;
}

function resetSessionUiState() {
  state.currentResult = null;
  state.currentExerciseIndex = 0;
  state.showHint = false;
  state.showWhy = false;
  state.lastSubmittedAnswer = "";
  state.draftAnswer = "";
  state.attemptCounts = {};
  state.exerciseOutcomes = {};
  state.pendingSkip = false;
  state.pendingTaskEvaluation = null;
  resetExerciseTiming();
}

function getExerciseLogPayload(exercise) {
  return {
    mode: state.currentMode,
    practiceSetId: state.currentExerciseSetId,
    exerciseKey: getExerciseKey(exercise),
    exerciseIndex: state.currentExerciseIndex + 1,
    totalExercises: state.currentSession?.totalExercises || state.currentSession?.exercises?.length || 0,
    wordId: exercise?.word?.id || null,
    wordLemma: exercise?.word?.lemma || null,
    selectedGrammarIds: exercise?.selectedGrammarIds || [],
    resolvedOrder: exercise?.resolvedOrder || []
  };
}

function startPracticeSession(session) {
  const startedAtMs = Date.now();
  const startedAtIso = new Date(startedAtMs).toISOString();

  state.practiceSession = {
    startedAtMs,
    startedAt: startedAtIso,
    completed: false
  };

  void practiceTracker.start(session || {
    sessionId: state.researchSessionId, participantCode: state.participantCode, startedAt: startedAtIso
  }, document.visibilityState !== "hidden");
}

async function finishPracticeSession() {
  const practiceSession = state.practiceSession;
  if (!practiceSession || practiceSession.completed) {
    return;
  }

  practiceSession.completed = true;
  await practiceTracker.finish("manual");
}

// Automatic error reports (event "client_error"). Limited to 5 per minute and
// one report per distinct message, so a loop cannot flood the database.
const errorReportState = { windowStart: 0, count: 0, seen: new Set() };

function reportClientError(kind, details = {}) {
  const now = Date.now();
  if (now - errorReportState.windowStart > 60000) {
    errorReportState.windowStart = now;
    errorReportState.count = 0;
  }
  const message = String(details.message || "").slice(0, 300);
  const key = `${kind}:${message}`;
  if (errorReportState.count >= 5 || errorReportState.seen.has(key) || errorReportState.seen.size > 200) {
    return;
  }
  errorReportState.count += 1;
  errorReportState.seen.add(key);
  void logResearchEvent("client_error", { kind, ...details, message });
}

function initializeErrorReporting() {
  window.addEventListener("error", (event) => {
    reportClientError("js_error", {
      message: event.message,
      source: String(event.filename || "").split("/").pop(),
      line: event.lineno,
      column: event.colno
    });
  });
  window.addEventListener("unhandledrejection", (event) => {
    reportClientError("unhandled_rejection", { message: event.reason?.message || String(event.reason) });
  });
}

async function api(path, method = "GET", body) {
  // Research logging calls are never reported, otherwise a failing log call would report itself.
  const reportable = !path.startsWith("/api/research/");
  let response;
  try {
    response = await fetch(path, {
      method,
      headers: {
        "Content-Type": "application/json"
      },
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (error) {
    if (reportable) reportClientError("api_network", { path, method, message: error.message });
    throw error;
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (reportable) reportClientError("api_error", { path, method, status: response.status, message: payload.message || "" });
    throw new Error(payload.message || t("requestError"));
  }

  return payload;
}

async function loadExerciseSituation(exercise) {
  const exerciseKey = getExerciseKey(exercise);
  if (!exerciseKey || state.exerciseContextKey === exerciseKey) {
    return;
  }

  state.exerciseContextKey = exerciseKey;
  state.exerciseExampleKey = null;
  state.exerciseExample = null;
  state.exerciseSituationRu = null;
  state.exerciseSituationTargetRu = null;
  state.exerciseSituationEn = null;
  state.exerciseSituationTargetEn = null;
  state.exerciseSituationStatus = "loading";

  try {
    const response = await api("/api/exercise/context", "POST", { exercise });
    if (state.exerciseContextKey !== exerciseKey) {
      return;
    }

    state.exerciseSituationRu = response?.situationRu || null;
    state.exerciseSituationTargetRu = response?.situationTargetRu || null;
    state.exerciseSituationEn = response?.situationEn || null;
    state.exerciseSituationTargetEn = response?.situationTargetEn || null;
    state.exerciseExampleKey = response?.example?.sentence ? exerciseKey : null;
    state.exerciseExample = response?.example || null;
    state.exerciseSituationStatus = response?.situationRu || response?.situationEn ? "ready" : "unavailable";
  } catch (error) {
    console.warn("Could not load exercise situation.", error);
    state.exerciseSituationStatus = "unavailable";
  }

  if (state.currentView === "exercise" && state.exerciseContextKey === exerciseKey) {
    renderExercise();
  }
}

async function logResearchEvent(eventType, payload = {}) {
  if (!state.researchSessionId || !state.participantCode) {
    return;
  }

  try {
    await api("/api/research/event", "POST", {
      sessionId: state.researchSessionId,
      participantCode: state.participantCode,
      eventType,
      // Every event records where it happened: the page and the app screen.
      payload: { page: window.location.pathname, view: state.currentView, ...payload }
    });
  } catch (error) {
    console.error("Research log error:", error);
  }
}

function startTask(taskId, label, extra = {}) {
  if (!USABILITY_TASKS_ENABLED || state.taskTimes[taskId] || state.completedTasks[taskId]) {
    return;
  }

  const startedAtMs = Date.now();
  const startedAtIso = new Date(startedAtMs).toISOString();
  state.taskTimes[taskId] = startedAtMs;

  void logResearchEvent("task_started", {
    taskId,
    label,
    status: "started",
    startedAt: startedAtIso,
    ...extra
  });
}

function completeTask(taskId, label, extra = {}) {
  if (!USABILITY_TASKS_ENABLED || state.completedTasks[taskId]) {
    return;
  }

  const startedAt = state.taskTimes[taskId];
  const durationMs = startedAt ? Date.now() - startedAt : null;
  const completedAtIso = new Date().toISOString();
  state.completedTasks[taskId] = true;

  void logResearchEvent("task_completed", {
    taskId,
    label,
    durationMs,
    status: "completed",
    startedAt: startedAt ? new Date(startedAt).toISOString() : "",
    completedAt: completedAtIso,
    ...extra
  });
}

function queueTaskDifficultyPrompt(taskId, label, nextScreen = "result") {
  if (!USABILITY_TASKS_ENABLED || !taskId || state.taskDifficultyRatings[taskId] != null) {
    return false;
  }

  state.pendingTaskEvaluation = {
    taskId,
    label,
    nextScreen
  };
  return true;
}

function shouldPromptTask2RatingBeforeFollowUp() {
  const result = state.currentResult?.checkResult;
  const submittedAnswer = state.lastSubmittedAnswer.trim();

  return state.currentMode === "self"
    && state.currentExerciseIndex === 0
    && result?.ok === false
    && !shouldRevealAnswer(result, submittedAnswer)
    && state.taskDifficultyRatings.task_2 == null;
}

function shouldTrackFirstSelfExercise() {
  return state.currentMode === "self" && state.currentExerciseIndex === 0;
}

function queuePostResultTaskRatings(nextScreen = "result") {
  if (!shouldTrackFirstSelfExercise() || state.currentView !== "result") {
    return false;
  }

  if (state.taskDifficultyRatings.task_2 == null) {
    return queueTaskDifficultyPrompt("task_2", getTaskText("task_2"), `post-result:${nextScreen}`);
  }

  if (state.taskDifficultyRatings.task_3 == null) {
    return queueTaskDifficultyPrompt("task_3", getTaskText("task_3"), nextScreen);
  }

  return false;
}

function finishTask3Review(nextScreen = "result") {
  if (!state.taskTimes.task_3) {
    return false;
  }

  if (!state.completedTasks.task_3) {
    completeTask("task_3", getTaskText("task_3"), {
      reviewCompleted: true
    });
  }

  if (state.taskDifficultyRatings.task_3 != null) {
    return false;
  }

  return queueTaskDifficultyPrompt(
    "task_3",
    getTaskText("task_3"),
    nextScreen
  );
}

function finishTask4Review(nextScreen = "home") {
  if (!state.taskTimes.task_4) {
    return false;
  }

  if (!state.completedTasks.task_4) {
    completeTask("task_4", getTaskText("task_4"), {
      reviewCompleted: true,
      totalMistakes: state.mistakeHistory.length
    });
  }

  if (state.taskDifficultyRatings.task_4 != null) {
    return false;
  }

  return queueTaskDifficultyPrompt(
    "task_4",
    getTaskText("task_4"),
    nextScreen
  );
}

function handleTaskPromptNextScreen(nextScreen = "result") {
  if (nextScreen === "home") {
    renderHome();
    return;
  }

  if (nextScreen === "exercise") {
    renderExercise();
    return;
  }

  if (nextScreen === "summary") {
    renderCompletionSummary();
    return;
  }

  if (nextScreen === "retry-current") {
    state.currentResult = null;
    state.showWhy = false;
    state.pendingSkip = false;
    void logResearchEvent("retry_requested", getExerciseLogPayload(getCurrentExercise()));
    renderExercise();
    return;
  }

  if (nextScreen === "skip-exercise") {
    void skipCurrentExercise();
    return;
  }

  if (nextScreen === "next-exercise") {
    goToNextExercise();
    return;
  }

  if (nextScreen === "finish-set") {
    void logResearchEvent("exercise_set_completed", {
      mode: state.currentMode,
      summary: getSessionSummary()
    });
    renderCompletionSummary();
    return;
  }

  renderResult();
}

function renderTaskDifficultyPrompt() {
  setView("task_difficulty");
  const pendingTask = state.pendingTaskEvaluation;
  if (!pendingTask) {
    renderResult();
    return;
  }

  const scaleButtons = Array.from({ length: 7 }, (_, index) => {
    const value = index + 1;
    return `<button class="ghost-btn difficulty-btn" data-action="rate-task-difficulty" data-rating="${value}"><span class="difficulty-number">${value}</span></button>`;
  }).join("");

  appRoot.innerHTML = `
    <section class="screen">
      <div class="screen-header">
        ${getParticipantBadgeHtml()}
        ${renderLanguageToggle()}
        <h2>${t("taskDifficultyTitle")}</h2>
        <p>${t("taskDifficultyQuestion")}</p>
      </div>

      <div class="result-box">
        <div class="result-meta"><strong>${t("taskLabel")}</strong> ${escapeHtml(getTaskText(pendingTask.taskId))}</div>
        <div class="helper">${t("difficultyHelper")}</div>
        <div class="difficulty-scale" role="group" aria-label="${t("taskDifficultyAria")}">
          ${scaleButtons}
        </div>
        <div class="difficulty-legend">
          <span>${t("difficultyEasy")}</span>
          <span>${t("difficultyHard")}</span>
        </div>
      </div>
    </section>
  `;
}

async function saveTaskDifficultyRating(rating) {
  const value = Number(rating);
  if (!Number.isInteger(value) || value < 1 || value > 7 || !state.pendingTaskEvaluation) {
    return;
  }

  const pendingTask = state.pendingTaskEvaluation;
  state.taskDifficultyRatings[pendingTask.taskId] = value;

  // The rating is sent in the background so the next screen opens immediately
  // (waiting for the server made this screen feel slow, and allowed double clicks).
  state.pendingTaskEvaluation = null;
  void logResearchEvent("task_difficulty_rated", {
    taskId: pendingTask.taskId,
    label: pendingTask.label,
    difficultyRating: value,
    difficultyScaleMin: 1,
    difficultyScaleMax: 7
  });

  if (String(pendingTask.nextScreen).startsWith("post-result:")) {
    const finalNextScreen = String(pendingTask.nextScreen).slice("post-result:".length) || "result";
    if (pendingTask.taskId === "task_2" && state.taskDifficultyRatings.task_3 == null) {
      queueTaskDifficultyPrompt("task_3", getTaskText("task_3"), finalNextScreen);
      renderTaskDifficultyPrompt();
      return;
    }
    handleTaskPromptNextScreen(finalNextScreen);
    return;
  }

  handleTaskPromptNextScreen(pendingTask.nextScreen);
}

function ensureExerciseShownLogged(exercise) {
  if (!exercise?.word?.id) {
    return;
  }

  const key = `${state.currentExerciseIndex}:${exercise.word.id}:${(exercise.resolvedOrder || []).join("__")}`;
  if (state.exerciseLogKey === key) {
    return;
  }

  state.exerciseStartedAt = Date.now();
  state.exerciseLogKey = key;
  void logResearchEvent("exercise_shown", getExerciseLogPayload(exercise));

}

function renderParticipantStart() {
  setView("participant_start");
  startTask("task_1", getTaskText("task_1"));

  appRoot.innerHTML = `
    <section class="screen participant-card">
      <div class="screen-header">
        ${renderLanguageToggle()}
        <h2>${t("participantCode")}</h2>
        <p>${t("participantIntro")}</p>
      </div>

      <div class="exercise-box participant-form">
        <label class="field-label" for="participantCode">${t("codeLabel")}</label>
        <input
          id="participantCode"
          class="code-input"
          type="text"
          maxlength="64"
          placeholder="${t("codePlaceholder")}"
          value="${escapeHtml(state.participantCode)}"
          autocomplete="off"
        />
        <div class="button-row">
          <button class="primary-btn" data-action="start-participant-session">${t("start")}</button>
          <a class="secondary-btn button-link button-link-strong" href="/speaking-test">${state.currentLanguage === "ru" ? "Устный тест" : "Speaking test"}</a>
        </div>
        <p class="subtle-inline-note">
          ${state.currentLanguage === "ru"
            ? "Для записи устных ответов перейдите в «Устный тест»."
            : "If you need the separate audio-recording page, open the speaking test."}
        </p>
      </div>
    </section>
  `;
}

function renderHome() {
  setView("home");
  appRoot.innerHTML = `
    <section class="screen">
      <div class="screen-header">
        ${getParticipantBadgeHtml()}
        ${renderLanguageToggle()}
        <h2>${t("chooseTraining")}</h2>
      </div>

      <div class="mode-grid">
        <article class="choice-card">
          <div class="card-kicker">${t("selfPath")}</div>
          <h3>${t("selfPractice")}</h3>
          <p>${t("selfPracticeIntro")}</p>
          <button class="primary-btn" data-action="open-self">${t("open")}</button>
        </article>

        <article class="choice-card">
          <div class="card-kicker">${t("quickStart")}</div>
          <h3>${t("freePractice")}</h3>
          <p>${t("freePracticeIntro")}</p>
          <button class="primary-btn" data-action="open-free">${t("open")}</button>
        </article>
      </div>

      <div class="button-row">
        <button class="ghost-btn" data-action="back-start">${t("backToStartPage")}</button>
        <button class="secondary-btn" data-action="finish-practice-session">${t("finishSession")}</button>
      </div>
      <p class="subtle-inline-note">${t("dailyGoalShort")}</p>
    </section>
  `;
}

const grammarMeaningsEn = {
  past_tense: "past tense",
  go_sipda: "want to do",
  neuryeogo_hada: "intend to do / plan to do",
  aseo_eoseo: "because / so",
  jiman: "but / although",
  eul_ttae: "when...",
  ji_anta: "not...",
  geot_gatda_adj: "it seems that...",
  geot_gatda_verb_present: "it seems that...",
  ajida_eojida: "become / get + adjective",
  myeon_eumyeon: "if..."
};

function getGrammarMeaning(grammar) {
  return state.currentLanguage === "en"
    ? grammar.meaningEn || grammarMeaningsEn[grammar.id] || grammar.meaning
    : grammar.meaning;
}

function renderSelfSelection() {
  setView("self_selection");
  const grammars = state.options.selfPractice.grammars
    .map((grammar) => {
      const checked = state.selectedGrammarIds.includes(grammar.id) ? "checked" : "";

      return `
        <article class="grammar-card">
          <label>
            <input type="checkbox" value="${grammar.id}" ${checked} />
            <div>
              <p class="grammar-title">${escapeHtml(grammar.label)}</p>
              <div class="grammar-meta">${escapeHtml(grammar.pattern)}</div>
              <div class="grammar-meta">${escapeHtml(getGrammarMeaning(grammar))}</div>
            </div>
          </label>
        </article>
      `;
    })
    .join("");

  appRoot.innerHTML = `
    <section class="screen">
      <div class="screen-header">
        ${getParticipantBadgeHtml()}
        ${renderLanguageToggle()}
        <h2>${t("selfPractice")}</h2>
        <p>${t("chooseGrammars")}</p>
        <div class="helper">${t("patternLegend")}</div>
      </div>

      <div class="grammar-grid">${grammars}</div>

      <div class="helper">${t("selectedNow", { count: state.selectedGrammarIds.length })}</div>

      <div class="button-row">
        <button class="ghost-btn" data-action="back-home">${t("backHome")}</button>
        <button class="primary-btn" data-action="start-self">${t("startTraining")}</button>
      </div>
    </section>
  `;

  appRoot.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
    checkbox.addEventListener("change", (event) => {
      const grammarId = event.target.value;

      if (event.target.checked) {
        if (state.selectedGrammarIds.length >= state.maxGrammarSelection) {
          event.target.checked = false;
          alert(state.currentLanguage === "en"
            ? `Choose no more than ${state.maxGrammarSelection} grammar patterns.`
            : `Выберите не больше ${state.maxGrammarSelection} грамматик.`);
          return;
        }
        state.selectedGrammarIds = [...state.selectedGrammarIds, grammarId];
      } else {
        state.selectedGrammarIds = state.selectedGrammarIds.filter((id) => id !== grammarId);
      }

      renderSelfSelection();
    });
  });
}

function renderFreeSelection() {
  const cards = state.options.freePractice.difficultyOptions
    .map((item) => {
      const descriptionText = item.id === "hard" ? "3-4 грамматики." : "2 грамматики.";

      return `
        <article class="choice-card">
          <h3>${escapeHtml(item.label)}</h3>
          <p>${escapeHtml(descriptionText)}</p>
          <button class="primary-btn" data-difficulty="${item.id}">Выбрать</button>
        </article>
      `;
    })
    .join("");

  return `
    <section class="screen-card">
      ${renderParticipantBadge()}
      <h2>Свободная тренировка</h2>
      <p>Выбери уровень сложности, и приложение само подберет цепочку грамматик.</p>
      <div class="choice-grid">${cards}</div>
      <button class="secondary-btn" data-route="home">На главную</button>
    </section>
  `;
}

renderFreeSelection = function renderFreeSelectionClean() {
  setView("free_selection");
  const cards = state.options.freePractice.difficultyOptions
    .map((item) => {
      const descriptionText = item.id === "hard" ? t("hardDescription") : t("easyDescription");

      const title = state.currentLanguage === "en"
        ? (item.id === "hard" ? t("hardLevel") : t("easyLevel"))
        : item.label;

      return `
        <article class="choice-card">
          <h3>${escapeHtml(title)}</h3>
          <p>${escapeHtml(descriptionText)}</p>
          <button class="primary-btn" data-difficulty="${item.id}">${t("startShort")}</button>
        </article>
      `;
    })
    .join("");

  appRoot.innerHTML = `
    <section class="screen">
      <div class="screen-header">
        ${getParticipantBadgeHtml()}
        ${renderLanguageToggle()}
        <h2>${t("freePractice")}</h2>
        <p>${t("freePracticeIntro")}</p>
      </div>

      <div class="difficulty-grid">${cards}</div>

      <div class="button-row">
        <button class="ghost-btn" data-action="back-home">${t("backHome")}</button>
      </div>
    </section>
  `;

  appRoot.querySelectorAll("[data-difficulty]").forEach((button) => {
    button.addEventListener("click", () => startFreeExercise(button.dataset.difficulty));
  });
};

function renderExercise() {
  const session = state.currentSession;
  const exercise = getCurrentExercise();

  if (!session?.ok) {
    const connectText = state.currentLanguage === "en" ? session?.messageEn : session?.message;
    const connectMessage = connectText && (state.currentLanguage === "en" || connectText !== "Эти грамматики не соединяются.")
      ? `<p>${escapeHtml(connectText)}</p>`
      : "";

    appRoot.innerHTML = `
      <section class="screen">
        <div class="screen-header">
          ${getParticipantBadgeHtml()}
          <h2>Эти грамматики не соединяются.</h2>
          ${connectMessage}
        </div>
        <div class="button-row">
          <button class="ghost-btn" data-action="back-home">На главную</button>
          <button class="secondary-btn" data-action="retry-mode">Выбрать другие грамматики</button>
        </div>
      </section>
    `;
    return;
  }

  ensureExerciseShownLogged(exercise);

  const modeLabel = state.currentMode === "free" ? "Свободная тренировка" : "Своя тренировка";
  const progress = `${state.currentExerciseIndex + 1} из ${session.totalExercises || session.exercises.length}`;
  const politeInstruction = getPoliteInstruction(exercise);

  appRoot.innerHTML = `
    <section class="screen">
      <div class="screen-header">
        ${getParticipantBadgeHtml()}
        <h2>${modeLabel}</h2>
        <p>Попробуйте соединить выбранные грамматики с этим словом и впишите ответ в нужной форме.</p>
      </div>

      <div class="exercise-box">
        <div class="result-meta"><strong>Упражнение:</strong> ${progress}</div>
        <div class="result-meta"><strong>Слово:</strong> ${escapeHtml(exercise.word.lemma)} (${escapeHtml(exercise.word.meaningRu)})</div>
        <div class="pill-row">
          ${exercise.selectedGrammarIds.map((id) => `<span class="pill">${escapeHtml(getGrammarLabel(id))}</span>`).join("")}
        </div>
        ${politeInstruction ? `<div class="helper"><strong>${escapeHtml(politeInstruction)}</strong></div>` : ""}
        <textarea id="answerBox" class="answer-box" placeholder="Введите свой ответ">${escapeHtml(state.draftAnswer)}</textarea>
        ${state.showHint ? getHintHtml(exercise) : ""}
      </div>

      <div class="button-row">
        <button class="ghost-btn" data-action="back-home">На главную</button>
        <button class="ghost-btn" data-action="toggle-hint">${state.showHint ? "Скрыть подсказку" : "Подсказка"}</button>
        <button class="primary-btn" data-action="check-answer">Проверить</button>
      </div>
    </section>
  `;
}

function renderResult() {
  const exercise = getCurrentExercise();
  const payload = state.currentResult;
  const result = payload?.checkResult;
  const example = payload?.example;
  const hasNext = state.currentExerciseIndex < (state.currentSession?.exercises?.length ?? 0) - 1;
  const submittedAnswer = state.lastSubmittedAnswer.trim();
  const resultMessage = getResultMessage(result, submittedAnswer);
  const explanationText = getExplanationText(result, exercise);
  const submittedAnswerClass = result?.ok === true
    ? "submitted-answer submitted-answer-correct"
    : "submitted-answer submitted-answer-wrong";

  appRoot.innerHTML = `
    <section class="screen">
      <div class="screen-header">
        ${getParticipantBadgeHtml()}
        <h2>Результат</h2>
      </div>

      <div class="result-box">
        ${result?.ok === true ? '<div class="status-ok">Правильно</div>' : ""}
        ${result?.ok === false && resultMessage ? `<div class="status-error">${escapeHtml(resultMessage)}</div>` : ""}
        ${
          submittedAnswer
            ? `<div><strong>Ваш ответ:</strong> <span class="${submittedAnswerClass}">${escapeHtml(submittedAnswer)}</span></div>`
            : ""
        }
        <div><strong>Правильный ответ:</strong> <span class="system-answer">${escapeHtml(result?.correctAnswer || exercise?.correctAnswer || "")}</span></div>

        ${
          example?.sentence
            ? `
              <div class="example-card">
                <strong>Пример</strong>
                <div>${escapeHtml(example.sentence)}</div>
                ${example.meaningRu ? `<div class="result-meta">${escapeHtml(example.meaningRu)}</div>` : ""}
              </div>
            `
            : ""
        }
      </div>

      <div class="button-row">
        <button class="ghost-btn" data-action="back-home">На главную</button>
        ${hasNext ? '<button class="primary-btn" data-action="next-exercise">Дальше</button>' : '<button class="secondary-btn" data-action="retry-mode">Новое упражнение</button>'}
      </div>
    </section>
  `;
}

async function startParticipantSession() {
  const input = document.getElementById("participantCode");
  const participantCode = input?.value?.trim() || "";

  if (!participantCode) {
    alert(t("enterParticipantCode"));
    return;
  }

  if (practiceTracker.record?.participantCode === participantCode && practiceTracker.resume()) {
    state.participantCode = participantCode;
    state.researchSessionId = practiceTracker.record.sessionId;
    renderHome();
    return;
  }
  if (practiceTracker.record && !practiceTracker.record.completed) await practiceTracker.finish("participant_changed");
  const payload = await api("/api/research/session/start", "POST", {
    participantCode
  });

  const codeEntryStartedAt = !state.completedTasks.task_1 ? state.taskTimes.task_1 : null;
  state.participantCode = payload.participantCode;
  state.researchSessionId = payload.sessionId;
  state.taskTimes = {};
  if (codeEntryStartedAt) state.taskTimes.task_1 = codeEntryStartedAt;
  state.completedTasks = {};
  state.taskDifficultyRatings = {};
  state.pendingTaskEvaluation = null;
  resetSessionUiState();
  startPracticeSession(payload);
  loadMistakeHistory(payload.participantCode);
  completeTask("task_1", getTaskText("task_1"), {
    participantCode: payload.participantCode
  });

  if (queueTaskDifficultyPrompt("task_1", getTaskText("task_1"), "home")) {
    renderTaskDifficultyPrompt();
    return;
  }

  renderHome();
}

async function startSelfExercise() {
  if (state.selectedGrammarIds.length < state.minGrammarSelection || state.selectedGrammarIds.length > state.maxGrammarSelection) {
    alert(state.currentLanguage === "en"
      ? `Choose from ${state.minGrammarSelection} to ${state.maxGrammarSelection} grammar patterns.`
      : `Выберите от ${state.minGrammarSelection} до ${state.maxGrammarSelection} грамматик.`);
    return;
  }

  state.currentMode = "self";
  state.currentResult = null;
  state.currentExerciseIndex = 0;
  state.showHint = false;
  state.lastSubmittedAnswer = "";
  state.draftAnswer = "";
  resetExerciseTiming();

  state.currentSession = await api("/api/exercise/self", "POST", {
    grammarIds: state.selectedGrammarIds
  });

  void startTask("task_2", getTaskText("task_2"), {
    selectedGrammarIds: state.selectedGrammarIds
  });

  void logResearchEvent("exercise_set_started", {
    mode: "self",
    selectedGrammarIds: state.selectedGrammarIds,
    totalExercises: state.currentSession?.totalExercises || 0
  });

  renderExercise();
}

async function startFreeExercise(difficulty) {
  state.currentMode = "free";
  state.currentResult = null;
  state.currentExerciseIndex = 0;
  state.showHint = false;
  state.lastSubmittedAnswer = "";
  state.draftAnswer = "";
  resetExerciseTiming();

  state.currentSession = await api("/api/exercise/free", "POST", { difficulty });

  void logResearchEvent("exercise_set_started", {
    mode: "free",
    difficulty,
    totalExercises: state.currentSession?.totalExercises || 0
  });

  renderExercise();
}

async function checkCurrentAnswer(answer) {
  const exercise = getCurrentExercise();
  const durationMs = state.exerciseStartedAt ? Date.now() - state.exerciseStartedAt : null;

  state.lastSubmittedAnswer = answer;
  state.draftAnswer = answer;
  state.currentResult = await api("/api/check", "POST", {
    exercise,
    answer
  });

  // The situation shown before answering and the feedback example must be one
  // identical generated sentence. Keep the object received for this exercise.
  if (state.exerciseExampleKey === exerciseKey && state.exerciseExample?.sentence) {
    state.currentResult.example = state.exerciseExample;
  }

  addMistakeRecord(exercise, answer, state.currentResult?.checkResult);

  void logResearchEvent("answer_submitted", {
    ...getExerciseLogPayload(exercise),
    answer,
    correctAnswer: state.currentResult?.checkResult?.correctAnswer || exercise?.correctAnswer || "",
    ok: state.currentResult?.checkResult?.ok === true,
    errorType: state.currentResult?.checkResult?.errorType || null,
    exampleBankId: state.currentResult?.example?.bankId || state.exerciseExample?.bankId || null,
    durationMs
  });

  if (state.currentMode === "self" && state.currentExerciseIndex === 0) {
    void completeTask("task_2", getTaskText("task_2"), {
      answerCorrect: state.currentResult?.checkResult?.ok === true
    });
  }

  if (state.currentMode === "self" && state.currentExerciseIndex === 1) {
    void completeTask(
      "task_3",
      getTaskText("task_3"),
      {
        answerCorrect: state.currentResult?.checkResult?.ok === true
      }
    );
  }

  if (
    state.currentMode === "self" &&
    state.currentExerciseIndex === (state.currentSession?.exercises?.length ?? 1) - 1
  ) {
  }

  renderResult();
}

function goToNextExercise() {
  if (!state.currentSession?.exercises?.length) {
    return;
  }

  if (state.currentExerciseIndex >= state.currentSession.exercises.length - 1) {
    return;
  }

  state.currentExerciseIndex += 1;
  state.currentResult = null;
  state.showHint = false;
  state.lastSubmittedAnswer = "";
  state.draftAnswer = "";
  resetExerciseTiming();
  renderExercise();
}

function shouldRevealAnswer(result, answer) {
  if (!result) {
    return false;
  }

  if (state.pendingSkip) {
    return true;
  }

  if (result.ok === true) {
    return true;
  }

  if (!String(answer ?? "").trim()) {
    return true;
  }

  return getCurrentAttemptCount() >= 2;
}

function renderCompletionSummary() {
  setView("summary");
  const exercise = getCurrentExercise();
  const selectedGrammarIds = exercise?.selectedGrammarIds || state.selectedGrammarIds || [];
  const summary = getSessionSummary();
  const orderText = selectedGrammarIds.map(getGrammarLabel).join(" -> ");
  const canFinishSession = Boolean(state.researchSessionId && !state.practiceSession?.completed);

  appRoot.innerHTML = `
    <section class="screen">
      <div class="screen-header">
        ${getParticipantBadgeHtml()}
        ${renderLanguageToggle()}
        <h2>${t("chainCompleted")}</h2>
        <p>${t("summaryGoodJob")}</p>
      </div>

      <div class="result-box">
        <div class="result-meta"><strong>${t("chain")}:</strong> ${escapeHtml(orderText)}</div>
        <div class="result-meta"><strong>${t("totalWords")}:</strong> ${summary.total}</div>
        <div class="result-meta"><strong>${t("skipped")}:</strong> ${summary.skipped}</div>
      </div>

      <div class="button-row">
        <button class="ghost-btn" data-action="back-home">${t("backHome")}</button>
        <button class="ghost-btn" data-action="retry-mode">${t("chooseOtherGrammars")}</button>
        <button class="secondary-btn" data-action="repeat-chain">${t("repeatChain")}</button>
        ${canFinishSession ? `<button class="primary-btn" data-action="finish-practice-session">${t("finishSession")}</button>` : ""}
      </div>
    </section>
  `;
}

function renderSessionCompleted() {
  setView("session_completed");
  appRoot.innerHTML = `
    <section class="screen">
      <div class="screen-header">
        ${getParticipantBadgeHtml()}
        ${renderLanguageToggle()}
        <h2>${t("sessionCompletedTitle")}</h2>
        <p>${t(practiceTracker?.record?.completionReason === "timeout" ? "sessionExpiredText" : "sessionCompletedText")}</p>
      </div>
      <div class="button-row"><button class="primary-btn" data-action="new-practice-session">${t("startNewSession")}</button></div>
    </section>
  `;
}

async function startSpecificChain(grammarIds) {
  state.currentMode = "self";
  state.currentDifficulty = null;
  resetSessionUiState();
  state.currentExerciseSetId = createExerciseSetId();

  state.currentSession = await api("/api/exercise/self", "POST", {
    grammarIds
  });

  void logResearchEvent("exercise_set_started", {
    mode: "repeat_chain",
    selectedGrammarIds: grammarIds,
    totalExercises: state.currentSession?.totalExercises || 0
  });

  renderExercise();
}

async function repeatCurrentChain() {
  const exercise = getCurrentExercise();
  const grammarIds = exercise?.selectedGrammarIds || state.currentSession?.selectedGrammarIds || [];

  if (!grammarIds.length) {
    return;
  }

  void logResearchEvent("repeat_chain_clicked", {
    selectedGrammarIds: grammarIds
  });

  await startSpecificChain(grammarIds);
}

async function skipCurrentExercise() {
  state.pendingSkip = true;
  void logResearchEvent("exercise_skipped", getExerciseLogPayload(getCurrentExercise()));
  await checkCurrentAnswer("");
}

function renderExerciseEnhanced() {
  setView("exercise");
  const session = state.currentSession;
  const exercise = getCurrentExercise();

  if (!session?.ok) {
    document.body.dataset.view = "exercise-unavailable";
    const connectText = state.currentLanguage === "en" ? session?.messageEn : session?.message;
    const connectMessage = connectText && (state.currentLanguage === "en" || connectText !== "Эти грамматики не соединяются.")
      ? `<p>${escapeHtml(connectText)}</p>`
      : "";

    appRoot.innerHTML = `
      <section class="screen">
        <div class="screen-header">
          ${getParticipantBadgeHtml()}
          ${renderLanguageToggle()}
          <h2>${t("notConnectable")}</h2>
          ${connectMessage}
        </div>
        <div class="button-row">
          <button class="ghost-btn" data-action="back-home">${t("backHome")}</button>
          <button class="secondary-btn" data-action="retry-mode">${t("chooseOtherGrammars")}</button>
        </div>
      </section>
    `;
    return;
  }

  // Task 2 ends when the first Custom-practice exercise is ready. Ask for
  // its rating before starting Task 3, so the two ratings never appear back-to-back.
  if (shouldTrackFirstSelfExercise() && !state.completedTasks.task_2) {
    completeTask("task_2", getTaskText("task_2"), {
      selectedGrammarIds: exercise?.selectedGrammarIds || state.selectedGrammarIds
    });

    if (queueTaskDifficultyPrompt("task_2", getTaskText("task_2"), "exercise")) {
      renderTaskDifficultyPrompt();
      return;
    }
  }

  if (shouldTrackFirstSelfExercise() && !state.taskTimes.task_3) {
    startTask("task_3", getTaskText("task_3"));
  }

  ensureExerciseShownLogged(exercise);

  if (
    state.currentMode === "free"
    && state.currentExerciseIndex === 0
    && state.taskTimes.task_5
    && !state.completedTasks.task_5
  ) {
    completeTask("task_5", getTaskText("task_5"), {
      difficulty: state.currentDifficulty,
      totalExercises: session.totalExercises || session.exercises.length
    });

    if (queueTaskDifficultyPrompt("task_5", getTaskText("task_5"), "exercise")) {
      renderTaskDifficultyPrompt();
      return;
    }
  }

  const modeLabel = state.currentMode === "free" ? t("freePractice") : t("selfPractice");
  const totalExercises = session.totalExercises || session.exercises.length;
  const progress = t("ofTotal", { current: state.currentExerciseIndex + 1, total: totalExercises });
  const progressPercent = Math.round(((state.currentExerciseIndex + 1) / totalExercises) * 100);
  const politeInstruction = getPoliteInstruction(exercise);
  const exerciseKey = getExerciseKey(exercise);
  if (state.exerciseContextKey !== exerciseKey) {
    void loadExerciseSituation(exercise);
  }
  const wordMeaning = getWordMeaning(exercise.word);
  const situation = state.exerciseContextKey === exerciseKey
    ? (state.currentLanguage === "en"
      ? state.exerciseSituationEn || state.exerciseSituationRu
      : state.exerciseSituationRu || state.exerciseSituationEn)
    : null;
  const situationTarget = state.exerciseContextKey === exerciseKey
    ? (state.currentLanguage === "en"
      ? state.exerciseSituationTargetEn || state.exerciseSituationTargetRu
      : state.exerciseSituationTargetRu || state.exerciseSituationTargetEn)
    : null;
  const situationStatus = state.exerciseContextKey === exerciseKey
    ? state.exerciseSituationStatus
    : "idle";

  appRoot.innerHTML = `
    <section class="screen">
      <div class="screen-header">
        ${getParticipantBadgeHtml()}
        ${renderLanguageToggle()}
        <h2>${modeLabel}</h2>
        <p>${t("tryConnectShort")}</p>
        <details class="more-info">
          <summary>${t("moreAboutTask")}</summary>
          <ul>${t("taskDetails").split("|").map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
        </details>
      </div>

      <div class="exercise-box">
        <div class="result-meta"><strong>${t("exercise")}:</strong> ${progress}</div>
        <div class="progress-track" aria-hidden="true"><div class="progress-fill" style="width: ${progressPercent}%"></div></div>
        <div class="exercise-focus">
          <section class="exercise-focus-card exercise-word-card" aria-labelledby="exerciseWordLabel">
            <h3 id="exerciseWordLabel" class="exercise-focus-label">${t("word")}</h3>
            <div class="exercise-word-text" lang="ko">${escapeHtml(exercise.word.lemma)}</div>
            ${wordMeaning ? `<div class="exercise-word-meaning">(${escapeHtml(wordMeaning)})</div>` : ""}
          </section>
          <section class="exercise-focus-card exercise-grammar-card" aria-labelledby="exerciseGrammarLabel">
            <h3 id="exerciseGrammarLabel" class="exercise-focus-label">${t("exerciseGrammar")}</h3>
            <ul class="exercise-grammar-list">
              ${exercise.selectedGrammarIds.map((id) => `<li class="exercise-grammar-item"><span class="exercise-grammar-text" lang="ko">${escapeHtml(getGrammarLabel(id))}</span></li>`).join("")}
            </ul>
          </section>
        </div>
        ${situation ? `<div class="hint-card exercise-situation"><strong>${t("situation")}</strong><div>${renderHighlightedTranslation(situation, situationTarget, exercise.selectedGrammarIds)}</div></div>` : ""}
        ${situationStatus === "loading" ? `<div class="hint-card exercise-situation"><strong>${t("situation")}</strong><div>${t("situationLoading")}</div></div>` : ""}
        ${situationStatus === "unavailable" ? `<div class="hint-card exercise-situation"><strong>${t("situation")}</strong><div>${t("situationUnavailable")}</div><button class="ghost-btn inline-action" data-action="retry-situation">${t("retrySituation")}</button></div>` : ""}
        ${politeInstruction ? `<div class="helper"><strong>${escapeHtml(politeInstruction)}</strong></div>` : ""}
        <textarea id="answerBox" class="answer-box" placeholder="${t("answerPlaceholder")}">${escapeHtml(state.draftAnswer)}</textarea>
        <button class="hint-toggle" data-action="toggle-hint" aria-expanded="${state.showHint}">💡 ${state.showHint ? t("hideHint") : t("hintOrder")}</button>
        ${state.showHint ? getHintHtml(exercise) : ""}
      </div>

      <div class="button-row">
        <button class="ghost-btn" data-action="back-home">${t("backHome")}</button>
        <button class="ghost-btn" data-action="skip-exercise">${t("skipWord")}</button>
        <button class="primary-btn" data-action="check-answer">${t("check")}</button>
      </div>
    </section>
  `;

}

function renderResultEnhanced() {
  setView("result");
  const exercise = getCurrentExercise();
  const payload = state.currentResult;
  const result = payload?.checkResult;
  const example = payload?.example;
  const hasNext = state.currentExerciseIndex < (state.currentSession?.exercises?.length ?? 0) - 1;
  const submittedAnswer = state.lastSubmittedAnswer.trim();
  const resultMessage = getResultMessage(result, submittedAnswer);
  const explanationText = getExplanationText(result, exercise);
  const submittedAnswerClass = result?.ok === true
    ? "submitted-answer submitted-answer-correct"
    : "submitted-answer submitted-answer-wrong";
  const revealAnswer = shouldRevealAnswer(result, submittedAnswer);
  const canShowWhy = revealAnswer && !!explanationText;
  const firstWrongAttempt = !revealAnswer && result?.ok === false;

  appRoot.innerHTML = `
    <section class="screen">
      <div class="screen-header">
        ${getParticipantBadgeHtml()}
        ${renderLanguageToggle()}
        <h2>${t("result")}</h2>
      </div>

      <div class="result-box">
        ${result?.ok === true ? `<div class="status-ok">${t("correct")}</div>` : ""}
        ${result?.ok === false && resultMessage ? `<div class="status-error">${escapeHtml(resultMessage)}</div>` : ""}
        ${submittedAnswer ? `<div><strong>${t("yourAnswer")}</strong> <span class="${submittedAnswerClass}">${escapeHtml(submittedAnswer)}</span></div>` : ""}
        <div><strong>${t("correctAnswer")}</strong> <span class="system-answer">${escapeHtml(result?.correctAnswer || exercise?.correctAnswer || "")}</span></div>
        ${!revealAnswer ? `<div class="helper">${t("tryAgainHelper")}</div>` : ""}
        ${canShowWhy ? `<button class="ghost-btn inline-action" data-action="toggle-why">${state.showWhy ? t("hideWhy") : t("whySo")}</button>` : ""}
        ${canShowWhy && state.showWhy ? `<div class="hint-card"><div>${escapeHtml(explanationText)}</div></div>` : ""}
        ${revealAnswer && example?.sentence ? `
              <div class="example-card">
                <strong>${t("example")}</strong>
                <div>${escapeHtml(example.sentence)}</div>
                ${getExampleTranslation(example) ? `<div class="result-meta">${renderHighlightedTranslation(getExampleTranslation(example), getExampleTranslationTarget(example), exercise.selectedGrammarIds)}</div>` : ""}
              </div>
            ` : ""}
        ${revealAnswer && exercise?.usageNote ? `<div class="hint-card"><div>${escapeHtml(state.currentLanguage === "en" ? exercise.usageNote.en : exercise.usageNote.ru)}</div></div>` : ""}
      </div>

      <div class="button-row">
        <button class="ghost-btn" data-action="back-home">${t("backHome")}</button>
        ${firstWrongAttempt
            ? `<button class="ghost-btn" data-action="retry-current">${t("tryAgain")}</button><button class="secondary-btn" data-action="skip-exercise">${t("skipWord")}</button>`
            : hasNext
              ? `<button class="primary-btn" data-action="next-exercise">${t("next")}</button>`
              : `<button class="primary-btn" data-action="finish-set">${t("finishChain")}</button>`}
      </div>
    </section>
  `;
}

async function checkCurrentAnswerEnhanced(answer) {
  const exercise = getCurrentExercise();
  const durationMs = state.exerciseStartedAt ? Date.now() - state.exerciseStartedAt : null;
  const exerciseKey = getExerciseKey(exercise);
  const isEmptyAnswer = !String(answer ?? "").trim();

  state.lastSubmittedAnswer = answer;
  state.draftAnswer = answer;
  state.attemptCounts[exerciseKey] = (state.attemptCounts[exerciseKey] || 0) + 1;
  state.showWhy = false;
  state.currentResult = await api("/api/check", "POST", {
    exercise,
    answer
  });

  addMistakeRecord(exercise, answer, state.currentResult?.checkResult);

  void logResearchEvent("answer_submitted", {
    ...getExerciseLogPayload(exercise),
    answer,
    attemptNumber: state.attemptCounts[exerciseKey],
    skipped: state.pendingSkip === true || isEmptyAnswer,
    correctAnswer: state.currentResult?.checkResult?.correctAnswer || exercise?.correctAnswer || "",
    ok: state.currentResult?.checkResult?.ok === true,
    errorType: state.currentResult?.checkResult?.errorType || null,
    exampleBankId: state.currentResult?.example?.bankId || state.exerciseExample?.bankId || null,
    durationMs
  });

  const isCorrect = state.currentResult?.checkResult?.ok === true;
  let shouldAskTaskDifficulty = false;

  if (isCorrect) {
    setCurrentOutcome({
      status: state.attemptCounts[exerciseKey] === 1 ? "correct_first_try" : "correct_after_retry"
    });
  } else if (state.pendingSkip || isEmptyAnswer) {
    setCurrentOutcome({ status: "skipped" });
  }

  if (shouldTrackFirstSelfExercise() && !state.completedTasks.task_3) {
    completeTask("task_3", getTaskText("task_3"), {
      answerCorrect: isCorrect,
      feedbackShown: true
    });
  }

  state.pendingSkip = false;

  if (shouldAskTaskDifficulty) {
    renderTaskDifficultyPrompt();
    return;
  }

  renderResult();
}

function goToNextExerciseEnhanced() {
  if (!state.currentSession?.exercises?.length) {
    return;
  }

  if (state.currentExerciseIndex >= state.currentSession.exercises.length - 1) {
    renderCompletionSummary();
    return;
  }

  state.currentExerciseIndex += 1;
  state.currentResult = null;
  state.showHint = false;
  state.showWhy = false;
  state.lastSubmittedAnswer = "";
  state.draftAnswer = "";
  state.pendingSkip = false;
  resetExerciseTiming();
  renderExercise();
}

renderExercise = renderExerciseEnhanced;
renderResult = renderResultEnhanced;
checkCurrentAnswer = checkCurrentAnswerEnhanced;
goToNextExercise = goToNextExerciseEnhanced;

async function startSelfExerciseEnhanced() {
  if (state.selectedGrammarIds.length < state.minGrammarSelection || state.selectedGrammarIds.length > state.maxGrammarSelection) {
    alert(state.currentLanguage === "en"
      ? `Choose from ${state.minGrammarSelection} to ${state.maxGrammarSelection} grammar patterns.`
      : `Выберите от ${state.minGrammarSelection} до ${state.maxGrammarSelection} грамматик.`);
    return;
  }

  state.currentMode = "self";
  state.currentDifficulty = null;
  resetSessionUiState();
  state.currentExerciseSetId = createExerciseSetId();

  state.currentSession = await api("/api/exercise/self", "POST", {
    grammarIds: state.selectedGrammarIds
  });

  void startTask("task_2", getTaskText("task_2"), {
    selectedGrammarIds: state.selectedGrammarIds
  });

  void logResearchEvent("exercise_set_started", {
    mode: "self",
    selectedGrammarIds: state.selectedGrammarIds,
    totalExercises: state.currentSession?.totalExercises || 0
  });

  renderExercise();
}

async function startFreeExerciseEnhanced(difficulty) {
  state.currentMode = "free";
  state.currentDifficulty = difficulty;
  resetSessionUiState();
  state.currentExerciseSetId = createExerciseSetId();

  state.currentSession = await api("/api/exercise/free", "POST", { difficulty });

  void logResearchEvent("exercise_set_started", {
    mode: "free",
    difficulty,
    totalExercises: state.currentSession?.totalExercises || 0
  });

  renderExercise();
}

startSelfExercise = startSelfExerciseEnhanced;
startFreeExercise = startFreeExerciseEnhanced;

const renderExerciseWithChainSwitch = renderExercise;

renderExercise = function renderExerciseWithExtraChainButton() {
  renderExerciseWithChainSwitch();

  const buttonRow = appRoot.querySelector(".button-row");
  if (!buttonRow || buttonRow.querySelector('[data-action="retry-mode"]')) {
    return;
  }

  const backHomeButton = buttonRow.querySelector('[data-action="back-home"]');
  const retryButton = document.createElement("button");
  retryButton.className = "ghost-btn";
  retryButton.dataset.action = "retry-mode";
  retryButton.textContent = t("chooseAnotherChain");

  if (backHomeButton?.nextSibling) {
    buttonRow.insertBefore(retryButton, backHomeButton.nextSibling);
  } else {
    buttonRow.appendChild(retryButton);
  }
};

const renderExerciseWithChainButtonBase = renderExercise;

renderExercise = function renderExerciseWithAnswerGuard() {
  renderExerciseWithChainButtonBase();

  const answerBox = document.getElementById("answerBox");
  const checkButton = appRoot.querySelector('[data-action="check-answer"]');

  if (!answerBox || !checkButton) {
    return;
  }

  const syncCheckButton = () => {
    checkButton.disabled = !String(answerBox.value ?? "").trim();
  };

  syncCheckButton();
  answerBox.addEventListener("input", () => {
    state.draftAnswer = answerBox.value;
    practiceTracker?.persist();
    syncCheckButton();
  });
};

const renderResultWithTypoHighlightBase = renderResult;

renderResult = function renderResultWithTypoHighlight() {
  renderResultWithTypoHighlightBase();

  const payload = state.currentResult;
  const result = payload?.checkResult;
  const submittedAnswer = state.lastSubmittedAnswer.trim();
  const correctAnswer = result?.correctAnswer || getCurrentExercise()?.correctAnswer || "";

  if (!submittedAnswer || result?.ok === true) {
    return;
  }

  const userAnswerLabel = Array.from(appRoot.querySelectorAll(".result-box strong"))
    .find((node) => node.textContent?.includes(t("yourAnswer").replace(":", "")));
  const submittedAnswerNode = userAnswerLabel?.parentElement?.querySelector(".submitted-answer");

  if (!submittedAnswerNode) {
    return;
  }

  submittedAnswerNode.innerHTML = buildTypoHighlightHtml(submittedAnswer, correctAnswer);
};

function addMistakeRecord(exercise, answer, result) {
  if (!exercise || !result || result.ok === true) {
    return;
  }

  const trimmedAnswer = String(answer ?? "").trim();
  if (!trimmedAnswer) {
    return;
  }

  const record = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    loggedAt: new Date().toISOString(),
    wordId: exercise.word?.id || "",
    wordLemma: exercise.word?.lemma || "",
    wordMeaningRu: exercise.word?.meaningRu || "",
    grammarIds: exercise.selectedGrammarIds || [],
    grammarLabels: (exercise.selectedGrammarIds || []).map(getGrammarLabel),
    userAnswer: trimmedAnswer,
    correctAnswer: result.correctAnswer || exercise.correctAnswer || "",
    errorType: result.errorType || "wrong_form"
  };

  state.mistakeHistory.unshift(record);
  state.mistakeHistory = state.mistakeHistory.slice(0, MAX_MISTAKE_HISTORY);
  persistMistakeHistory();
}

function renderMistakesScreen() {
  setView("mistakes");
  const itemsHtml = state.mistakeHistory.length
    ? state.mistakeHistory
      .map((item) => {
        const wordMeaning = getWordMeaning({ id: item.wordId, meaningRu: item.wordMeaningRu });
        return `
        <article class="result-box">
          <div class="result-meta"><strong>${t("word")}:</strong> ${escapeHtml(item.wordLemma)}${wordMeaning ? ` (${escapeHtml(wordMeaning)})` : ""}</div>
          <div class="result-meta"><strong>${t("chain")}:</strong> ${escapeHtml(item.grammarLabels.join(" -> "))}</div>
          <div><strong>${t("yourAnswer")}</strong> <span class="submitted-answer submitted-answer-wrong">${escapeHtml(item.userAnswer)}</span></div>
          <div><strong>${t("correctAnswer")}</strong> <span class="system-answer">${escapeHtml(item.correctAnswer)}</span></div>
        </article>
      `;
      })
      .join("")
    : `
      <div class="result-box">
        <div class="result-meta">${t("mistakesEmpty")}</div>
      </div>
    `;

  appRoot.innerHTML = `
    <section class="screen">
      <div class="screen-header">
        ${getParticipantBadgeHtml()}
        ${renderLanguageToggle()}
        <h2>${t("mistakesTitle")}</h2>
        <p>${t("mistakesIntro")}</p>
        <p class="retention-note">${t("mistakesRetention", { max: MAX_MISTAKE_HISTORY })}</p>
      </div>

      <div class="stack-block">
        ${itemsHtml}
      </div>

      <div class="button-row">
        <button class="ghost-btn" data-action="back-home">${t("backHome")}</button>
      </div>
    </section>
  `;
}

const renderHomeBase = renderHome;

renderHome = function renderHomeWithMistakesButton() {
  renderHomeBase();

  const modeGrid = appRoot.querySelector(".mode-grid");
  if (!modeGrid) {
    return;
  }

  const card = document.createElement("article");
  card.className = "choice-card";
  card.innerHTML = `
    <div class="card-kicker">${t("reviewKicker")}</div>
    <h3>${t("mistakesTitle")}</h3>
    <p>${t("mistakesCardText")}</p>
    <button class="primary-btn" data-action="open-mistakes">${t("open")}</button>
  `;

  modeGrid.appendChild(card);

  if (
    state.completedTasks.task_1
    && !state.completedTasks.task_2
    && !state.taskTimes.task_2
  ) {
    startTask("task_2", getTaskText("task_2"));
  }

  if (
    state.completedTasks.task_4
    && !state.completedTasks.task_5
    && !state.taskTimes.task_5
  ) {
    startTask("task_5", getTaskText("task_5"));
  }
};

function bindGlobalActions() {
  appRoot.addEventListener("click", async (event) => {
    // closest(): a click on text inside a button (e.g. the number on a rating button)
    // must count as a click on the button itself.
    const actionElement = event.target.closest("[data-action]");
    const action = actionElement?.dataset.action;
    if (!action) {
      return;
    }
    if (state.practiceSession?.completed && !["new-practice-session", "start-participant-session", "toggle-language", "back-start"].includes(action)) return;

    try {
      if (action === "start-participant-session") {
        await startParticipantSession();
        return;
      }

      if (action === "finish-practice-session") {
        await finishPracticeSession();
        renderSessionCompleted();
        return;
      }

      if (action === "new-practice-session") {
        state.researchSessionId = null;
        state.taskTimes = {};
        state.completedTasks = {};
        state.taskDifficultyRatings = {};
        state.pendingTaskEvaluation = null;
        renderParticipantStart();
        return;
      }

      if (action === "open-self") {
        void logResearchEvent("opened_self_selection");
        renderSelfSelection();
        return;
      }

      if (action === "open-free") {
        void logResearchEvent("opened_free_selection");
        renderFreeSelection();
        return;
      }

      if (action === "open-mistakes") {
        startTask("task_4", getTaskText("task_4"));
        void logResearchEvent("opened_mistakes", { totalMistakes: state.mistakeHistory.length });
        renderMistakesScreen();
        return;
      }

      if (action === "rate-task-difficulty") {
        await saveTaskDifficultyRating(actionElement.dataset.rating);
        return;
      }

      if (action === "toggle-language") {
        state.currentLanguage = state.currentLanguage === "ru" ? "en" : "ru";
        void logResearchEvent("language_toggled", { language: state.currentLanguage, view: state.currentView });
        refreshCurrentView();
        return;
      }

      if (action === "back-home") {
        if (state.currentView === "mistakes" && finishTask4Review("home")) {
          renderTaskDifficultyPrompt();
          return;
        }

        if (state.currentView === "result" && queuePostResultTaskRatings("home")) {
          renderTaskDifficultyPrompt();
          return;
        }

        renderHome();
        return;
      }

      if (action === "back-start") {
        renderParticipantStart();
        return;
      }

      if (action === "start-self") {
        await startSelfExercise();
        return;
      }

      if (action === "retry-mode") {
        if (state.currentView === "result" && queuePostResultTaskRatings("home")) {
          renderTaskDifficultyPrompt();
          return;
        }

        state.currentResult = null;
        state.currentExerciseIndex = 0;
        state.showHint = false;
        state.showWhy = false;
        state.lastSubmittedAnswer = "";
        state.draftAnswer = "";
        state.pendingSkip = false;
        resetExerciseTiming();

        if (state.currentMode === "free") {
          renderFreeSelection();
        } else {
          renderSelfSelection();
        }
        return;
      }

      if (action === "toggle-hint") {
        state.draftAnswer = document.getElementById("answerBox")?.value || state.draftAnswer;
        state.showHint = !state.showHint;
        if (state.showHint) {
          void logResearchEvent("hint_opened", getExerciseLogPayload(getCurrentExercise()));
        }
        renderExercise();
        return;
      }

      if (action === "retry-situation") {
        state.exerciseContextKey = null;
        state.exerciseExampleKey = null;
        state.exerciseExample = null;
        state.exerciseSituationStatus = "idle";
        renderExercise();
        return;
      }

      if (action === "check-answer") {
        const answer = document.getElementById("answerBox")?.value || "";
        await checkCurrentAnswer(answer);
        return;
      }

      if (action === "skip-exercise") {
        if (queuePostResultTaskRatings("skip-exercise")) {
          renderTaskDifficultyPrompt();
          return;
        }
        await skipCurrentExercise();
        return;
      }

      if (action === "retry-current") {
        if (queuePostResultTaskRatings("retry-current")) {
          renderTaskDifficultyPrompt();
          return;
        }
        state.currentResult = null;
        state.showWhy = false;
        state.pendingSkip = false;
        void logResearchEvent("retry_requested", getExerciseLogPayload(getCurrentExercise()));
        renderExercise();
        return;
      }

      if (action === "toggle-why") {
        state.showWhy = !state.showWhy;
        if (state.showWhy) {
          void logResearchEvent("why_opened", getExerciseLogPayload(getCurrentExercise()));
        }
        renderResult();
        return;
      }

      if (action === "next-exercise") {
        if (queuePostResultTaskRatings("next-exercise")) {
          renderTaskDifficultyPrompt();
          return;
        }

        goToNextExercise();
        return;
      }

      if (action === "finish-set") {
        if (queuePostResultTaskRatings("finish-set")) {
          renderTaskDifficultyPrompt();
          return;
        }

        void logResearchEvent("exercise_set_completed", {
          mode: state.currentMode,
          summary: getSessionSummary()
        });
        renderCompletionSummary();
        return;
      }

      if (action === "repeat-chain") {
        await repeatCurrentChain();
      }
    } catch (error) {
      console.error(error);
      reportClientError("action_error", { message: error.message });
      alert(error.message || t("retryError"));
    }
  });
}

async function bootstrap() {
  initializeErrorReporting();
  initializePracticeTracking();
  bindGlobalActions();
  const payload = await api("/api/options");
  state.options = payload.options;
  state.minGrammarSelection = payload.constraints.minGrammarSelection;
  state.maxGrammarSelection = payload.constraints.maxGrammarSelection || 4;
  state.exercisesPerSet = payload.constraints.exercisesPerSet;
  const savedLanguage = window.localStorage?.getItem("gramchain_lang");
  if (savedLanguage === "en" || savedLanguage === "ru") {
    state.currentLanguage = savedLanguage;
  }
  updateDocumentLanguage();
  const savedPractice = practiceTracker.restore(document.visibilityState !== "hidden");
  if (savedPractice) {
    const saved = savedPractice.context || {};
    for (const key of Object.keys(state)) {
      if (key !== "options" && key !== "practiceSession" && key !== "mistakeHistory" && Object.hasOwn(saved, key)) state[key] = saved[key];
    }
    state.participantCode = savedPractice.participantCode;
    state.researchSessionId = savedPractice.sessionId;
    state.practiceSession = { startedAt: savedPractice.startedAt, completed: false };
    loadMistakeHistory(state.participantCode);
    if (["participant_start", "session_completed"].includes(state.currentView)) state.currentView = "home";
    if (state.currentView === "exercise" && state.exerciseSituationStatus === "loading") state.exerciseContextKey = null;
    refreshCurrentView();
    void practiceTracker.checkpoint();
    return;
  }
  renderParticipantStart();
}

bootstrap().catch((error) => {
  appRoot.innerHTML = `<div class="empty-state">${escapeHtml(error.message)}</div>`;
});
