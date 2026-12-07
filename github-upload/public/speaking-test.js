// Without the free format (thesis version) every test is "with prompts" and the format step is hidden.
const FREE_FORMAT_ENABLED = window.GRAMCHAIN_FEATURES?.freeSpeakingFormat !== false;
const DEFAULT_FORMAT = FREE_FORMAT_ENABLED ? null : "controlled";

const speakingState = {
  language: "ru",
  participantCode: "",
  stage: null,
  setupStep: "start",
  sessionId: null,
  startedAt: null,
  tasksByStage: { pre: [], post: [] },
  tasks: [],
  currentTaskIndex: -1,
  showInstructions: false,
  isPracticeRecording: false,
  showPracticeReview: false,
  practiceAudioUrl: null,
  mediaStream: null,
  mediaRecorder: null,
  audioContext: null,
  analyser: null,
  analyserData: null,
  meterAnimationFrameId: null,
  chunks: [],
  recordingStartedAt: null,
  recordingStoppedAt: null,
  timerId: null,
  elapsedMs: 0,
  isUploading: false,
  completedUploads: [],
  // controlled: sentence + Korean words for each part; free: the same sentence without them.
  format: DEFAULT_FORMAT,
  autoRecognition: true,
  recognitionSession: null,
  recorderStartedPerf: null,
  promptShownPerf: null,
  practiceMeasures: null
};

const speakingRoot = document.getElementById("speakingApp");

const speakingText = {
  ru: {
    loading: "Загрузка...",
    title: "Подготовка к записи",
    intro: "Выполните четыре шага по порядку. На этом экране запись ещё не начинается.",
    codeStep: "Введите код участника",
    codeHelp: "Используйте код, который вам выдал исследователь. Для обоих тестов нужен один и тот же код.",
    stageStep: "Выберите тест",
    stageHelp: "Входной — перед началом обучения. Итоговый — после завершения обучения.",
    nextStep: "Перейдите к микрофону",
    nextHelp: "На следующем экране разрешите доступ к микрофону. Затем вы увидите инструкцию и пробное задание.",
    setupNeeded: "Сначала введите код участника и выберите тест.",
    setupSelected: "Выбран тест:",
    toMicrophone: "Перейти к проверке микрофона",
    editSetup: "Изменить код или тест",
    missingStage: "Выберите входной или итоговый тест.",
    participantCode: "Код участника",
    participantPlaceholder: "Например: 101",
    stage: "Этап",
    pageTitle: "Устный тест",
    mainApp: "Главная страница",
    pre: "Входной тест",
    post: "Итоговый тест",
    preDescription: "Запись до обучения",
    postDescription: "Запись после обучения",
    continue: "Продолжить",
    microphoneTitle: "Проверка микрофона",
    microphoneIntro: "Нажмите кнопку ниже и разрешите доступ к микрофону. Пока идет запись, участник не сможет случайно остановить ее внутри страницы.",
    enableMicrophone: "Разрешить микрофон",
    microphoneReady: "Микрофон подключен. Можно начинать.",
    microphoneMissing: "Сначала нужно разрешить доступ к микрофону.",
    beginSession: "Начать задания",
    instructionTitle: "Инструкция",
    instructionStep1: "Прочитайте предложение. Под ним даны корейские фразы в словарной форме: первая фраза (до «/») относится к первой части предложения, вторая — ко второй.",
    instructionStep2: "Скажите предложение вслух по-корейски одним связным высказыванием, используя соединения двух и более грамматик.",
    instructionStep3: "Заканчивайте предложение вежливым окончанием -아요/어요.",
    instructionFooter: "Переводить дословно не нужно. Главное — сохранить основной смысл.",
    practiceTitle: "Пробное задание",
    practiceText: "Если станет холодно, я надену теплую одежду.",
    practiceAnswerLabel: "Возможный ответ",
    practiceAnswer: "추워지면 따뜻한 옷을 입을 거예요.",
    practiceNote: "Пробная запись нужна, чтобы проверить микрофон и понять задание. После записи вы сможете её прослушать. Она не сохраняется и не входит в результаты.",
    startPractice: "Начать пробную запись",
    finishPractice: "Закончить пробную запись",
    practiceReviewTitle: "Прослушайте пробную запись",
    practiceReviewText: "Проверьте, что ваш голос хорошо слышно. Эта запись остаётся только в вашем браузере: она не отправляется и не сохраняется.",
    rerecordPractice: "Записать пробу ещё раз",
    startTestAfterPractice: "Начать тест",
    task: "Задание",
    stageBadge: "Этап",
    participantBadge: "Участник",
    recording: "Идет запись",
    finishRecording: "Сохранить запись и завершить тест",
    saveAndNext: "Сохранить и перейти к следующему заданию",
    uploading: "Сохраняем аудио...",
    nextTask: "Следующее задание",
    finishSession: "Последнее задание этого этапа",
    warning: "Не закрывайте страницу, пока запись не сохранится.",
    summaryTitle: "Этап завершен",
    summaryText: "Ниже показано, куда сохранилась каждая запись.",
    backToStart: "Начать новый этап",
    fileLabel: "Файл",
    storageLabel: "Хранение",
    savedToGoogleDrive: "Сохранено на Google Drive",
    savedLocallyOnly: "Сохранено только в резервном хранилище",
    driveWarning: "Google Drive не подтвердил сохранение. Нужно обновить развёртывание Apps Script или адрес вебхука.",
    timerLabel: "Прошло времени",
    requestError: "Что-то пошло не так. Попробуйте еще раз.",
    noTasks: "Для этого этапа пока нет заданий.",
    missingCode: "Введите код участника.",
    formatStep: "Выберите формат",
    formatHelp: "С подсказками — под предложением даны корейские слова. Без подсказок — те же предложения, слова нужно подобрать самим.",
    controlled: "С подсказками",
    free: "Без подсказок",
    controlledDescription: "Контролируемое говорение",
    freeDescription: "Свободное говорение",
    missingFormat: "Выберите формат теста.",
    instructionStep1Free: "Прочитайте предложение. Подсказок нет: слова подберите сами.",
    practiceSpeechOk: "Голос слышно хорошо: начало ответа примерно через {seconds} с после появления задания.",
    practiceSpeechMissing: "Голос почти не слышно. Говорите громче или ближе к микрофону и запишите пробу ещё раз.",
    practiceRecognized: "Распознано:",
    reviewTitle: "Разбор ответов",
    reviewNote: "Это предварительная автоматическая проверка: браузер мог распознать речь неточно или «исправить» ошибку. Если сомневаетесь, прослушайте свою запись.",
    reviewTotal: "Цепочки без ошибок: {chains} из {tasks}. Формы: {forms} из {formsTotal}.",
    reviewRecognized: "Так вас распознал браузер:",
    reviewExpected: "Ожидалось:",
    reviewExpectedChain: "Ожидаемая цепочка:",
    reviewForms: "Формы в цепочке:",
    reviewScore: "{correct} из {total}",
    reviewYourRecording: "Ваша запись:",
    reviewListen: "🔊 Правильный ответ",
    check_correct: "Правильно",
    check_review: "Проверьте сами — распознавание не уверено",
    check_incorrect: "Есть ошибки",
    check_unavailable: "Не удалось распознать ответ",
    reviewNothing: "(ничего не распознано)"
  },
  en: {
    loading: "Loading...",
    title: "Recording setup",
    intro: "Follow the four steps in order. Recording does not start on this screen.",
    codeStep: "Enter your participant code",
    codeHelp: "Use the code provided by the researcher. Use the same code for both tests.",
    stageStep: "Choose your test",
    stageHelp: "Take the pre-test before training and the post-test after completing training.",
    nextStep: "Continue to the microphone check",
    nextHelp: "Allow microphone access on the next screen. Then read the instructions and try a practice task.",
    setupNeeded: "First enter your participant code and choose a test.",
    setupSelected: "Selected test:",
    toMicrophone: "Go to microphone check",
    editSetup: "Change code or test",
    missingStage: "Choose the pre-test or post-test.",
    participantCode: "Participant code",
    participantPlaceholder: "For example: 101",
    stage: "Stage",
    pageTitle: "Speaking Test",
    mainApp: "Main app",
    pre: "Pre-test",
    post: "Post-test",
    preDescription: "Recording before training",
    postDescription: "Recording after training",
    continue: "Continue",
    microphoneTitle: "Microphone check",
    microphoneIntro: "Click the button below and allow microphone access. While recording is active, the participant cannot accidentally stop it inside the page.",
    enableMicrophone: "Allow microphone",
    microphoneReady: "Microphone is connected. You can begin.",
    microphoneMissing: "Microphone access is required first.",
    beginSession: "Begin tasks",
    instructionTitle: "Instructions",
    instructionStep1: "Read the sentence. Below it you will see Korean phrases in dictionary form: the first phrase (before “/”) is for the first part of the sentence, the second phrase is for the second part.",
    instructionStep2: "Say the sentence aloud in Korean as one connected utterance, combining two or more grammar patterns.",
    instructionStep3: "End the sentence with the polite ending -아요/어요.",
    instructionFooter: "You do not need to translate word for word. Just keep the main meaning.",
    practiceTitle: "Practice task",
    practiceText: "If it gets cold, I will wear warm clothes.",
    practiceAnswerLabel: "Possible answer",
    practiceAnswer: "추워지면 따뜻한 옷을 입을 거예요.",
    practiceNote: "The practice recording is for checking your microphone and understanding the task. You can listen to it after recording. It is not saved or included in the results.",
    startPractice: "Start practice recording",
    finishPractice: "Finish practice recording",
    practiceReviewTitle: "Listen to your practice recording",
    practiceReviewText: "Check that your voice is clear. This recording stays only in your browser: it is not sent or saved.",
    rerecordPractice: "Record practice again",
    startTestAfterPractice: "Start the test",
    task: "Task",
    stageBadge: "Stage",
    participantBadge: "Participant",
    recording: "Recording in progress",
    finishRecording: "Save recording and finish the test",
    saveAndNext: "Save and go to the next task",
    uploading: "Saving audio...",
    nextTask: "Next task",
    finishSession: "Last task of this stage",
    warning: "Do not close the page until the recording is saved.",
    summaryTitle: "Stage completed",
    summaryText: "The recordings for this stage are listed below.",
    backToStart: "Start a new stage",
    fileLabel: "File",
    storageLabel: "Storage",
    savedToGoogleDrive: "Saved to Google Drive",
    savedLocallyOnly: "Saved only to fallback storage",
    driveWarning: "Google Drive did not confirm the upload. Update the Apps Script deployment or webhook URL.",
    timerLabel: "Elapsed time",
    requestError: "Something went wrong. Please try again.",
    noTasks: "There are no tasks for this stage yet.",
    missingCode: "Enter the participant code.",
    formatStep: "Choose the format",
    formatHelp: "With prompts: Korean words are given under the sentence. Without prompts: the same sentences, you choose the words yourself.",
    controlled: "With prompts",
    free: "Without prompts",
    controlledDescription: "Controlled speaking",
    freeDescription: "Free speaking",
    missingFormat: "Choose the test format.",
    instructionStep1Free: "Read the sentence. There are no prompts: choose the words yourself.",
    practiceSpeechOk: "Your voice is clear: the answer started about {seconds} s after the task appeared.",
    practiceSpeechMissing: "Your voice is barely audible. Speak louder or closer to the microphone and record the practice again.",
    practiceRecognized: "Recognised:",
    reviewTitle: "Your answers",
    reviewNote: "This is a preliminary automatic check: the browser may have misrecognised your speech or “corrected” a mistake. If in doubt, listen to your recording.",
    reviewTotal: "Chains without mistakes: {chains} of {tasks}. Forms: {forms} of {formsTotal}.",
    reviewRecognized: "The browser recognised:",
    reviewExpected: "Expected:",
    reviewExpectedChain: "Expected chain:",
    reviewForms: "Forms in the chain:",
    reviewScore: "{correct} of {total}",
    reviewYourRecording: "Your recording:",
    reviewListen: "🔊 Correct answer",
    check_correct: "Correct",
    check_review: "Check yourself — recognition is uncertain",
    check_incorrect: "Mistakes found",
    check_unavailable: "The answer could not be recognised",
    reviewNothing: "(nothing recognised)"
  }
};

function st(key) {
  return speakingText[speakingState.language][key] || key;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Same screen logic as renderSpeakingScreen(), used to tag every log event.
function getSpeakingScreen() {
  if (!speakingState.sessionId) {
    return speakingState.setupStep === "microphone" ? "microphone" : "start";
  }
  if (speakingState.showPracticeReview) return "practice_review";
  if (speakingState.showInstructions) return "instructions";
  if (speakingState.currentTaskIndex >= speakingState.tasks.length) return "summary";
  return speakingState.isPracticeRecording ? "practice_task" : "task";
}

// Automatic error reports (event "client_error"): at most 5 per minute and one
// per distinct message.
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
  void logSpeakingEvent("client_error", { kind, ...details, message }).catch(() => {});
}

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

async function api(url, method = "GET", body) {
  // Logging calls are never reported, so a failing log call cannot report itself.
  const reportable = url !== "/api/speaking/event";
  let response;
  try {
    response = await fetch(url, {
      method,
      headers: {
        "Content-Type": "application/json; charset=utf-8"
      },
      body: body ? JSON.stringify(body) : undefined
    });
  } catch (error) {
    if (reportable) reportClientError("api_network", { path: url, method, message: error.message });
    throw error;
  }

  const payload = await response.json().catch(() => ({}));

  if (!response.ok || payload.ok === false) {
    if (reportable) reportClientError("api_error", { path: url, method, status: response.status, message: payload.message || "" });
    throw new Error(payload.message || st("requestError"));
  }

  return payload;
}

function formatTimer(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function buildWaveBarsHtml(count = 20) {
  return Array.from({ length: count }, (_, index) => (
    `<span class="speaking-wave-bar" data-wave-bar="${index}"></span>`
  )).join("");
}

const PRACTICE_HINT_KO = "춥다 / 따뜻한 옷을 입다";

function getCurrentTask() {
  if (speakingState.isPracticeRecording) {
    return {
      id: "practice",
      promptRu: speakingText.ru.practiceText,
      promptEn: speakingText.en.practiceText,
      hintKo: speakingState.format === "free" ? "" : PRACTICE_HINT_KO
    };
  }

  return speakingState.tasks[speakingState.currentTaskIndex] || null;
}

function getTaskPrompt(task) {
  return speakingState.language === "en"
    ? (task.promptEn || task.promptRu || "")
    : (task.promptRu || task.promptEn || "");
}

// What the participant saw (sentence + Korean hint), stored in the logs.
function getTaskPromptForLog(task) {
  return task.hintKo ? `${getTaskPrompt(task)} [${task.hintKo}]` : getTaskPrompt(task);
}

function renderTaskHint(task) {
  return task && task.hintKo
    ? `<div class="speaking-hint" lang="ko">${escapeHtml(task.hintKo)}</div>`
    : "";
}

function updatePageTitle() {
  document.title = `GramChain ${st("pageTitle")}`;
  const heading = document.querySelector(".speaking-brand h1");
  if (heading) {
    heading.textContent = st("pageTitle");
  }
}

function setLanguage(nextLanguage) {
  speakingState.language = nextLanguage === "en" ? "en" : "ru";
  window.localStorage?.setItem("gramchain_speaking_lang", speakingState.language);
  updatePageTitle();
  renderSpeakingScreen();
}

function renderLanguageButtons() {
  return `
    <div class="speaking-actions">
      <button class="speaking-ghost-button" data-action="language-ru">RU</button>
      <button class="speaking-ghost-button" data-action="language-en">EN</button>
    </div>
  `;
}

function isSetupComplete() {
  return Boolean(speakingState.participantCode.trim() && speakingState.stage && speakingState.format);
}

function getSetupStatusText() {
  return isSetupComplete()
    ? `${st("setupSelected")} ${st(speakingState.stage)}${FREE_FORMAT_ENABLED ? `, ${st(speakingState.format)}` : ""}`
    : st("setupNeeded");
}

function renderStartScreen() {
  speakingState.setupStep = "start";
  const hasCode = Boolean(speakingState.participantCode.trim());
  speakingRoot.innerHTML = `
    <section class="speaking-screen speaking-setup-screen">
      ${renderLanguageButtons()}
      <div class="speaking-section">
        <h2>${st("title")}</h2>
        <p>${st("intro")}</p>
      </div>

      <div class="speaking-form">
        <div class="speaking-field speaking-setup-step">
          <label class="speaking-step-title" for="participantCode"><span class="speaking-step-number" aria-hidden="true">1</span>${st("codeStep")}</label>
          <p id="codeHelp" class="speaking-step-help">${st("codeHelp")}</p>
          <input id="participantCode" type="text" aria-describedby="codeHelp" value="${escapeHtml(speakingState.participantCode)}" placeholder="${escapeHtml(st("participantPlaceholder"))}" maxlength="64" autocomplete="off" />
        </div>

        <fieldset class="speaking-field speaking-setup-step" id="testStage" ${hasCode ? "" : "disabled"}>
          <legend class="speaking-step-title"><span class="speaking-step-number" aria-hidden="true">2</span>${st("stageStep")}</legend>
          <p class="speaking-step-help">${st("stageHelp")}</p>
          <div class="speaking-stage-grid" role="group" aria-label="${st("stageStep")}">
            <button type="button" aria-pressed="${speakingState.stage === "pre"}" class="speaking-stage-option ${speakingState.stage === "pre" ? "active" : ""}" data-action="stage-pre">
              <strong>${st("pre")}</strong>
              <span>${st("preDescription")}</span>
            </button>
            <button type="button" aria-pressed="${speakingState.stage === "post"}" class="speaking-stage-option ${speakingState.stage === "post" ? "active" : ""}" data-action="stage-post">
              <strong>${st("post")}</strong>
              <span>${st("postDescription")}</span>
            </button>
          </div>
        </fieldset>

        ${FREE_FORMAT_ENABLED ? `<fieldset class="speaking-field speaking-setup-step" id="testFormat" ${hasCode ? "" : "disabled"}>
          <legend class="speaking-step-title"><span class="speaking-step-number" aria-hidden="true">3</span>${st("formatStep")}</legend>
          <p class="speaking-step-help">${st("formatHelp")}</p>
          <div class="speaking-stage-grid" role="group" aria-label="${st("formatStep")}">
            <button type="button" aria-pressed="${speakingState.format === "controlled"}" class="speaking-stage-option ${speakingState.format === "controlled" ? "active" : ""}" data-action="format-controlled">
              <strong>${st("controlled")}</strong>
              <span>${st("controlledDescription")}</span>
            </button>
            <button type="button" aria-pressed="${speakingState.format === "free"}" class="speaking-stage-option ${speakingState.format === "free" ? "active" : ""}" data-action="format-free">
              <strong>${st("free")}</strong>
              <span>${st("freeDescription")}</span>
            </button>
          </div>
        </fieldset>` : ""}

        <div class="speaking-setup-step speaking-setup-next">
          <h3 class="speaking-step-title"><span class="speaking-step-number" aria-hidden="true">${FREE_FORMAT_ENABLED ? 4 : 3}</span>${st("nextStep")}</h3>
          <p class="speaking-step-help">${st("nextHelp")}</p>
          <p id="setupStatus" class="speaking-setup-status" role="status">${getSetupStatusText()}</p>
          <button class="speaking-button" data-action="start-setup" ${isSetupComplete() ? "" : "disabled"}>${st("toMicrophone")}</button>
        </div>
        <a class="speaking-link-button speaking-setup-home" href="/">${st("mainApp")}</a>
      </div>
    </section>
  `;
}

function renderMicrophoneScreen() {
  speakingState.setupStep = "microphone";
  speakingRoot.innerHTML = `
    <section class="speaking-screen">
      ${renderLanguageButtons()}
      <div class="speaking-section">
        <h2>${st("microphoneTitle")}</h2>
        <p>${st("microphoneIntro")}</p>
      </div>

      <div class="speaking-permission">
        ${speakingState.mediaStream ? st("microphoneReady") : st("microphoneMissing")}
      </div>

      <div class="speaking-actions">
        <button class="speaking-ghost-button" data-action="edit-setup">${st("editSetup")}</button>
        <button class="speaking-secondary-button" data-action="enable-microphone">${st("enableMicrophone")}</button>
        <button class="speaking-button" data-action="begin-speaking-session" ${speakingState.mediaStream ? "" : "disabled"}>${st("beginSession")}</button>
      </div>
    </section>
  `;
}

function renderInstructionScreen() {
  speakingRoot.innerHTML = `
    <section class="speaking-screen">
      ${renderLanguageButtons()}
      <div class="speaking-section">
        <h2>${st("instructionTitle")}</h2>
        <ol class="speaking-instruction-steps">
          <li>${st(speakingState.format === "free" ? "instructionStep1Free" : "instructionStep1")}</li>
          <li>${st("instructionStep2")}</li>
          <li>${st("instructionStep3")}</li>
        </ol>
        <p>${st("instructionFooter")}</p>
      </div>

      <article class="speaking-task-card">
        <h2>${st("practiceTitle")}</h2>
        <div class="speaking-prompt">${escapeHtml(st("practiceText"))}</div>
        ${speakingState.format === "free" ? "" : `<div class="speaking-hint" lang="ko">${escapeHtml(PRACTICE_HINT_KO)}</div>`}
        <p class="speaking-warning">${st("practiceNote")}</p>
        <div class="speaking-task-actions">
          <button class="speaking-button" data-action="start-practice-recording">${st("startPractice")}</button>
        </div>
      </article>
    </section>
  `;
}

// Practice audio is only played back from this browser's memory; it is never uploaded.
function releasePracticeAudio() {
  if (speakingState.practiceAudioUrl) {
    URL.revokeObjectURL(speakingState.practiceAudioUrl);
    speakingState.practiceAudioUrl = null;
  }
  speakingState.showPracticeReview = false;
}

// The practice answer is measured like a real one, so a quiet microphone shows up before the test.
function renderPracticeMeasures() {
  const measures = speakingState.practiceMeasures;
  if (!measures) return "";
  const speech = measures.speechDetected
    ? `<p class="speaking-measure-ok">${escapeHtml(st("practiceSpeechOk").replace("{seconds}", (Math.max(0, measures.latencyMs) / 1000).toFixed(1)))}</p>`
    : `<p class="speaking-warning">${st("practiceSpeechMissing")}</p>`;
  const recognized = measures.transcript
    ? `<p><strong>${st("practiceRecognized")}</strong> <span lang="ko">${escapeHtml(measures.transcript)}</span></p>`
    : "";
  return speech + recognized;
}

function renderPracticeReviewScreen() {
  speakingRoot.innerHTML = `
    <section class="speaking-screen">
      ${renderLanguageButtons()}
      <article class="speaking-task-card">
        <h2>${st("practiceReviewTitle")}</h2>
        <p>${st("practiceReviewText")}</p>
        <audio controls preload="auto" style="width: 100%" src="${escapeHtml(speakingState.practiceAudioUrl || "")}"></audio>
        ${renderPracticeMeasures()}
        <p><strong>${st("practiceAnswerLabel")}:</strong> <span lang="ko">${escapeHtml(st("practiceAnswer"))}</span></p>
        <div class="speaking-task-actions">
          <button class="speaking-secondary-button" data-action="rerecord-practice">${st("rerecordPractice")}</button>
          <button class="speaking-button" data-action="start-test-after-practice">${st("startTestAfterPractice")}</button>
        </div>
      </article>
    </section>
  `;
}

function renderTaskScreen() {
  const task = getCurrentTask();
  if (!task) {
    speakingRoot.innerHTML = `<div class="speaking-empty">${escapeHtml(st("noTasks"))}</div>`;
    return;
  }

  const isRecording = Boolean(speakingState.mediaRecorder && speakingState.mediaRecorder.state === "recording");
  const isPracticeTask = speakingState.isPracticeRecording;
  const isLastTask = !isPracticeTask && speakingState.currentTaskIndex === speakingState.tasks.length - 1;
  const actionLabel = isPracticeTask
    ? st("finishPractice")
    : (isLastTask ? st("finishRecording") : st("saveAndNext"));
  const statusLabel = speakingState.isUploading ? st("uploading") : st("recording");

  speakingRoot.innerHTML = `
    <section class="speaking-screen">
      ${renderLanguageButtons()}
      <article class="speaking-task-card">
        <div class="speaking-badge-row">
          <span class="speaking-badge">${st("participantBadge")}: ${escapeHtml(speakingState.participantCode)}</span>
          <span class="speaking-badge">${st("stageBadge")}: ${escapeHtml(speakingState.stage)}</span>
          ${FREE_FORMAT_ENABLED ? `<span class="speaking-badge">${escapeHtml(st(speakingState.format || "controlled"))}</span>` : ""}
          <span class="speaking-badge">${isPracticeTask ? st("practiceTitle") : `${st("task")} ${task.order}/${speakingState.tasks.length}`}</span>
        </div>

        <div>
          <h2>${isPracticeTask ? st("practiceTitle") : `${st("task")} ${task.order}`}</h2>
          <p class="speaking-progress">${isPracticeTask ? st("practiceNote") : (isLastTask ? st("finishSession") : st("nextTask"))}</p>
        </div>

        <div class="speaking-prompt">${escapeHtml(getTaskPrompt(task))}</div>
        ${renderTaskHint(task)}

        <div class="speaking-recording-panel">
          <div class="speaking-status ${speakingState.isUploading ? "uploading" : "recording"}">${statusLabel}</div>
          <div class="speaking-waveform ${isRecording ? "active" : ""}" aria-hidden="true">
            ${buildWaveBarsHtml()}
          </div>
          <div class="speaking-timer">${st("timerLabel")}: <span id="speakingTimer">${formatTimer(speakingState.elapsedMs)}</span></div>
          <div class="speaking-warning">${st("warning")}</div>
        </div>

        <div class="speaking-task-actions">
          <button class="speaking-button" data-action="finish-current-recording" ${(isRecording && !speakingState.isUploading) ? "" : "disabled"}>${actionLabel}</button>
        </div>
      </article>
    </section>
  `;
}

// ---------- review of the answers at the end of the test ----------
// Shown only after the last task, so the feedback does not change the test itself.

function releaseReviewAudio() {
  speakingState.completedUploads.forEach((item) => { if (item.audioUrl) URL.revokeObjectURL(item.audioUrl); });
}

function fillText(key, values) {
  return Object.entries(values).reduce((text, [name, value]) => text.replace(`{${name}}`, value), st(key));
}

function renderMarkedText(parts) {
  return parts.map((part) => (part.mark ? `<mark class="speaking-diff-${part.mark}">${escapeHtml(part.text)}</mark>` : escapeHtml(part.text))).join("");
}

function renderAnswerReview(item) {
  const { task, measures } = item;
  const check = measures.check || "unavailable";
  const transcript = measures.transcript || "";
  // Free format: other words are fine, so only the chain is compared.
  const expected = speakingState.format === "free" ? task.expectedChain : task.expectedAnswer;
  const diff = transcript ? SpeakingMeasures.diffForDisplay(expected, transcript, speakingState.format === "free") : null;
  const canListen = window.GRAMCHAIN_FEATURES?.speakAloud !== false && window.speechSynthesis;
  return `
    <article class="speaking-review-item speaking-review-${check}">
      <div class="speaking-review-head">
        <strong>${st("task")} ${task.order}</strong>
        <span class="speaking-review-status">${st(`check_${check}`)}</span>
      </div>
      <p class="speaking-review-prompt">${escapeHtml(getTaskPrompt(task))}</p>
      <p><span class="speaking-review-label">${st("reviewRecognized")}</span>
        <span lang="ko">${diff ? renderMarkedText(diff.actual) : escapeHtml(st("reviewNothing"))}</span></p>
      <p><span class="speaking-review-label">${st(speakingState.format === "free" ? "reviewExpectedChain" : "reviewExpected")}</span>
        <span lang="ko">${diff ? renderMarkedText(diff.expected) : escapeHtml(expected)}</span></p>
      ${measures.forms?.length ? `
        <div class="speaking-review-forms">
          <span class="speaking-review-label">${st("reviewForms")}</span>
          ${measures.forms.map((form) => `<span class="speaking-form-chip ${form.ok ? "ok" : "bad"}" lang="ko">${form.ok ? "✓" : "✗"} ${escapeHtml(form.label)}</span>`).join("")}
          <span class="speaking-review-score">${fillText("reviewScore", { correct: measures.formsCorrect, total: measures.formsTotal })}</span>
        </div>` : ""}
      <div class="speaking-review-audio">
        ${item.audioUrl ? `<span class="speaking-review-label">${st("reviewYourRecording")}</span><audio controls preload="none" src="${escapeHtml(item.audioUrl)}"></audio>` : ""}
        ${canListen ? `<button class="speaking-secondary-button" data-action="listen-expected" data-task-id="${escapeHtml(task.id)}">${st("reviewListen")}</button>` : ""}
      </div>
    </article>
  `;
}

function renderAnswersReview() {
  const items = speakingState.completedUploads.filter((item) => item.task && item.measures);
  if (!speakingState.autoRecognition || !items.length) return "";
  const scored = items.filter((item) => item.measures.formsTotal);
  const chains = items.filter((item) => item.measures.check === "correct").length;
  const forms = scored.reduce((sum, item) => sum + item.measures.formsCorrect, 0);
  const formsTotal = scored.reduce((sum, item) => sum + item.measures.formsTotal, 0);
  return `
    <section class="speaking-review">
      <h3>${st("reviewTitle")}</h3>
      <p class="speaking-review-note">${st("reviewNote")}</p>
      <p class="speaking-review-total">${fillText("reviewTotal", { chains, tasks: items.length, forms, formsTotal })}</p>
      ${items.map(renderAnswerReview).join("")}
    </section>
  `;
}

function speakExpectedAnswer(taskId) {
  const item = speakingState.completedUploads.find((entry) => entry.task?.id === taskId);
  if (!item || !window.speechSynthesis) return;
  const voice = speechSynthesis.getVoices().find((entry) => /^ko(-|_|$)/i.test(entry.lang));
  const utterance = new SpeechSynthesisUtterance(item.task.expectedAnswer);
  utterance.lang = voice?.lang || "ko-KR";
  if (voice) utterance.voice = voice;
  utterance.rate = 0.9;
  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);
  void logSpeakingEvent("model_answer_played", { taskId });
}

function renderSummaryScreen() {
  speakingRoot.innerHTML = `
    <section class="speaking-screen">
      ${renderLanguageButtons()}
      <div class="speaking-section">
        <h2>${st("summaryTitle")}</h2>
      </div>
      ${renderAnswersReview()}

      <div class="speaking-summary-actions">
        <button class="speaking-button" data-action="restart-speaking">${st("backToStart")}</button>
      </div>
    </section>
  `;
}

function renderSpeakingScreen() {
  if (!speakingState.sessionId) {
    if (speakingState.setupStep === "microphone") {
      renderMicrophoneScreen();
      return;
    }

    renderStartScreen();
    return;
  }

  if (speakingState.showPracticeReview) {
    renderPracticeReviewScreen();
    return;
  }

  if (speakingState.showInstructions) {
    renderInstructionScreen();
    return;
  }

  if (speakingState.currentTaskIndex >= speakingState.tasks.length) {
    renderSummaryScreen();
    return;
  }

  renderTaskScreen();
}

async function loadSpeakingConfig() {
  const payload = await api("/api/speaking/config");
  speakingState.tasksByStage = payload.stages || speakingState.tasksByStage;
  speakingState.autoRecognition = payload.autoRecognition !== false && window.GRAMCHAIN_FEATURES?.autoCheck !== false;
}

async function requestMicrophone() {
  if (speakingState.mediaStream) {
    return speakingState.mediaStream;
  }

  speakingState.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  return speakingState.mediaStream;
}

function stopTimer() {
  if (speakingState.timerId) {
    window.clearInterval(speakingState.timerId);
    speakingState.timerId = null;
  }
}

function startTimer() {
  stopTimer();
  speakingState.timerId = window.setInterval(() => {
    if (!speakingState.recordingStartedAt) {
      return;
    }

    speakingState.elapsedMs = Date.now() - speakingState.recordingStartedAt.getTime();
    const timerNode = document.getElementById("speakingTimer");
    if (timerNode) {
      timerNode.textContent = formatTimer(speakingState.elapsedMs);
    }
  }, 250);
}

function stopAudioMeter() {
  if (speakingState.meterAnimationFrameId) {
    window.cancelAnimationFrame(speakingState.meterAnimationFrameId);
    speakingState.meterAnimationFrameId = null;
  }

  document.querySelectorAll("[data-wave-bar]").forEach((bar) => {
    bar.style.setProperty("--level", "0.14");
  });
}

async function ensureAudioAnalyser() {
  if (speakingState.analyser) {
    return;
  }

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass || !speakingState.mediaStream) {
    return;
  }

  speakingState.audioContext = speakingState.audioContext || new AudioContextClass();
  if (speakingState.audioContext.state === "suspended") {
    await speakingState.audioContext.resume();
  }

  const source = speakingState.audioContext.createMediaStreamSource(speakingState.mediaStream);
  speakingState.analyser = speakingState.audioContext.createAnalyser();
  speakingState.analyser.fftSize = 64;
  speakingState.analyser.smoothingTimeConstant = 0.82;
  source.connect(speakingState.analyser);
  speakingState.analyserData = new Uint8Array(speakingState.analyser.frequencyBinCount);
}

function startAudioMeter() {
  if (!speakingState.analyser || !speakingState.analyserData) {
    return;
  }

  stopAudioMeter();

  const tick = () => {
    if (!speakingState.analyser || !speakingState.analyserData) {
      return;
    }

    const bars = Array.from(document.querySelectorAll("[data-wave-bar]"));
    speakingState.analyser.getByteFrequencyData(speakingState.analyserData);

    for (let index = 0; index < bars.length; index += 1) {
      const sampleIndex = Math.min(
        speakingState.analyserData.length - 1,
        Math.floor(index * (speakingState.analyserData.length / bars.length))
      );
      const raw = speakingState.analyserData[sampleIndex] / 255;
      const level = Math.max(0.12, Math.min(1, raw * 1.35));
      bars[index].style.setProperty("--level", String(level));
    }

    speakingState.meterAnimationFrameId = window.requestAnimationFrame(tick);
  };

  speakingState.meterAnimationFrameId = window.requestAnimationFrame(tick);
}

async function logSpeakingEvent(eventType, payload = {}) {
  if (!speakingState.sessionId || !speakingState.participantCode) {
    return;
  }

  await api("/api/speaking/event", "POST", {
    sessionId: speakingState.sessionId,
    participantCode: speakingState.participantCode,
    stage: speakingState.stage,
    eventType,
    // Every event records where it happened: the page and the screen.
    payload: { page: window.location.pathname, view: getSpeakingScreen(), format: speakingState.format, ...payload }
  });
}

function buildMediaRecorder() {
  const supportedMimeTypes = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus"
  ];

  const mimeType = supportedMimeTypes.find((value) => window.MediaRecorder && MediaRecorder.isTypeSupported(value));
  return new MediaRecorder(speakingState.mediaStream, mimeType ? { mimeType } : undefined);
}

async function startCurrentTaskRecording() {
  const task = getCurrentTask();
  if (!task) {
    return;
  }

  speakingState.chunks = [];
  speakingState.recordingStartedAt = new Date();
  speakingState.recordingStoppedAt = null;
  speakingState.elapsedMs = 0;
  await ensureAudioAnalyser();
  speakingState.mediaRecorder = buildMediaRecorder();

  speakingState.mediaRecorder.ondataavailable = (event) => {
    if (event.data && event.data.size > 0) {
      speakingState.chunks.push(event.data);
    }
  };

  // Speech-onset latency is counted from the moment the task appears on screen. The audio
  // timeline starts when the recorder starts, so both moments are kept to align them.
  speakingState.recorderStartedPerf = null;
  speakingState.mediaRecorder.onstart = () => { speakingState.recorderStartedPerf = performance.now(); };
  speakingState.mediaRecorder.start();
  startTimer();

  renderTaskScreen();
  speakingState.promptShownPerf = performance.now();
  startAudioMeter();
  speakingState.recognitionSession = speakingState.autoRecognition ? SpeakingMeasures.startRecognition() : null;

  // Logged after the task is shown, so the network does not delay the prompt.
  void logSpeakingEvent("task_opened", {
    taskId: task.id,
    taskOrder: task.order,
    taskPrompt: getTaskPromptForLog(task),
    recordingStartedAt: speakingState.recordingStartedAt.toISOString()
  }).catch(() => {});
}

function getAnswerCheck(task, recognition) {
  const result = speakingState.autoRecognition
    ? SpeakingMeasures.analyzeAnswer(task, recognition)
    : { check: "unavailable", forms: [], formsCorrect: null, formsTotal: null };
  return {
    ...result,
    formsMissed: result.forms.filter((form) => !form.ok).map((form) => form.label).join(", ")
  };
}

async function measureAnswer(task, audioBlob) {
  const recognition = await SpeakingMeasures.stopRecognition(speakingState.recognitionSession);
  speakingState.recognitionSession = null;
  const speech = await SpeakingMeasures.detectSpeech(audioBlob, speakingState.audioContext);
  const alignMs = speakingState.recorderStartedPerf != null && speakingState.promptShownPerf != null
    ? speakingState.recorderStartedPerf - speakingState.promptShownPerf
    : 0;
  return {
    speechDetected: speech.speechDetected,
    latencyMs: speech.speechDetected ? speech.onsetMs + alignMs : null,
    durationMs: speech.speechDetected ? speech.offsetMs - speech.onsetMs : null,
    transcript: recognition.transcript,
    ...getAnswerCheck(task, recognition),
    note: [speech.note, recognition.error ? `recognition: ${recognition.error}` : ""].filter(Boolean).join("; ")
  };
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || "");
      resolve(result.includes(",") ? result.split(",")[1] : "");
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function finishCurrentRecording() {
  const task = getCurrentTask();
  const recorder = speakingState.mediaRecorder;
  if (!task || !recorder || recorder.state !== "recording" || speakingState.isUploading) {
    return;
  }

  speakingState.isUploading = true;
  stopAudioMeter();
  renderTaskScreen();

  const audioBlob = await new Promise((resolve) => {
    recorder.onstop = () => {
      resolve(new Blob(speakingState.chunks, { type: recorder.mimeType || "audio/webm" }));
    };
    recorder.stop();
  });

  stopTimer();
  speakingState.recordingStoppedAt = new Date();
  speakingState.elapsedMs = speakingState.recordingStartedAt
    ? speakingState.recordingStoppedAt.getTime() - speakingState.recordingStartedAt.getTime()
    : 0;

  const measures = await measureAnswer(task, audioBlob);

  if (speakingState.isPracticeRecording) {
    speakingState.practiceMeasures = measures;
    await logSpeakingEvent("practice_task_completed", {
      recordingStartedAt: speakingState.recordingStartedAt?.toISOString() || null,
      recordingStoppedAt: speakingState.recordingStoppedAt?.toISOString() || null,
      durationMs: speakingState.elapsedMs,
      autoLatencyMs: measures.latencyMs,
      autoDurationMs: measures.durationMs,
      autoSpeechDetected: measures.speechDetected
    });

    // The practice audio is never uploaded. It is kept in memory only so the
    // participant can listen to it before the real test starts.
    releasePracticeAudio();
    speakingState.practiceAudioUrl = URL.createObjectURL(audioBlob);
    speakingState.showPracticeReview = true;
    speakingState.mediaRecorder = null;
    speakingState.chunks = [];
    speakingState.isUploading = false;
    speakingState.isPracticeRecording = false;
    renderPracticeReviewScreen();
    return;
  }

  const base64 = await blobToBase64(audioBlob);
  const uploaded = await api("/api/speaking/recording/upload", "POST", {
    sessionId: speakingState.sessionId,
    participantCode: speakingState.participantCode,
    stage: speakingState.stage,
    format: speakingState.format,
    taskId: task.id,
    taskPrompt: getTaskPromptForLog(task),
    measures,
    mimeType: audioBlob.type || "audio/webm",
    audioBase64: base64,
    recordingStartedAt: speakingState.recordingStartedAt?.toISOString() || null,
    recordingStoppedAt: speakingState.recordingStoppedAt?.toISOString() || null
  });

  speakingState.completedUploads.push({
    taskId: task.id,
    task,
    measures,
    // Kept in memory for the review at the end of the test only.
    audioUrl: speakingState.autoRecognition ? URL.createObjectURL(audioBlob) : null,
    fileName: uploaded.fileName,
    storage: uploaded.storage || "unknown",
    storageLabel: uploaded.storage === "google-drive"
      ? st("savedToGoogleDrive")
      : st("savedLocallyOnly"),
    driveFileUrl: uploaded.driveFileUrl || "",
    warning: uploaded.storage === "google-drive"
      ? ""
      : (uploaded.warning || st("driveWarning"))
  });

  await logSpeakingEvent("task_saved", {
    taskId: task.id,
    fileName: uploaded.fileName,
    recordingStartedAt: speakingState.recordingStartedAt?.toISOString() || null,
    recordingStoppedAt: speakingState.recordingStoppedAt?.toISOString() || null
  });

  speakingState.mediaRecorder = null;
  speakingState.chunks = [];
  speakingState.isUploading = false;
  speakingState.currentTaskIndex += 1;

  if (speakingState.currentTaskIndex < speakingState.tasks.length) {
    await startCurrentTaskRecording();
    return;
  }

  await logSpeakingEvent("stage_completed", {
    completedAt: new Date().toISOString(),
    uploadedFiles: speakingState.completedUploads.map((item) => item.fileName)
  });

  renderSummaryScreen();
}

async function startSpeakingSession() {
  if (!speakingState.participantCode) {
    alert(st("missingCode"));
    return;
  }

  const payload = await api("/api/speaking/session/start", "POST", {
    participantCode: speakingState.participantCode,
    stage: speakingState.stage,
    format: speakingState.format
  });

  speakingState.sessionId = payload.sessionId;
  speakingState.startedAt = payload.startedAt;
  speakingState.tasks = payload.tasks || [];
  speakingState.currentTaskIndex = 0;
  releaseReviewAudio();
  speakingState.completedUploads = [];
  speakingState.showInstructions = true;
  renderInstructionScreen();
}

async function startPracticeRecording() {
  speakingState.showInstructions = false;
  speakingState.isPracticeRecording = true;
  await startCurrentTaskRecording();
}

function resetSpeakingFlow() {
  speakingState.stage = null;
  speakingState.format = DEFAULT_FORMAT;
  speakingState.practiceMeasures = null;
  void SpeakingMeasures.stopRecognition(speakingState.recognitionSession);
  speakingState.recognitionSession = null;
  speakingState.setupStep = "start";
  stopTimer();
  stopAudioMeter();

  if (speakingState.mediaRecorder && speakingState.mediaRecorder.state === "recording") {
    speakingState.mediaRecorder.stop();
  }

  speakingState.sessionId = null;
  speakingState.startedAt = null;
  speakingState.tasks = [];
  speakingState.currentTaskIndex = -1;
  speakingState.showInstructions = false;
  speakingState.isPracticeRecording = false;
  releasePracticeAudio();
  speakingState.chunks = [];
  speakingState.recordingStartedAt = null;
  speakingState.recordingStoppedAt = null;
  speakingState.isUploading = false;
  releaseReviewAudio();
  speakingState.completedUploads = [];
  renderStartScreen();
}

function bindSpeakingActions() {
  speakingRoot.addEventListener("input", (event) => {
    if (event.target.id !== "participantCode") return;
    speakingState.participantCode = event.target.value.trim();
    const hasCode = Boolean(speakingState.participantCode);
    document.getElementById("testStage").disabled = !hasCode;
    const formatStep = document.getElementById("testFormat");
    if (formatStep) formatStep.disabled = !hasCode;
    speakingRoot.querySelector('[data-action="start-setup"]').disabled = !isSetupComplete();
    document.getElementById("setupStatus").textContent = getSetupStatusText();
  });
  document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) {
      return;
    }

    const action = button.dataset.action;

    // Keep the typed code when the start screen is re-rendered (stage or language switch).
    const typedCode = document.getElementById("participantCode");
    if (typedCode) {
      speakingState.participantCode = String(typedCode.value || "").trim();
    }

    try {
      if (action === "language-ru") {
        setLanguage("ru");
        return;
      }

      if (action === "language-en") {
        setLanguage("en");
        return;
      }

      if (action === "stage-pre") {
        if (!speakingState.participantCode) return;
        speakingState.stage = "pre";
        renderStartScreen();
        return;
      }

      if (action === "stage-post") {
        if (!speakingState.participantCode) return;
        speakingState.stage = "post";
        renderStartScreen();
        return;
      }

      if (action === "format-controlled" || action === "format-free") {
        if (!speakingState.participantCode) return;
        speakingState.format = action === "format-free" ? "free" : "controlled";
        renderStartScreen();
        return;
      }

      if (action === "start-setup") {
        const codeInput = document.getElementById("participantCode");
        speakingState.participantCode = String(codeInput?.value || "").trim();
        if (!speakingState.participantCode) {
          alert(st("missingCode"));
          return;
        }
        if (!["pre", "post"].includes(speakingState.stage)) {
          alert(st("missingStage"));
          return;
        }
        if (!["controlled", "free"].includes(speakingState.format)) {
          alert(st("missingFormat"));
          return;
        }
        renderMicrophoneScreen();
        return;
      }

      if (action === "edit-setup") {
        renderStartScreen();
        return;
      }

      if (action === "enable-microphone") {
        await requestMicrophone();
        renderMicrophoneScreen();
        return;
      }

      if (action === "begin-speaking-session") {
        await startSpeakingSession();
        return;
      }

      if (action === "start-practice-recording") {
        await startPracticeRecording();
        return;
      }

      if (action === "rerecord-practice") {
        releasePracticeAudio();
        speakingState.isPracticeRecording = true;
        await startCurrentTaskRecording();
        return;
      }

      if (action === "start-test-after-practice") {
        releasePracticeAudio();
        speakingState.isPracticeRecording = false;
        await startCurrentTaskRecording();
        return;
      }

      if (action === "finish-current-recording") {
        await finishCurrentRecording();
        return;
      }

      if (action === "listen-expected") {
        speakExpectedAnswer(button.dataset.taskId);
        return;
      }

      if (action === "restart-speaking") {
        resetSpeakingFlow();
      }
    } catch (error) {
      console.error(error);
      alert(error.message || st("requestError"));
      speakingState.isUploading = false;
      renderSpeakingScreen();
    }
  });
}

window.addEventListener("beforeunload", (event) => {
  const isRecording = speakingState.mediaRecorder && speakingState.mediaRecorder.state === "recording";
  if (!isRecording && !speakingState.isUploading) {
    return;
  }

  event.preventDefault();
  event.returnValue = "";
});

async function bootstrapSpeaking() {
  const savedLanguage = window.localStorage?.getItem("gramchain_speaking_lang");
  if (savedLanguage === "ru" || savedLanguage === "en") {
    speakingState.language = savedLanguage;
  }

  updatePageTitle();
  bindSpeakingActions();
  await loadSpeakingConfig();
  renderStartScreen();
}

bootstrapSpeaking().catch((error) => {
  speakingRoot.innerHTML = `<div class="speaking-empty">${escapeHtml(error.message)}</div>`;
});
