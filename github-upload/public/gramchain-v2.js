// GramChain v2: changes after the usability evaluation (Stage 1).
// Loaded after gramchain-app.js and extends it the same way that file extends itself:
// it wraps the render functions and adds its own click handler for the new buttons.
//   - grammar selection: compatible grammars green, others grey with the reason;
//   - collapsible grammar notes (meaning, formation, examples);
//   - a worked example before the first practice;
//   - a review of earlier mistakes at the start of the next session;
//   - recording yourself saying the answer (kept in the browser only);
//   - a note on how long My mistakes keeps data.

Object.assign(uiText.ru, {
  tryConnectShort: "Соедините грамматики со словом и впишите только получившуюся форму.",
  moreAboutTask: "Подробнее о задании",
  taskDetails: "Присоединяйте грамматики к слову по одной, в правильном порядке.|Пишите только форму этого слова, а не всё предложение.|Ситуация на русском показывает смысл: выделенная часть соответствует нужной форме.|Если не помните порядок, нажмите «Подсказка: порядок» под полем ответа.",
  hintOrder: "Подсказка: порядок",
  dailyGoalShort: "Цель — не меньше 10 минут в день.",
  mistakesIntro: "Здесь собраны ответы с ошибками, к которым стоит вернуться.",
  mistakesRetention: "Ошибки хранятся только в этом браузере на этом устройстве, пока вы не очистите данные браузера. Показываются последние {max} ответов. На другом устройстве или в другом браузере список будет пустым.",
  mistakesEmpty: "Ошибок пока нет. Когда в тренировке будет ответ с ошибкой, он появится здесь.",
  chooseGrammarsV2: "Выберите от 2 до 4 грамматик. После первого выбора зелёным отмечены грамматики, которые можно к ней добавить, серым — которые нельзя (нажмите, чтобы узнать почему).",
  grammarInfo: "Подробнее",
  grammarRule: "Как образуется",
  grammarExamples: "Примеры",
  legendSelected: "выбрано",
  legendAvailable: "можно добавить",
  legendUnavailable: "нельзя добавить",
  whyUnavailable: "Почему нельзя",
  reasonGrammar: "Грамматическое ограничение",
  reasonNoExercises: "Нет упражнений в приложении",
  reasonMax: "Уже выбрано максимальное число грамматик ({max}). Снимите одну, чтобы выбрать другую.",
  selectionReady: "Эту цепочку можно тренировать.",
  selectionNeedMore: "Выберите ещё хотя бы одну грамматику.",
  tutorialTitle: "Как выполнять задание",
  tutorialIntro: "Короткий пример перед первой тренировкой.",
  tutorialStep1: "Вы видите слово и грамматики, которые нужно к нему присоединить.",
  tutorialStep2: "Ситуация на русском показывает смысл. Выделенная часть — то, что нужно сказать одной формой.",
  tutorialSituation: "Я хотел встретиться с другом, но был занят.",
  tutorialSituationTarget: "хотел встретиться",
  tutorialStep3: "Присоединяйте грамматики по одной, в правильном порядке:",
  tutorialStep4: "Впишите только получившуюся форму, без остальных слов предложения:",
  tutorialStep4Note: "Если форма заканчивает предложение, приложение попросит окончание 아요/어요, например 만나고 싶었어요.",
  tutorialStep5: "Не помните порядок? Нажмите «💡 Подсказка: порядок» под полем ответа. После проверки можно попробовать ещё раз.",
  tutorialMeaning: "встречаться",
  tutorialDone: "Понятно, начать",
  tutorialOpen: "Пример задания",
  reviewTitle: "Повторение ошибок",
  reviewBannerTitle: "Начните с повторения",
  reviewBannerText: "В прошлый раз были ошибки в цепочках: {chains}. Те же цепочки — с другими словами.",
  reviewStart: "Повторить ({count})",
  reviewSkip: "Не сейчас",
  reviewDone: "Повторение завершено",
  reviewDoneText: "Вы ещё раз потренировали цепочки, в которых раньше были ошибки.",
  speakTitle: "Послушайте и скажите вслух",
  speakText: "Послушайте правильный ответ, произнесите получившуюся форму сами и сравните. Запись остаётся только в вашем браузере и никуда не отправляется.",
  speakTextStage2: "Послушайте правильный ответ, произнесите получившуюся форму (можно весь пример) сами и сравните. Запись остаётся только в вашем браузере и никуда не отправляется.",
  listenAnswer: "🔊 Послушать ответ",
  listenSentence: "🔊 Послушать пример",
  listenNoVoice: "В этом браузере нет корейского голоса для озвучивания. Попробуйте Chrome или Edge.",
  speakStart: "🎤 Записать",
  speakStop: "⏹ Остановить",
  speakAgain: "🎤 Записать ещё раз",
  speakRecording: "Идёт запись…",
  speakNoMic: "Нет доступа к микрофону. Разрешите его в настройках браузера."
});

Object.assign(uiText.en, {
  tryConnectShort: "Combine the grammar patterns with the word and type only the resulting form.",
  moreAboutTask: "More about the task",
  taskDetails: "Attach the grammar patterns to the word one by one, in the correct order.|Type only the form of this word, not the whole sentence.|The situation shows the meaning: the highlighted part matches the form you need.|If you do not remember the order, press “Hint: order” under the answer box.",
  hintOrder: "Hint: order",
  dailyGoalShort: "Goal: at least 10 minutes a day.",
  mistakesIntro: "Answers with mistakes that are worth revisiting.",
  mistakesRetention: "Mistakes are stored only in this browser on this device until you clear the browser data. The last {max} answers are shown. On another device or browser the list will be empty.",
  mistakesEmpty: "No mistakes yet. When an answer has a mistake, it will appear here.",
  chooseGrammarsV2: "Choose 2 to 4 grammar patterns. After your first choice, green patterns can be added and grey ones cannot (tap to see why).",
  grammarInfo: "More",
  grammarRule: "Formation",
  grammarExamples: "Examples",
  legendSelected: "selected",
  legendAvailable: "can be added",
  legendUnavailable: "cannot be added",
  whyUnavailable: "Why not",
  reasonGrammar: "Grammatical restriction",
  reasonNoExercises: "No exercises in the app",
  reasonMax: "You have already chosen the maximum ({max}). Remove one to choose another.",
  selectionReady: "This chain can be practised.",
  selectionNeedMore: "Choose at least one more pattern.",
  tutorialTitle: "How to do the task",
  tutorialIntro: "A short example before your first practice.",
  tutorialStep1: "You see a word and the grammar patterns to attach to it.",
  tutorialStep2: "The situation shows the meaning. The highlighted part is what you say with one form.",
  tutorialSituation: "I wanted to meet a friend, but I was busy.",
  tutorialSituationTarget: "wanted to meet",
  tutorialStep3: "Attach the patterns one by one, in the correct order:",
  tutorialStep4: "Type only the resulting form, without the rest of the sentence:",
  tutorialStep4Note: "If the form ends the sentence, the app asks for the 아요/어요 ending, e.g. 만나고 싶었어요.",
  tutorialStep5: "Do not remember the order? Press “💡 Hint: order” under the answer box. After checking, you can try again.",
  tutorialMeaning: "meet",
  tutorialDone: "Got it, start",
  tutorialOpen: "Example task",
  reviewTitle: "Mistake review",
  reviewBannerTitle: "Start with a review",
  reviewBannerText: "Last time you made mistakes in these chains: {chains}. Same chains, different words.",
  reviewStart: "Review ({count})",
  reviewSkip: "Not now",
  reviewDone: "Review completed",
  reviewDoneText: "You practised again the chains in which you made mistakes earlier.",
  speakTitle: "Listen and say it aloud",
  speakText: "Listen to the correct answer, say the resulting form yourself and compare. The recording stays in your browser and is not sent anywhere.",
  speakTextStage2: "Listen to the correct answer, say the resulting form (or the whole example) yourself and compare. The recording stays in your browser and is not sent anywhere.",
  listenAnswer: "🔊 Listen to the answer",
  listenSentence: "🔊 Listen to the example",
  listenNoVoice: "This browser has no Korean voice for reading aloud. Try Chrome or Edge.",
  speakStart: "🎤 Record",
  speakStop: "⏹ Stop",
  speakAgain: "🎤 Record again",
  speakRecording: "Recording…",
  speakNoMic: "No microphone access. Allow it in the browser settings."
});

// ---------- grammar selection ----------

const v2 = {
  compat: null,
  compatLoading: false,
  explainId: null,
  reviewDismissedFor: null
};

function setKeyV2(ids) {
  return [...ids].sort().join("+");
}

async function loadCompatibility() {
  if (v2.compat || v2.compatLoading) return;
  v2.compatLoading = true;
  try {
    v2.compat = (await api("/api/compatibility")).sets || null;
  } catch (error) {
    console.warn("Compatibility map unavailable; the grammars are shown without colours.", error);
  }
  v2.compatLoading = false;
  if (state.currentView === "self_selection") renderSelfSelection();
}

// neutral | selected | ok | grammar | no_exercises | max
function getGrammarStatus(grammarId) {
  const selected = state.selectedGrammarIds;
  if (selected.includes(grammarId)) return { status: "selected" };
  if (!selected.length || !v2.compat) return { status: "neutral" };
  if (selected.length >= state.maxGrammarSelection) return { status: "max" };
  return v2.compat[setKeyV2([...selected, grammarId])] || { status: "neutral" };
}

function getSelectionStatus() {
  if (state.selectedGrammarIds.length < state.minGrammarSelection) return null;
  return v2.compat?.[setKeyV2(state.selectedGrammarIds)] || null;
}

function getUnavailableMessage(info) {
  if (info.status === "max") return t("reasonMax", { max: state.maxGrammarSelection });
  return state.currentLanguage === "en" ? info.messageEn : info.messageRu;
}

function renderGrammarInfo(grammarId) {
  const info = GRAMMAR_INFO[grammarId]?.[state.currentLanguage === "en" ? "en" : "ru"];
  if (!info) return "";
  return `
    <details class="grammar-info" data-grammar-id="${grammarId}">
      <summary>${t("grammarInfo")}</summary>
      <p>${escapeHtml(info.meaning)}</p>
      <p><strong>${t("grammarRule")}:</strong> ${escapeHtml(info.note ? `${info.rule} ${info.note}` : info.rule)}</p>
      <p><strong>${t("grammarExamples")}:</strong></p>
      <ul lang="ko">${info.examples.map((example) => `<li>${escapeHtml(example)}</li>`).join("")}</ul>
    </details>
  `;
}

function renderGrammarTile(grammar) {
  const info = getGrammarStatus(grammar.id);
  const unavailable = ["grammar", "no_exercises", "max"].includes(info.status);
  const stateClass = {
    selected: "is-selected",
    ok: "is-available",
    neutral: "",
    grammar: "is-unavailable",
    no_exercises: "is-unavailable",
    max: "is-unavailable"
  }[info.status] || "";
  const explanation = unavailable && v2.explainId === grammar.id
    ? `<div class="unavailable-reason" role="status">
        <strong>${info.status === "grammar" ? t("reasonGrammar") : info.status === "no_exercises" ? t("reasonNoExercises") : t("whyUnavailable")}</strong>
        <div>${escapeHtml(getUnavailableMessage(info))}</div>
      </div>`
    : "";

  return `
    <article class="grammar-tile ${stateClass}">
      <button type="button" class="grammar-toggle" data-v2-action="toggle-grammar" data-grammar-id="${grammar.id}"
        aria-pressed="${info.status === "selected"}" ${unavailable ? `aria-describedby="why-${grammar.id}"` : ""}>
        <span class="grammar-title" lang="ko">${escapeHtml(grammar.label)}</span>
        <span class="grammar-meta">${escapeHtml(grammar.pattern)}</span>
        <span class="grammar-meta">${escapeHtml(getGrammarMeaning(grammar))}</span>
        ${unavailable ? `<span class="grammar-why" id="why-${grammar.id}">ⓘ ${t("whyUnavailable")}</span>` : ""}
      </button>
      ${explanation}
      ${renderGrammarInfo(grammar.id)}
    </article>
  `;
}

renderSelfSelection = function renderSelfSelectionV2() {
  setView("self_selection");
  void loadCompatibility();
  const grammarGrid = state.options.selfPractice.grammars.map(renderGrammarTile).join("");

  const selection = getSelectionStatus();
  const count = state.selectedGrammarIds.length;
  let statusHtml = `<div class="helper">${t("selectedNow", { count })}</div>`;
  if (count >= 1 && count < state.minGrammarSelection) {
    statusHtml = `<div class="selection-status">${t("selectedNow", { count })}. ${t("selectionNeedMore")}</div>`;
  } else if (selection?.status === "ok") {
    statusHtml = `<div class="selection-status is-ok">✓ ${t("selectionReady")} <span lang="ko">${escapeHtml(state.selectedGrammarIds.map(getGrammarLabel).join(" + "))}</span></div>`;
  } else if (selection && selection.status !== "ok") {
    statusHtml = `<div class="selection-status is-error">${escapeHtml(getUnavailableMessage(selection))}</div>`;
  }
  const canStart = count >= state.minGrammarSelection && (!v2.compat || selection?.status === "ok");

  appRoot.innerHTML = `
    <section class="screen">
      <div class="screen-header">
        ${getParticipantBadgeHtml()}
        ${renderLanguageToggle()}
        <h2>${t("selfPractice")}</h2>
        <p>${t("chooseGrammarsV2")}</p>
        <div class="grammar-legend" aria-hidden="true">
          <span class="legend-chip is-selected">${t("legendSelected")}</span>
          <span class="legend-chip is-available">${t("legendAvailable")}</span>
          <span class="legend-chip is-unavailable">${t("legendUnavailable")}</span>
          <span class="helper">${t("patternLegend")}</span>
        </div>
      </div>

      <div class="grammar-grid">${grammarGrid}</div>

      <div class="selection-bar">
        ${statusHtml}
        <div class="button-row">
          <button class="ghost-btn" data-action="back-home">${t("backHome")}</button>
          <button class="primary-btn" data-action="start-self" ${canStart ? "" : "disabled"}>${t("startTraining")}</button>
        </div>
      </div>
    </section>
  `;
};

function toggleGrammarV2(grammarId) {
  const info = getGrammarStatus(grammarId);
  if (info.status === "selected") {
    state.selectedGrammarIds = state.selectedGrammarIds.filter((id) => id !== grammarId);
    v2.explainId = null;
    void logResearchEvent("grammar_deselected", { grammarId, selectedGrammarIds: state.selectedGrammarIds });
  } else if (["grammar", "no_exercises", "max"].includes(info.status)) {
    v2.explainId = v2.explainId === grammarId ? null : grammarId;
    if (v2.explainId) {
      void logResearchEvent("unavailable_grammar_clicked", {
        grammarId, reason: info.status, selectedGrammarIds: state.selectedGrammarIds
      });
    }
  } else {
    state.selectedGrammarIds = [...state.selectedGrammarIds, grammarId];
    v2.explainId = null;
    void logResearchEvent("grammar_selected", { grammarId, selectedGrammarIds: state.selectedGrammarIds });
  }
  practiceTracker?.persist();
  const scrollY = window.scrollY;
  renderSelfSelection();
  window.scrollTo(0, scrollY);
}

// ---------- hint: the order plus how each form is made ----------

// The hint names the grammars in the right order and adds the formation rule of each one,
// the same rules (from Korean Grammar in Use, grammar-info.js) as in "More" on the selection screen.
getHintHtml = function getHintHtmlV2(exercise) {
  const order = exercise?.resolvedOrder || [];
  if (!order.length) return "";
  const lang = state.currentLanguage === "en" ? "en" : "ru";
  const rules = order
    .map((grammarId) => {
      const info = GRAMMAR_INFO[grammarId]?.[lang];
      return [grammarId, info?.note ? `${info.rule} ${info.note}` : info?.rule];
    })
    .filter(([, rule]) => rule)
    .map(([grammarId, rule]) => `<li><span lang="ko">${escapeHtml(getGrammarLabel(grammarId))}</span>: ${escapeHtml(rule)}</li>`)
    .join("");
  return `
    <div class="hint-card">
      <div><strong>${lang === "en" ? "Order" : "Порядок"}:</strong> <span lang="ko">${escapeHtml(order.map(getGrammarLabel).join(" → "))}</span></div>
      ${rules ? `<div><strong>${lang === "en" ? "Formation" : "Как образуется"}:</strong></div><ul class="hint-rules">${rules}</ul>` : ""}
    </div>
  `;
};

// ---------- worked example ----------

function tutorialKey() {
  return `gramchain_tutorial_seen_${state.participantCode}`;
}

function isTutorialSeen() {
  try { return window.localStorage?.getItem(tutorialKey()) === "1"; } catch (_) { return false; }
}

function renderTutorial() {
  setView("tutorial");
  void logResearchEvent("tutorial_opened");
  const steps = [
    ["만나다", null],
    ["만나고 싶다", "-고 싶다"],
    ["만나고 싶었다", "-았/었-"],
    ["만나고 싶었지만", "-지만"]
  ];
  const chain = steps.map(([form, grammar], index) => `
    ${index ? '<li class="tutorial-chain-arrow" aria-hidden="true">→</li>' : ""}
    <li class="tutorial-chain-step">
      ${grammar ? `<span class="tutorial-chain-grammar" lang="ko">+ ${escapeHtml(grammar)}</span>` : ""}
      <span class="tutorial-chain-form ${index === steps.length - 1 ? "is-final" : ""}" lang="ko">${escapeHtml(form)}</span>
    </li>
  `).join("");

  appRoot.innerHTML = `
    <section class="screen">
      <div class="screen-header">
        ${getParticipantBadgeHtml()}
        ${renderLanguageToggle()}
        <h2>${t("tutorialTitle")}</h2>
        <p>${t("tutorialIntro")}</p>
      </div>

      <ol class="tutorial-steps">
        <li>
          <p>${t("tutorialStep1")}</p>
          <div class="exercise-focus">
            <section class="exercise-focus-card exercise-word-card">
              <h3 class="exercise-focus-label">${t("word")}</h3>
              <div class="exercise-word-text" lang="ko">만나다</div>
              <div class="exercise-word-meaning">(${t("tutorialMeaning")})</div>
            </section>
            <section class="exercise-focus-card exercise-grammar-card">
              <h3 class="exercise-focus-label">${t("exerciseGrammar")}</h3>
              <ul class="exercise-grammar-list" lang="ko">
                <li class="exercise-grammar-item">-고 싶다</li><li class="exercise-grammar-item">-았/었-</li><li class="exercise-grammar-item">-지만</li>
              </ul>
            </section>
          </div>
        </li>
        <li>
          <p>${t("tutorialStep2")}</p>
          <div class="hint-card exercise-situation"><strong>${t("situation")}</strong><div>${renderHighlightedTranslation(t("tutorialSituation"), t("tutorialSituationTarget"), ["jiman"])}</div></div>
        </li>
        <li>
          <p>${t("tutorialStep3")}</p>
          <ol class="tutorial-chain">${chain}</ol>
        </li>
        <li>
          <p>${t("tutorialStep4")}</p>
          <div class="tutorial-answer" lang="ko">만나고 싶었지만 <span class="status-ok">✓</span></div>
          <p class="helper">${t("tutorialStep4Note")}</p>
        </li>
        <li><p>${t("tutorialStep5")}</p></li>
      </ol>

      <div class="button-row">
        <button class="primary-btn" data-v2-action="tutorial-done">${t("tutorialDone")}</button>
      </div>
    </section>
  `;
}

// ---------- review of earlier mistakes ----------

function grammarIdsOfMistake(record) {
  if (Array.isArray(record.grammarIds) && record.grammarIds.length) return record.grammarIds;
  // Records saved by the first version have labels only.
  const grammars = state.options?.selfPractice?.grammars || [];
  const ids = (record.grammarLabels || []).map((label) => grammars.find((grammar) => grammar.label === label)?.id);
  return ids.every(Boolean) ? ids : [];
}

// Mistakes made before the current session and not reviewed yet, one entry per chain.
function getPendingReview() {
  const sessionStart = state.practiceSession?.startedAt;
  if (!sessionStart) return [];
  const chains = new Map();
  for (const record of state.mistakeHistory) {
    if (record.reviewedAt || !record.loggedAt || record.loggedAt >= sessionStart) continue;
    const grammarIds = grammarIdsOfMistake(record);
    if (grammarIds.length < 2) continue;
    const key = setKeyV2(grammarIds);
    const entry = chains.get(key) || { grammarIds, avoidWordIds: [], records: [] };
    if (record.wordId && !entry.avoidWordIds.includes(record.wordId)) entry.avoidWordIds.push(record.wordId);
    entry.records.push(record);
    chains.set(key, entry);
  }
  return [...chains.values()].slice(0, state.exercisesPerSet || 5);
}

function renderReviewBanner() {
  const pending = getPendingReview();
  if (!pending.length || v2.reviewDismissedFor === state.researchSessionId) return null;
  const banner = document.createElement("article");
  banner.className = "review-banner";
  const chains = pending.map((chain) => chain.grammarIds.map(getGrammarLabel).join(" + ")).join("; ");
  banner.innerHTML = `
    <div class="card-kicker">${t("reviewTitle")}</div>
    <h3>${t("reviewBannerTitle")}</h3>
    <p>${escapeHtml(t("reviewBannerText", { chains }))}</p>
    <div class="button-row">
      <button class="primary-btn" data-v2-action="start-review">${t("reviewStart", { count: pending.length })}</button>
      <button class="ghost-btn" data-v2-action="dismiss-review">${t("reviewSkip")}</button>
    </div>
  `;
  return banner;
}

async function startMistakeReview() {
  const pending = getPendingReview();
  if (!pending.length) return;
  const session = await api("/api/exercise/review", "POST", {
    chains: pending.map(({ grammarIds, avoidWordIds }) => ({ grammarIds, avoidWordIds }))
  });

  state.currentMode = "review";
  state.currentDifficulty = null;
  resetSessionUiState();
  state.currentExerciseSetId = createExerciseSetId();
  state.currentSession = session;

  const reviewedAt = new Date().toISOString();
  pending.forEach((chain) => chain.records.forEach((record) => { record.reviewedAt = reviewedAt; }));
  persistMistakeHistory();

  void logResearchEvent("exercise_set_started", {
    mode: "review",
    reviewChains: pending.map((chain) => chain.grammarIds),
    totalExercises: session?.totalExercises || 0
  });
  renderExercise();
}

// ---------- saying the answer aloud ----------

const speakRecorder = { key: null, status: "idle", url: null, recorder: null, stream: null, chunks: [], startedAt: 0, timer: null, error: "" };

function releaseSpeakRecording() {
  if (speakRecorder.url) URL.revokeObjectURL(speakRecorder.url);
  Object.assign(speakRecorder, { key: null, status: "idle", url: null, chunks: [], error: "" });
}

async function startSpeakRecording() {
  const key = getExerciseKey();
  releaseSpeakRecording();
  speakRecorder.key = key;
  try {
    speakRecorder.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (error) {
    speakRecorder.error = t("speakNoMic");
    renderResult();
    return;
  }
  speakRecorder.chunks = [];
  speakRecorder.recorder = new MediaRecorder(speakRecorder.stream);
  speakRecorder.recorder.ondataavailable = (event) => { if (event.data?.size) speakRecorder.chunks.push(event.data); };
  speakRecorder.recorder.onstop = () => {
    speakRecorder.stream?.getTracks().forEach((track) => track.stop());
    speakRecorder.stream = null;
    if (speakRecorder.key !== key) return;
    speakRecorder.url = URL.createObjectURL(new Blob(speakRecorder.chunks, { type: speakRecorder.recorder.mimeType || "audio/webm" }));
    speakRecorder.status = "done";
    void logResearchEvent("answer_spoken_recorded", {
      ...getExerciseLogPayload(getCurrentExercise()),
      recordingMs: Date.now() - speakRecorder.startedAt
    });
    if (state.currentView === "result") renderResult();
  };
  speakRecorder.recorder.start();
  speakRecorder.startedAt = Date.now();
  speakRecorder.status = "recording";
  // A single form takes a few seconds; stop by itself so the microphone is not left on.
  speakRecorder.timer = window.setTimeout(stopSpeakRecording, 15000);
  renderResult();
}

function stopSpeakRecording() {
  window.clearTimeout(speakRecorder.timer);
  if (speakRecorder.recorder?.state === "recording") speakRecorder.recorder.stop();
}

// The correct answer read by the browser's Korean voice, as a model to compare one's own recording with.
function getKoreanVoice() {
  return new Promise((resolve) => {
    const pick = () => speechSynthesis.getVoices().find((voice) => /^ko(-|_|$)/i.test(voice.lang)) || null;
    const voice = pick();
    if (voice || speechSynthesis.getVoices().length) { resolve(voice); return; }
    // Chrome fills the voice list asynchronously on first use.
    const done = () => { speechSynthesis.removeEventListener("voiceschanged", done); resolve(pick()); };
    speechSynthesis.addEventListener("voiceschanged", done);
    window.setTimeout(done, 1500);
  });
}

async function playModelAnswer(target) {
  const exercise = getCurrentExercise();
  const result = state.currentResult?.checkResult;
  const text = target === "sentence"
    ? (state.exerciseExampleKey === getExerciseKey(exercise) ? state.exerciseExample?.sentence : "")
    : (result?.correctAnswer || exercise?.correctAnswer || "");
  if (!text) return;
  const voice = await getKoreanVoice();
  if (!voice) {
    speakRecorder.error = t("listenNoVoice");
    renderResult();
    return;
  }
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.9;
  speechSynthesis.speak(utterance);
  void logResearchEvent("model_answer_played", { ...getExerciseLogPayload(exercise), target, voice: voice.name });
}

function renderSpeakPanel() {
  const exercise = getCurrentExercise();
  const result = state.currentResult?.checkResult;
  if (!exercise || !result || !shouldRevealAnswer(result, state.lastSubmittedAnswer.trim())) return null;
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return null;
  if (speakRecorder.key && speakRecorder.key !== getExerciseKey()) {
    stopSpeakRecording();
    releaseSpeakRecording();
  }
  const answer = result.correctAnswer || exercise.correctAnswer || "";
  const panel = document.createElement("div");
  panel.className = "speak-panel";
  const recording = speakRecorder.status === "recording";
  panel.innerHTML = `
    <strong>${t("speakTitle")}: <span lang="ko">${escapeHtml(answer)}</span></strong>
    <div class="helper">${t(state.practiceStage === 2 ? "speakTextStage2" : "speakText")}</div>
    ${speakRecorder.error ? `<div class="status-error">${escapeHtml(speakRecorder.error)}</div>` : ""}
    <div class="button-row">
      ${window.speechSynthesis ? `<button class="ghost-btn" data-v2-action="listen-answer">${t("listenAnswer")}</button>` : ""}
      ${window.speechSynthesis && state.practiceStage === 2 && state.exerciseExampleKey === getExerciseKey(exercise) && state.exerciseExample?.sentence
        ? `<button class="ghost-btn" data-v2-action="listen-sentence">${t("listenSentence")}</button>` : ""}
      ${recording
        ? `<button class="secondary-btn" data-v2-action="speak-stop">${t("speakStop")}</button><span class="speak-live">● ${t("speakRecording")}</span>`
        : `<button class="secondary-btn" data-v2-action="speak-start">${speakRecorder.status === "done" ? t("speakAgain") : t("speakStart")}</button>`}
    </div>
    ${speakRecorder.status === "done" && speakRecorder.url ? `<audio controls src="${speakRecorder.url}"></audio>` : ""}
  `;
  return panel;
}

// ---------- stage 2: the same words in Korean sentences ----------
// After the 5 words of a chain, the same exercises come back as a Korean sentence
// (the example from the bank) with a gap where the combined form goes.

Object.assign(uiText.ru, {
  stage2Title: "Этап 2: в предложении",
  stage2IntroTitle: "Этап 2: те же слова в предложениях",
  stage2IntroText: "Теперь те же слова и ситуации даны корейским предложением с пропуском. Впишите в пропуск нужную форму слова.",
  stage2Start: "Начать этап 2",
  stage2Task: "Впишите в пропуск нужную форму слова.",
  stage2Sentence: "Предложение:",
  stage2Loading: "Готовим предложение…",
  stage2Unavailable: "Для этого слова нет корейского предложения — впишите форму, как на этапе 1.",
  stage2Early: "Сразу к этапу 2 →"
});
Object.assign(uiText.en, {
  stage2Title: "Stage 2: in a sentence",
  stage2IntroTitle: "Stage 2: the same words in sentences",
  stage2IntroText: "Now the same words and situations are given as a Korean sentence with a gap. Type the right form of the word into the gap.",
  stage2Start: "Start stage 2",
  stage2Task: "Type the right form of the word into the gap.",
  stage2Sentence: "Sentence:",
  stage2Loading: "Preparing the sentence…",
  stage2Unavailable: "There is no Korean sentence for this word — type the form as in stage 1.",
  stage2Early: "Go to stage 2 now →"
});

state.practiceStage = 1;

const getExerciseKeyBeforeStage2 = getExerciseKey;
getExerciseKey = function getExerciseKeyWithStage(exercise = getCurrentExercise(), index = state.currentExerciseIndex) {
  const key = getExerciseKeyBeforeStage2(exercise, index);
  return state.practiceStage === 2 ? `s2:${key}` : key;
};

const getExerciseLogPayloadBeforeStage2 = getExerciseLogPayload;
getExerciseLogPayload = function getExerciseLogPayloadWithStage(exercise) {
  return { ...getExerciseLogPayloadBeforeStage2(exercise), practiceStage: state.practiceStage };
};

const resetSessionUiStateBeforeStage2 = resetSessionUiState;
resetSessionUiState = function resetSessionUiStateWithStage() {
  state.practiceStage = 1;
  resetSessionUiStateBeforeStage2();
};

// The summary counts the outcomes of the stage just finished.
const getSessionSummaryBeforeStage2 = getSessionSummary;
getSessionSummary = function getSessionSummaryForStage() {
  const all = state.exerciseOutcomes;
  const isStage2 = (key) => key.startsWith("s2:");
  state.exerciseOutcomes = Object.fromEntries(Object.entries(all)
    .filter(([key]) => (state.practiceStage === 2 ? isStage2(key) : !isStage2(key))));
  const summary = { ...getSessionSummaryBeforeStage2(), practiceStage: state.practiceStage };
  state.exerciseOutcomes = all;
  return summary;
};

function getGapSentenceHtml(exercise) {
  const key = getExerciseKey(exercise);
  const sentence = state.exerciseExampleKey === key ? state.exerciseExample?.sentence : "";
  const answer = exercise?.correctAnswer || "";
  if (!sentence || !answer || !sentence.includes(answer)) return null;
  const at = sentence.indexOf(answer);
  return `${escapeHtml(sentence.slice(0, at))}<span class="gap-blank" aria-label="gap">&nbsp;</span>${escapeHtml(sentence.slice(at + answer.length))}`;
}

function renderStage2Intro() {
  setView("stage2_intro");
  appRoot.innerHTML = `
    <section class="screen">
      <div class="screen-header">
        ${getParticipantBadgeHtml()}
        ${renderLanguageToggle()}
        <h2>${t("stage2IntroTitle")}</h2>
        <p>${t("stage2IntroText")}</p>
      </div>
      <div class="hint-card">
        <strong>${t("stage2Sentence")}</strong>
        <div class="gap-sentence" lang="ko">친구를 <span class="gap-blank">&nbsp;</span> 시간이 없었어요.</div>
      </div>
      <div class="button-row">
        <button class="primary-btn" data-v2-action="start-stage2">${t("stage2Start")}</button>
      </div>
    </section>
  `;
}

function startStage2() {
  state.practiceStage = 2;
  state.currentExerciseIndex = 0;
  state.currentResult = null;
  state.showHint = false;
  state.showWhy = false;
  state.lastSubmittedAnswer = "";
  state.draftAnswer = "";
  state.pendingSkip = false;
  resetExerciseTiming();
  void logResearchEvent("stage2_started", { mode: state.currentMode, practiceSetId: state.currentExerciseSetId });
  renderExercise();
}

function decorateStage2Exercise() {
  if (state.practiceStage !== 2 || state.currentView !== "exercise") return;
  const exercise = getCurrentExercise();
  const title = appRoot.querySelector(".screen-header h2");
  const intro = appRoot.querySelector(".screen-header p");
  if (title) title.textContent = t("stage2Title");
  if (intro) intro.textContent = t("stage2Task");

  const gap = getGapSentenceHtml(exercise);
  // In stage 2 the Korean sentence replaces the Russian situation; the Russian one stays only as a fallback.
  if (gap) appRoot.querySelectorAll(".exercise-situation").forEach((element) => element.remove());
  // The grammar list is hidden so that the sentence has to be read; the order hint still names the grammars.
  appRoot.querySelector(".exercise-grammar-card")?.remove();
  const card = document.createElement("div");
  card.className = "hint-card gap-card";
  const status = state.exerciseContextKey === getExerciseKey(exercise) ? state.exerciseSituationStatus : "loading";
  card.innerHTML = `<strong>${t("stage2Sentence")}</strong>${gap
    ? `<div class="gap-sentence" lang="ko">${gap}</div>`
    : `<div>${status === "loading" ? t("stage2Loading") : t("stage2Unavailable")}</div>`}`;
  const answerBox = appRoot.querySelector("#answerBox");
  answerBox?.parentElement.insertBefore(card, answerBox.previousElementSibling?.classList.contains("helper") ? answerBox.previousElementSibling : answerBox);
}

// ---------- wrapping the existing screens ----------

const renderHomeBeforeV2 = renderHome;
renderHome = function renderHomeV2() {
  if (state.participantCode && !isTutorialSeen()) {
    renderTutorial();
    return;
  }
  renderHomeBeforeV2();
  const header = appRoot.querySelector(".screen-header");
  const banner = renderReviewBanner();
  if (banner && header) header.after(banner);

  const buttonRow = appRoot.querySelector(".screen > .button-row");
  if (buttonRow) {
    const example = document.createElement("button");
    example.className = "ghost-btn";
    example.dataset.v2Action = "open-tutorial";
    example.textContent = t("tutorialOpen");
    buttonRow.prepend(example);
  }
};

const renderExerciseBeforeV2 = renderExercise;
renderExercise = function renderExerciseV2() {
  renderExerciseBeforeV2();
  if (state.currentMode === "review" && state.currentView === "exercise") {
    const title = appRoot.querySelector(".screen-header h2");
    if (title) title.textContent = t("reviewTitle");
  }
  decorateStage2Exercise();
  // Stage 2 starts by itself after the last word, but a learner who already knows the chain can go there earlier.
  if (state.practiceStage !== 2 && state.currentMode !== "review" && state.currentView === "exercise") {
    const early = document.createElement("button");
    early.className = "ghost-btn";
    early.dataset.v2Action = "stage2-early";
    early.textContent = t("stage2Early");
    appRoot.querySelector(".screen > .button-row")?.appendChild(early);
  }
};

const renderResultBeforeV2 = renderResult;
renderResult = function renderResultV2() {
  renderResultBeforeV2();
  // The Korean example sentence is first seen in stage 2 (with a gap), so stage 1
  // feedback does not show it.
  if (state.practiceStage !== 2) appRoot.querySelector(".example-card")?.remove();
  const panel = window.GRAMCHAIN_FEATURES?.speakAloud === false ? null : renderSpeakPanel();
  const box = appRoot.querySelector(".result-box");
  if (panel && box) box.appendChild(panel);
};

const renderSummaryBeforeV2 = renderCompletionSummary;
renderCompletionSummary = function renderCompletionSummaryV2() {
  // The end of stage 1 leads straight into stage 2 with the same exercises.
  if (state.practiceStage !== 2 && state.currentSession?.exercises?.length) {
    renderStage2Intro();
    return;
  }
  renderSummaryBeforeV2();
  if (state.currentMode !== "review") return;
  const title = appRoot.querySelector(".screen-header h2");
  const text = appRoot.querySelector(".screen-header p");
  if (title) title.textContent = t("reviewDone");
  if (text) text.textContent = t("reviewDoneText");
  appRoot.querySelector(".result-box .result-meta")?.remove();
  appRoot.querySelector('[data-action="repeat-chain"]')?.remove();
};

const refreshCurrentViewBeforeV2 = refreshCurrentView;
refreshCurrentView = function refreshCurrentViewV2() {
  if (state.currentView === "tutorial" && !state.pendingTaskEvaluation) {
    window.localStorage?.setItem("gramchain_lang", state.currentLanguage);
    updateDocumentLanguage();
    renderTutorial();
    return;
  }
  if (state.currentView === "stage2_intro") {
    window.localStorage?.setItem("gramchain_lang", state.currentLanguage);
    updateDocumentLanguage();
    renderStage2Intro();
    return;
  }
  refreshCurrentViewBeforeV2();
};

appRoot.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-v2-action]");
  if (!button || state.practiceSession?.completed) return;
  const action = button.dataset.v2Action;
  try {
    if (action === "toggle-grammar") toggleGrammarV2(button.dataset.grammarId);
    if (action === "tutorial-done") {
      try { window.localStorage?.setItem(tutorialKey(), "1"); } catch (_) { /* shown again next time */ }
      void logResearchEvent("tutorial_completed");
      renderHome();
    }
    if (action === "open-tutorial") renderTutorial();
    if (action === "start-stage2") startStage2();
    if (action === "stage2-early") {
      void logResearchEvent("stage2_early_requested", {
        ...getExerciseLogPayload(getCurrentExercise()),
        stage1Done: state.currentExerciseIndex,
        stage1Total: state.currentSession?.exercises?.length ?? 0
      });
      renderStage2Intro();
    }
    if (action === "start-review") await startMistakeReview();
    if (action === "dismiss-review") {
      v2.reviewDismissedFor = state.researchSessionId;
      void logResearchEvent("review_dismissed");
      renderHome();
    }
    if (action === "listen-answer") await playModelAnswer("form");
    if (action === "listen-sentence") await playModelAnswer("sentence");
    if (action === "speak-start") await startSpeakRecording();
    if (action === "speak-stop") stopSpeakRecording();
  } catch (error) {
    console.error(error);
    reportClientError("action_error", { message: error.message });
    alert(error.message || t("retryError"));
  }
});

// Opening a grammar note is logged, so the use of reference material can be analysed.
appRoot.addEventListener("toggle", (event) => {
  const details = event.target;
  if (details.matches?.("details.grammar-info") && details.open) {
    void logResearchEvent("grammar_info_opened", { grammarId: details.dataset.grammarId });
  }
}, true);
