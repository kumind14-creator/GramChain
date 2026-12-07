// Automatic, approximate measures for one spoken answer.
//   - speech onset and offset: from the recorded audio, by the energy of 10 ms frames
//     compared with the noise level of the same recording;
//   - recognised text and an answer check: browser speech recognition (ko-KR), if available;
//     each grammatical form of the chain is checked separately on the recognised syllables.
// These values are for screening and analysis support only. Final scoring stays with the
// human rating of the saved audio files.

const SpeakingMeasures = (() => {
  const FRAME_MS = 20;
  const HOP_MS = 10;
  const MIN_SPEECH_MS = 100;

  function percentile(sorted, p) {
    if (!sorted.length) return -120;
    return sorted[Math.min(sorted.length - 1, Math.max(0, Math.floor(p * (sorted.length - 1))))];
  }

  // Returns { speechDetected, onsetMs, offsetMs, noiseDb, thresholdDb } relative to the
  // start of the recording, or { speechDetected: false, note } when nothing can be measured.
  async function detectSpeech(blob, audioContext) {
    let buffer;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const context = audioContext || new AudioContextClass();
      buffer = await context.decodeAudioData(await blob.arrayBuffer());
    } catch (error) {
      return { speechDetected: false, note: "audio could not be decoded" };
    }

    const samples = buffer.getChannelData(0);
    const rate = buffer.sampleRate;
    const frame = Math.round((rate * FRAME_MS) / 1000);
    const hop = Math.round((rate * HOP_MS) / 1000);
    const levels = [];
    for (let start = 0; start + frame <= samples.length; start += hop) {
      let sum = 0;
      for (let index = start; index < start + frame; index += 1) sum += samples[index] * samples[index];
      levels.push(10 * Math.log10(sum / frame + 1e-12));
    }
    if (levels.length < 10) return { speechDetected: false, note: "recording too short" };

    const sorted = [...levels].sort((a, b) => a - b);
    const noiseDb = percentile(sorted, 0.1);
    const peakDb = percentile(sorted, 0.99);
    if (peakDb - noiseDb < 10) {
      return { speechDetected: false, noiseDb, note: "no clear speech above background noise" };
    }
    const thresholdDb = Math.max(noiseDb + 10, noiseDb + 0.3 * (peakDb - noiseDb));
    const above = levels.map((level) => level >= thresholdDb);

    // A run counts as speech when at least 80% of 100 ms is above the threshold,
    // so clicks and short noises do not start or end the answer.
    const runFrames = Math.round(MIN_SPEECH_MS / HOP_MS);
    const isSpeechAt = (index) => {
      let count = 0;
      for (let offset = 0; offset < runFrames && index + offset < above.length; offset += 1) {
        if (above[index + offset]) count += 1;
      }
      return count >= runFrames * 0.8;
    };

    let onsetFrame = -1;
    for (let index = 0; index + runFrames <= above.length; index += 1) {
      if (above[index] && isSpeechAt(index)) { onsetFrame = index; break; }
    }
    if (onsetFrame < 0) return { speechDetected: false, noiseDb, thresholdDb, note: "no sustained speech" };

    let offsetFrame = onsetFrame;
    for (let index = above.length - runFrames; index >= onsetFrame; index -= 1) {
      if (isSpeechAt(index)) {
        offsetFrame = index + runFrames - 1;
        while (offsetFrame > index && !above[offsetFrame]) offsetFrame -= 1;
        break;
      }
    }

    return {
      speechDetected: true,
      onsetMs: onsetFrame * HOP_MS,
      offsetMs: offsetFrame * HOP_MS + FRAME_MS,
      noiseDb: Math.round(noiseDb),
      thresholdDb: Math.round(thresholdDb)
    };
  }

  // Speech recognition runs next to the recording. Chrome stops it after silence,
  // so it is restarted until the answer is finished.
  function startRecognition() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return null;
    const session = { results: [], error: "", active: true, recognition: new Recognition() };
    const recognition = session.recognition;
    recognition.lang = "ko-KR";
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;
    session.ended = new Promise((resolve) => { session.resolveEnd = resolve; });
    recognition.onresult = (event) => {
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        if (event.results[index].isFinal) {
          session.results.push(Array.from(event.results[index]).map((alternative) => ({
            transcript: alternative.transcript, confidence: alternative.confidence
          })));
        }
      }
    };
    recognition.onerror = (event) => {
      if (!["no-speech", "aborted"].includes(event.error)) session.error = event.error;
    };
    recognition.onend = () => {
      if (session.active && !session.error) {
        try { recognition.start(); return; } catch (_) { /* fall through */ }
      }
      session.resolveEnd();
    };
    try {
      recognition.start();
    } catch (error) {
      return null;
    }
    return session;
  }

  async function stopRecognition(session) {
    if (!session) return { transcript: "", alternatives: [], error: "unsupported" };
    session.active = false;
    try { session.recognition.stop(); } catch (_) { session.resolveEnd(); }
    // Final results can arrive shortly after stop().
    await Promise.race([session.ended, new Promise((resolve) => setTimeout(resolve, 2500))]);
    // Chrome reports 0 when it has no confidence value; only real values count.
    const confidences = session.results.map((alternatives) => alternatives[0]?.confidence).filter((value) => value > 0);
    return {
      transcript: session.results.map((alternatives) => alternatives[0]?.transcript || "").join(" ").trim(),
      alternatives: session.results.map((alternatives) => alternatives.map((alternative) => alternative.transcript)),
      confidence: confidences.length ? Math.min(...confidences) : null,
      error: session.error
    };
  }

  function hangulOnly(text) {
    return String(text || "").replace(/[^가-힣]/g, "");
  }

  // ---------- answer check ----------

  // The object particles 을/를 are often dropped in speech, so they are neither required nor
  // marked. A particle is a word-final 을/를 not followed by 때 (in 싶을 때 it is the ending).
  // Returns the Hangul syllables without particles and, for each Hangul syllable of the
  // original text, whether it was a particle.
  function withoutObjectParticles(text) {
    const words = String(text || "").split(/\s+/).map(hangulOnly).filter(Boolean);
    const isParticle = [];
    words.forEach((word, index) => {
      const last = word[word.length - 1];
      const particle = word.length > 1 && (last === "을" || last === "를") && !(words[index + 1] || "").startsWith("때");
      for (let i = 0; i < word.length; i += 1) isParticle.push(particle && i === word.length - 1);
    });
    return { text: words.join("").split("").filter((_, i) => !isParticle[i]).join(""), isParticle };
  }

  const LOW_CONFIDENCE = 0.5;

  function jamo(syllable) {
    const code = syllable.charCodeAt(0) - 0xac00;
    if (code < 0 || code > 11171) return null;
    return { initial: Math.floor(code / 588), vowel: Math.floor((code % 588) / 28), final: code % 28 };
  }

  // Tests for syllables that may differ with the word (see CHAIN_FORMS in lib/speakingTasks.js).
  const SYLLABLE_TESTS = {
    past: (s) => jamo(s)?.final === 20, // ㅆ
    nieun: (s) => s !== "는" && jamo(s)?.final === 4, // ㄴ
    ji: (s) => { const j = jamo(s); return j?.initial === 12 && (j.vowel === 20 || j.vowel === 6); }, // 지, 져, 졌
    h: (s) => jamo(s)?.initial === 18 && [0, 1].includes(jamo(s).vowel), // 하, 해, 했
    aeo: (s) => s === "아" || s === "어"
  };

  // Positions of each form in the expected chain: [{ label, positions: [{ index, test }] }].
  function parseForms(task, chain) {
    let cursor = 0;
    return (task.forms || []).map(([label, spec]) => {
      const positions = [];
      for (const segment of String(spec).split("+")) {
        const [text, test] = segment.split(":");
        const at = chain.indexOf(text, cursor);
        if (at < 0) return { label, positions: [] };
        for (let offset = 0; offset < text.length; offset += 1) positions.push({ index: at + offset, test: test || null });
        cursor = at;
      }
      return { label, positions };
    }).filter((form) => form.positions.length);
  }

  // Edit-distance alignment of expected syllables with recognised ones. With free ends
  // the expected text may sit anywhere inside the recognised one (the rest of the sentence
  // is ignored). Returns, for each expected syllable, the recognised index or -1, and the
  // expected indexes after which extra recognised syllables were inserted.
  function align(expected, actual, same, freeEnds) {
    const n = expected.length;
    const m = actual.length;
    const cost = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = 1; i <= n; i += 1) cost[i][0] = i;
    for (let j = 1; j <= m; j += 1) cost[0][j] = freeEnds ? 0 : j;
    for (let i = 1; i <= n; i += 1) {
      for (let j = 1; j <= m; j += 1) {
        cost[i][j] = Math.min(
          cost[i - 1][j - 1] + (same(i - 1, actual[j - 1]) ? 0 : 1),
          cost[i - 1][j] + 1,
          cost[i][j - 1] + 1
        );
      }
    }
    let j = m;
    if (freeEnds) for (let k = 0; k <= m; k += 1) if (cost[n][k] < cost[n][j]) j = k;
    const matched = new Array(n).fill(-1);
    const insertedAfter = new Set();
    const extra = new Set();
    let i = n;
    while (i > 0 && j > 0) {
      if (cost[i][j] === cost[i - 1][j - 1] + (same(i - 1, actual[j - 1]) ? 0 : 1)) {
        matched[i - 1] = j - 1; i -= 1; j -= 1;
      } else if (cost[i][j] === cost[i - 1][j] + 1) {
        i -= 1;
      } else {
        insertedAfter.add(i - 1); extra.add(j - 1); j -= 1;
      }
    }
    if (!freeEnds) for (let k = 0; k < j; k += 1) extra.add(k);
    return { matched, insertedAfter, extra };
  }

  function checkForms(task, text) {
    const chain = hangulOnly(task.expectedChain);
    const forms = parseForms(task, chain);
    const tests = new Array(chain.length).fill(null);
    forms.forEach((form) => form.positions.forEach((p) => { if (p.test) (tests[p.index] ||= []).push(p.test); }));
    const same = (index, syllable) => syllable === chain[index] || (tests[index] || []).some((name) => SYLLABLE_TESTS[name](syllable));
    const recognised = withoutObjectParticles(text).text;
    const { matched, insertedAfter } = align(chain, recognised, same, true);
    return forms.map((form) => {
      const indexes = form.positions.map((p) => p.index);
      const ok = form.positions.every((p) => {
        const syllable = recognised[matched[p.index]];
        if (matched[p.index] < 0 || !syllable) return false;
        return p.test ? SYLLABLE_TESTS[p.test](syllable) : syllable === chain[p.index];
      }) && !indexes.slice(0, -1).some((index) => insertedAfter.has(index) && indexes.includes(index + 1));
      return { label: form.label, ok };
    });
  }

  // correct: every form of the chain is in the main recognition result and the recogniser is
  // confident; review: the chain is complete only in a lower-ranked result, or confidence is
  // low (the recogniser may have "corrected" the learner); incorrect; unavailable.
  // Forms are scored on the main result. The main clause ending is not checked.
  function analyzeAnswer(task, recognition) {
    const empty = { check: "unavailable", forms: [], formsCorrect: null, formsTotal: null };
    if (!recognition || recognition.error || !hangulOnly(recognition.transcript) || !task?.forms?.length) return empty;
    const forms = checkForms(task, recognition.transcript);
    if (!forms.length) return empty;
    const formsCorrect = forms.filter((form) => form.ok).length;
    const complete = formsCorrect === forms.length;
    const completeElsewhere = recognition.alternatives.flat().some((text) => checkForms(task, text).every((form) => form.ok));
    let check = "incorrect";
    if (complete) check = recognition.confidence != null && recognition.confidence < LOW_CONFIDENCE ? "review" : "correct";
    else if (completeElsewhere) check = "review";
    return { check, forms, formsCorrect, formsTotal: forms.length };
  }

  // For the review screen: expected and recognised text with differing syllables marked.
  // Returns two arrays of { text, mark } where mark is "missing", "extra" or "".
  // chainOnly: the expected text is just the chain (free format), so the rest of the
  // recognised sentence is not marked.
  function diffForDisplay(expectedText, actualText, chainOnly = false) {
    const expectedParts = withoutObjectParticles(expectedText);
    const actualParts = withoutObjectParticles(actualText);
    const expected = expectedParts.text;
    const actual = actualParts.text;
    const { matched, extra } = align(expected, actual, (index, syllable) => syllable === expected[index], chainOnly);
    const wrongActual = new Set(extra);
    matched.forEach((j, i) => { if (j >= 0 && actual[j] !== expected[i]) wrongActual.add(j); });
    const okExpected = matched.map((j, i) => j >= 0 && actual[j] === expected[i]);
    // isOk gets the index among the syllables without particles; particles are never marked.
    const paint = (original, isParticle, isOk) => {
      let index = 0;
      let kept = 0;
      return Array.from(String(original || "")).map((char) => {
        if (!/[가-힣]/.test(char)) return { text: char, mark: "" };
        const particle = isParticle[index]; index += 1;
        if (particle) return { text: char, mark: "" };
        const ok = isOk(kept); kept += 1;
        return { text: char, mark: ok ? "" : "x" };
      });
    };
    return {
      expected: paint(expectedText, expectedParts.isParticle, (i) => okExpected[i]).map((part) => ({ ...part, mark: part.mark && "missing" })),
      actual: paint(actualText, actualParts.isParticle, (j) => !wrongActual.has(j)).map((part) => ({ ...part, mark: part.mark && "extra" }))
    };
  }

  return { detectSpeech, startRecognition, stopRecognition, analyzeAnswer, diffForDisplay, hangulOnly };
})();
