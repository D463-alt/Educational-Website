/* ==========================================================================
   quiz.js — quiz engine: question flow, per-question timer, scoring,
   progress autosave, and a localStorage leaderboard
   ========================================================================== */

(function () {
  "use strict";

  const QUESTIONS = [
    {
      q: "Which HTML tag is used to link an external CSS file?",
      options: ["<style>", "<link>", "<script>", "<css>"],
      answer: 1
    },
    {
      q: "Which CSS property changes text color?",
      options: ["font-color", "text-color", "color", "background-color"],
      answer: 2
    },
    {
      q: "Which layout system arranges items in a single row or column?",
      options: ["Grid", "Flexbox", "Float", "Table"],
      answer: 1
    },
    {
      q: "What does DOM stand for?",
      options: ["Document Object Model", "Data Object Method", "Display Order Markup", "Document Order Model"],
      answer: 0
    },
    {
      q: "Which keyword declares a block-scoped variable in JavaScript?",
      options: ["var", "let", "global", "static"],
      answer: 1
    },
    {
      q: "Which method converts a JSON string into a JavaScript object?",
      options: ["JSON.stringify()", "JSON.toObject()", "JSON.parse()", "Object.fromJSON()"],
      answer: 2
    },
    {
      q: "Which CSS unit is relative to the root element's font size?",
      options: ["em", "rem", "vh", "px"],
      answer: 1
    },
    {
      q: "Which array method creates a new array with only elements that pass a test?",
      options: ["map()", "filter()", "reduce()", "forEach()"],
      answer: 1
    },
    {
      q: "Which HTTP method is typically used to submit new data to a server?",
      options: ["GET", "POST", "HEAD", "TRACE"],
      answer: 1
    },
    {
      q: "Which browser storage persists data even after the browser is closed?",
      options: ["sessionStorage", "cookies only", "localStorage", "in-memory variables"],
      answer: 2
    },
    {
      q: "Which CSS property is used to create space inside an element's border?",
      options: ["margin", "padding", "gap", "inset"],
      answer: 1
    },
    {
      q: "In JavaScript, what does '===' check that '==' does not?",
      options: ["Nothing, they're identical", "Type, in addition to value", "Only value, not type", "Reference only"],
      answer: 1
    }
  ];

  const SECONDS_PER_QUESTION = 25;
  const PROGRESS_KEY = "slh_quiz_progress";
  const LEADERBOARD_KEY = "slh_quiz_leaderboard";

  const startScreen = document.querySelector("[data-quiz-start]");
  const playScreen = document.querySelector("[data-quiz-play]");
  const resultScreen = document.querySelector("[data-quiz-result]");
  if (!startScreen || !playScreen || !resultScreen) return;

  const startBtn = document.querySelector("[data-quiz-start-btn]");
  const resumeBanner = document.querySelector("[data-quiz-resume]");
  const resumeBtn = document.querySelector("[data-quiz-resume-btn]");
  const discardBtn = document.querySelector("[data-quiz-discard-btn]");

  const qIndexEl = document.querySelector("[data-quiz-index]");
  const qTotalEl = document.querySelector("[data-quiz-total]");
  const qTextEl = document.querySelector("[data-quiz-question]");
  const optionsEl = document.querySelector("[data-quiz-options]");
  const timerEl = document.querySelector("[data-quiz-timer]");
  const progressBarEl = document.querySelector("[data-quiz-progressbar]");
  const nextBtn = document.querySelector("[data-quiz-next]");

  const scoreEl = document.querySelector("[data-quiz-score]");
  const scoreOutOfEl = document.querySelector("[data-quiz-score-outof]");
  const resultMsgEl = document.querySelector("[data-quiz-message]");
  const retakeBtn = document.querySelector("[data-quiz-retake]");
  const saveScoreForm = document.querySelector("[data-quiz-save-form]");
  const leaderboardEl = document.querySelector("[data-quiz-leaderboard]");

  let current = 0;
  let score = 0;
  let selected = null;
  let timeLeft = SECONDS_PER_QUESTION;
  let timerId = null;
  let answers = [];

  qTotalEl.textContent = QUESTIONS.length;

  /* ---------- Progress persistence ---------- */
  function saveProgress() {
    localStorage.setItem(
      PROGRESS_KEY,
      JSON.stringify({ current: current, score: score, answers: answers })
    );
  }
  function clearProgress() { localStorage.removeItem(PROGRESS_KEY); }
  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(PROGRESS_KEY));
    } catch (e) { return null; }
  }

  function checkForSavedProgress() {
    const saved = loadProgress();
    if (saved && saved.current > 0 && saved.current < QUESTIONS.length) {
      resumeBanner.style.display = "flex";
      resumeBanner.querySelector("[data-quiz-resume-text]").textContent =
        "You have an unfinished attempt — question " + (saved.current + 1) + " of " + QUESTIONS.length + ".";
    }
  }

  /* ---------- Timer ---------- */
  function startTimer() {
    clearInterval(timerId);
    timeLeft = SECONDS_PER_QUESTION;
    updateTimerUI();
    timerId = setInterval(function () {
      timeLeft--;
      updateTimerUI();
      if (timeLeft <= 0) {
        clearInterval(timerId);
        lockOptions();
        setTimeout(goNext, 700);
      }
    }, 1000);
  }
  function updateTimerUI() {
    timerEl.textContent = timeLeft + "s";
    timerEl.classList.toggle("timer-low", timeLeft <= 8);
  }

  /* ---------- Render question ---------- */
  function renderQuestion() {
    const item = QUESTIONS[current];
    selected = null;
    qIndexEl.textContent = current + 1;
    qTextEl.textContent = item.q;
    progressBarEl.style.width = ((current) / QUESTIONS.length) * 100 + "%";
    nextBtn.disabled = true;
    nextBtn.textContent = current === QUESTIONS.length - 1 ? "Finish quiz" : "Next question";

    // Built with DOM methods (not innerHTML) so option text containing
    // characters like < > (e.g. "<style>", "<link>") renders as plain
    // text instead of being parsed as real HTML tags.
    optionsEl.innerHTML = "";
    item.options.forEach(function (opt, i) {
      const btn = document.createElement("button");
      btn.className = "quiz-option";
      btn.type = "button";
      btn.setAttribute("data-option", i);

      const letter = document.createElement("span");
      letter.className = "quiz-option-letter";
      letter.textContent = String.fromCharCode(65 + i);

      const label = document.createElement("span");
      label.textContent = opt;

      btn.appendChild(letter);
      btn.appendChild(label);
      optionsEl.appendChild(btn);
    });

    startTimer();
  }

  function lockOptions() {
    optionsEl.querySelectorAll(".quiz-option").forEach(function (btn) {
      btn.disabled = true;
    });
    const item = QUESTIONS[current];
    optionsEl.querySelectorAll(".quiz-option").forEach(function (btn) {
      const i = Number(btn.getAttribute("data-option"));
      if (i === item.answer) btn.classList.add("correct");
      else if (i === selected) btn.classList.add("incorrect");
    });
  }

  optionsEl && optionsEl.addEventListener("click", function (e) {
    const btn = e.target.closest(".quiz-option");
    if (!btn || btn.disabled) return;
    selected = Number(btn.getAttribute("data-option"));
    optionsEl.querySelectorAll(".quiz-option").forEach(function (b) { b.classList.remove("selected"); });
    btn.classList.add("selected");
    nextBtn.disabled = false;
  });

  function goNext() {
    clearInterval(timerId);
    const item = QUESTIONS[current];
    const correct = selected === item.answer;
    if (selected !== null) lockOptions();
    if (correct) score++;
    answers.push({ q: current, selected: selected, correct: correct });

    current++;
    saveProgress();

    if (current >= QUESTIONS.length) {
      finishQuiz();
    } else {
      renderQuestion();
    }
  }

  nextBtn && nextBtn.addEventListener("click", goNext);

  /* ---------- Finish + results ---------- */
  function finishQuiz() {
    clearInterval(timerId);
    playScreen.style.display = "none";
    resultScreen.style.display = "block";
    progressBarEl.style.width = "100%";

    scoreEl.textContent = score;
    scoreOutOfEl.textContent = QUESTIONS.length;

    const pct = Math.round((score / QUESTIONS.length) * 100);
    let message = "Nice effort — a bit more review will help.";
    if (pct >= 90) message = "Outstanding! You've mastered this material.";
    else if (pct >= 70) message = "Great work — you have a solid grasp of the basics.";
    else if (pct >= 50) message = "Good start — revisit a few topics and try again.";

    resultMsgEl.textContent = message;
    clearProgress();
    renderLeaderboard();
  }

  retakeBtn && retakeBtn.addEventListener("click", function () {
    current = 0; score = 0; answers = [];
    clearProgress();
    resultScreen.style.display = "none";
    startScreen.style.display = "block";
    resumeBanner.style.display = "none";
  });

  /* ---------- Start / resume ---------- */
  function beginQuiz(fromSaved) {
    startScreen.style.display = "none";
    playScreen.style.display = "block";
    resultScreen.style.display = "none";

    if (fromSaved) {
      const saved = loadProgress();
      if (saved) {
        current = saved.current;
        score = saved.score;
        answers = saved.answers || [];
      }
    } else {
      current = 0; score = 0; answers = [];
      clearProgress();
    }
    renderQuestion();
  }

  startBtn && startBtn.addEventListener("click", function () { beginQuiz(false); });
  resumeBtn && resumeBtn.addEventListener("click", function () { beginQuiz(true); });
  discardBtn && discardBtn.addEventListener("click", function () {
    clearProgress();
    resumeBanner.style.display = "none";
  });

  /* ---------- Leaderboard ---------- */
  function getLeaderboard() {
    try {
      return JSON.parse(localStorage.getItem(LEADERBOARD_KEY)) || [];
    } catch (e) { return []; }
  }
  function renderLeaderboard() {
    if (!leaderboardEl) return;
    const board = getLeaderboard()
      .sort(function (a, b) { return b.score - a.score || a.name.localeCompare(b.name); })
      .slice(0, 8);

    if (!board.length) {
      leaderboardEl.innerHTML = '<p class="field-hint">No scores saved yet — be the first on the board.</p>';
      return;
    }
    leaderboardEl.innerHTML =
      '<ol class="leaderboard-list">' +
      board
        .map(function (entry, i) {
          return (
            "<li><span class='lb-rank'>" + (i + 1) + "</span>" +
            "<span class='lb-name'>" + entry.name + "</span>" +
            "<span class='lb-score'>" + entry.score + "/" + QUESTIONS.length + "</span></li>"
          );
        })
        .join("") +
      "</ol>";
  }

  saveScoreForm && saveScoreForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const input = saveScoreForm.querySelector('[name="player"]');
    const name = input.value.trim();
    if (!name) return;
    const board = getLeaderboard();
    board.push({ name: name, score: score, date: new Date().toISOString() });
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(board));
    input.value = "";
    renderLeaderboard();
  });

  checkForSavedProgress();
  renderLeaderboard();
})();
