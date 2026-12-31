(() => {
  const LEVELS = [
    { id: 0, name: "I. Apprentice", rods: 2, maxTarget: 29, timeLimit: 90, description: "Guided beginner · 2 rods · 90s" },
    { id: 1, name: "II. Timekeeper", rods: 3, maxTarget: 999, timeLimit: 75, description: "Multi-column challenge · 3 rods · 75s" },
    { id: 2, name: "III. Horologist", rods: 4, maxTarget: 9999, timeLimit: 90, description: "Advanced calculations · 4 rods · 90s" },
    { id: 3, name: "IV. Chronometer", rods: 4, maxTarget: 9999, timeLimit: 75, description: "Rising-water challenge · 4 rods · 75s" },
    { id: 4, name: "V. Grand Master", rods: 4, maxTarget: 9999, timeLimit: 70, description: "Gears & mainspring · 4 rods · 70s" },
    { id: 5, name: "VI. Sovereign", rods: 4, maxTarget: 9999, timeLimit: 65, description: "Final trial · Water, gears & slips · 65s" }
  ];

  const LEVEL1_PUZZLES = [
    { target: 3, tip: "Tip: Slide 3 lower (Earth) beads UP on the ONES (1) rod." },
    { target: 5, tip: "Tip: Slide the upper (Heaven) bead DOWN on the ONES (1) rod for 5." },
    { target: 7, tip: "Tip: On ONES (1), combine the upper bead (5) with 2 lower beads (2)." },
    { target: 12, tip: "Tip: Move 1 lower bead on TENS (10) and 2 lower beads on ONES (1)." },
    { target: 15, tip: "Tip: Set TENS (10) to 1 and pull the upper bead (5) down on ONES (1)." },
    { target: 24, tip: "Tip: Set TENS (10) to 2 and slide all 4 lower beads UP on ONES (1)." }
  ];

  let level1Index = 0;

  const LEVEL2_PUZZLES = [
    { target: 125, tip: "Timekeeper Challenge: Balance all 3 columns (HUNDREDS, TENS, ONES) to reach 125." },
    { target: 248, tip: "Timekeeper Challenge: Match every rod accurately to form 248." },
    { target: 369, tip: "Timekeeper Challenge: Combine upper (5) and lower (1) beads across all 3 rods for 369." },
    { target: 514, tip: "Timekeeper Challenge: Use the Heaven bead on HUNDREDS (5) and balance TENS & ONES for 514." },
    { target: 738, tip: "Timekeeper Challenge: All 3 rods must align accurately to complete 738." },
    { target: 852, tip: "Master Timekeeper: Balance HUNDREDS (8), TENS (5), and ONES (2) before time runs out." }
  ];

  let level2Index = 0;

  const LEVEL3_PUZZLES = [
    { target: 1468, tip: "Horologist Trial: Balance all 4 columns carefully to assemble 1,468." },
    { target: 2739, tip: "Horologist Trial: Combine Heaven (5) and Earth (1) beads across all 4 rods for 2,739." },
    { target: 3854, tip: "Horologist Trial: Watch the column badges closely to reach 3,854." },
    { target: 4627, tip: "Horologist Trial: Precision is key — align THOUSANDS through ONES to 4,627." },
    { target: 5916, tip: "Horologist Trial: Set THOUSANDS (5) and HUNDREDS (9) before balancing 16." },
    { target: 6845, tip: "Grand Horologist Trial: Balance every rod to match 6,845 before time runs out." }
  ];

  let level3Index = 0;

  const LEVEL4_PUZZLES = [
    { target: 2986, tip: "Rising-Water Challenge: Water rises quickly! Balance 2,986 before time runs out." },
    { target: 4795, tip: "Rising-Water Challenge: Set the lower beads early while they are clear — target 4,795." },
    { target: 5879, tip: "Rising-Water Challenge: Match all 4 rods to 5,879 before the tide peaks." },
    { target: 7648, tip: "Rising-Water Challenge: Stay calm under the rising tide and balance 7,648." },
    { target: 8957, tip: "Rising-Water Challenge: High precision required across all 4 rods for 8,957." },
    { target: 9486, tip: "Final Chronometer Trial: Beat the rising water to lock in 9,486!" }
  ];

  let level4Index = 0;

  const LEVEL5_PUZZLES = [
    { target: 3948, tip: "Final Trial: Watch for rotating gears & slipping mainsprings! Lock in 3,948." },
    { target: 5769, tip: "Final Trial: If a mainspring slips a bead, quickly re-align it to reach 5,769." },
    { target: 6984, tip: "Final Trial: Keep all 4 rods balanced against the clockwork hazards for 6,984." },
    { target: 7859, tip: "Final Trial: Precision under pressure — balance every rod to 7,859." },
    { target: 8697, tip: "Final Trial: Stay sharp and re-align any slipped bead to match 8,697." },
    { target: 9768, tip: "Grand Master Finale: Conquer the gears and mainspring to seal 9,768!" }
  ];

  let level5Index = 0;
  let hazardInterval = null;

  const LEVEL6_PUZZLES = [
    { target: 4897, tip: "Ultimate Trial: Rising water AND moving hazards! Balance all 4 rods to 4,897." },
    { target: 6978, tip: "Ultimate Trial: Beat the tide and mainspring slips to lock in 6,978." },
    { target: 7869, tip: "Ultimate Trial: Set lower beads early and re-align any slips for 7,869." },
    { target: 8954, tip: "Ultimate Trial: All 4 columns must match 8,954 before the clock runs out." },
    { target: 9678, tip: "Ultimate Trial: Precision under the rising tide — assemble 9,678." },
    { target: 9895, tip: "Sovereign Finale: Conquer water, gears, and mainsprings to seal 9,895!" }
  ];

  let level6Index = 0;

  const PLACE_LABELS = ["ONES (1)", "TENS (10)", "HUNDREDS (100)", "THOUSANDS"];

  const STORAGE_KEY = "horology_abacus_progress_v1";

  let selectedLevel = LEVELS[0];
  let unlockedMaxLevel = 0;
  let completedLevels = new Set();
  let bestScores = {};
  let rodStates = [];

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || typeof data !== "object") return;

      if (Number.isInteger(data.unlockedMaxLevel)) {
        unlockedMaxLevel = Math.max(0, Math.min(LEVELS.length - 1, data.unlockedMaxLevel));
      }
      if (Array.isArray(data.completedLevels)) {
        completedLevels = new Set(
          data.completedLevels.filter((id) => Number.isInteger(id) && id >= 0 && id < LEVELS.length)
        );
      }
      if (data.bestScores && typeof data.bestScores === "object") {
        const clean = {};
        Object.keys(data.bestScores).forEach((k) => {
          const val = Number(data.bestScores[k]);
          if (Number.isFinite(val) && val >= 0) clean[k] = Math.floor(val);
        });
        bestScores = clean;
      }
    } catch {
      unlockedMaxLevel = 0;
      completedLevels = new Set();
      bestScores = {};
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          unlockedMaxLevel,
          completedLevels: Array.from(completedLevels),
          bestScores
        })
      );
    } catch {
      // Ignore storage quota or privacy-mode errors safely
    }
  }

  loadProgress();
  let targetValue = 0;
  let timeRemaining = 60;
  let timerInterval = null;
  let isPaused = false;
  let isGameOver = false;
  let score = 0;
  let scoredColumns = [];
  let levelCompletionAwarded = false;

  const mainMenu = document.getElementById("main-menu");
  const gameScreen = document.getElementById("game-screen");
  const btnStart = document.getElementById("btn-start");
  const btnLevels = document.getElementById("btn-levels");
  const btnInstructions = document.getElementById("btn-instructions");
  const btnBackMenu = document.getElementById("btn-back-menu");
  const btnResetBeads = document.getElementById("btn-reset-beads");
  const btnNextChallenge = document.getElementById("btn-next-challenge");
  const btnPause = document.getElementById("btn-pause");
  const btnSound = document.getElementById("btn-sound");
  const btnResume = document.getElementById("btn-resume");
  const btnPauseRestart = document.getElementById("btn-pause-restart");
  const btnPauseMenu = document.getElementById("btn-pause-menu");
  const btnRetry = document.getElementById("btn-retry");
  const btnGameoverMenu = document.getElementById("btn-gameover-menu");
  const btnVictoryNext = document.getElementById("btn-victory-next");
  const btnVictoryMenu = document.getElementById("btn-victory-menu");
  const victoryLevel = document.getElementById("victory-level");
  const victoryMessage = document.getElementById("victory-message");
  const victoryScore = document.getElementById("victory-score");

  const selectedLevelLabel = document.getElementById("selected-level-label");
  const hudLevelName = document.getElementById("hud-level-name");
  const targetValueEl = document.getElementById("target-value");
  const currentValueEl = document.getElementById("current-value");
  const timerDisplay = document.getElementById("timer-display");
  const scoreDisplay = document.getElementById("score-display");
  const hudScoreWrap = scoreDisplay ? scoreDisplay.closest(".hud-score") : null;
  const hudTimerWrap = timerDisplay.closest(".hud-timer");

  let soundEnabled = true;
  let audioCtx = null;

  function ensureAudio() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
  }

  function playTone(freq, duration, type = "triangle", volume = 0.08) {
    if (!soundEnabled) return;
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  function playClick() {
    playTone(520, 0.055, "triangle", 0.06);
  }

  function playBeadTick() {
    playTone(280, 0.065, "square", 0.045);
  }

  function playSlip() {
    playTone(170, 0.14, "sawtooth", 0.06);
  }

  function playWin() {
    if (!soundEnabled) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => playTone(f, 0.28, "triangle", 0.08), idx * 95);
    });
  }

  function playGameOver() {
    if (!soundEnabled) return;
    [220, 174.61].forEach((f, idx) => {
      setTimeout(() => playTone(f, 0.35, "sawtooth", 0.07), idx * 180);
    });
  }

  function addScore(points) {
    if (points <= 0) return;
    score += points;
    if (scoreDisplay) {
      scoreDisplay.textContent = score.toLocaleString();
    }
    if (hudScoreWrap) {
      hudScoreWrap.classList.remove("pop");
      void hudScoreWrap.offsetWidth;
      hudScoreWrap.classList.add("pop");
      setTimeout(() => hudScoreWrap.classList.remove("pop"), 450);
    }
  }
  const gameoverTarget = document.getElementById("gameover-target");
  const gameoverScore = document.getElementById("gameover-score");
  const risingWater = document.getElementById("rising-water");
  const mechanicalHazards = document.getElementById("mechanical-hazards");
  const beginnerTip = document.getElementById("beginner-tip");
  const abacusFrame = document.getElementById("abacus-frame");
  const statusMessage = document.getElementById("status-message");
  const levelGrid = document.getElementById("level-grid");

  function updateWaterLevel() {
    if (!risingWater) return;
    const isHighWater = selectedLevel.id === 3 || selectedLevel.id === 5;
    risingWater.classList.toggle("level-4-water", isHighWater);
    const elapsed = Math.max(0, selectedLevel.timeLimit - timeRemaining);
    const totalSteps = Math.max(1, Math.floor(selectedLevel.timeLimit / 10));
    const currentStep = Math.floor(elapsed / 10);
    const maxWaterHeight = isHighWater ? 54 : 42;
    const pct = Math.min(maxWaterHeight, (currentStep / totalSteps) * maxWaterHeight);
    risingWater.style.height = `${pct}%`;
  }

  function resetWaterLevel() {
    if (risingWater) {
      risingWater.classList.toggle("level-4-water", selectedLevel.id === 3 || selectedLevel.id === 5);
      risingWater.style.height = "0%";
    }
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function updateTimerUI() {
    timerDisplay.textContent = formatTime(timeRemaining);
    hudTimerWrap.classList.toggle("low", timeRemaining <= 10);
  }

  function stopTimer() {
    if (timerInterval !== null) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    stopMainspringHazard();
  }

  function stopMainspringHazard() {
    if (hazardInterval !== null) {
      clearInterval(hazardInterval);
      hazardInterval = null;
    }
  }

  function startMainspringHazard() {
    stopMainspringHazard();
    const hasHazards = selectedLevel.id === 4 || selectedLevel.id === 5;
    if (mechanicalHazards) {
      mechanicalHazards.classList.toggle("active", hasHazards);
    }
    if (!hasHazards) return;

    const slipPeriod = selectedLevel.id === 5 ? 12000 : 14000;

    hazardInterval = setInterval(() => {
      if (isPaused || isGameOver) return;
      // Pick a rod that currently has an active bead to slip
      const activeRods = [];
      for (let i = 0; i < rodStates.length; i++) {
        if (rodStates[i].earth > 0 || rodStates[i].heaven) activeRods.push(i);
      }
      if (activeRods.length === 0) return;

      const rodIdx = activeRods[Math.floor(Math.random() * activeRods.length)];
      if (rodStates[rodIdx].earth > 0) {
        rodStates[rodIdx].earth -= 1;
      } else {
        rodStates[rodIdx].heaven = false;
      }

      abacusFrame.classList.remove("mainspring-slip");
      void abacusFrame.offsetWidth;
      abacusFrame.classList.add("mainspring-slip");
      playSlip();

      renderAbacus();
      updateTotal();

      const colName = (PLACE_LABELS[rodIdx] || `10^${rodIdx}`).split(" ")[0];
      statusMessage.textContent = `⚠ Mainspring slip on ${colName}! Re-align to win.`;
    }, slipPeriod);
  }

  function startTimer() {
    stopTimer();
    timerInterval = setInterval(() => {
      if (isPaused || isGameOver) return;
      timeRemaining = Math.max(0, timeRemaining - 1);
      updateTimerUI();
      updateWaterLevel();
      if (timeRemaining === 0) {
        stopTimer();
        isGameOver = true;
        playGameOver();
        gameoverTarget.textContent = targetValue.toLocaleString();
        if (gameoverScore) {
          gameoverScore.textContent = score.toLocaleString();
        }
        openModal("gameover-modal");
      }
    }, 1000);
  }

  function openModal(id) {
    document.getElementById(id).classList.add("open");
  }

  function closeModal(id) {
    document.getElementById(id).classList.remove("open");
  }

  function showScreen(screen) {
    mainMenu.classList.remove("active");
    gameScreen.classList.remove("active");
    screen.classList.add("active");
  }

  function renderLevelCards() {
    levelGrid.innerHTML = "";
    LEVELS.forEach((level) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "level-card" + (level.id === selectedLevel.id ? " selected" : "");
      const isCompleted = completedLevels.has(level.id);
      const best = bestScores[level.id];
      const badgeHtml = isCompleted ? `<span class="level-card-badge">✓ Completed</span>` : "";
      const bestHtml = best ? `<span class="level-card-best">Best: ${best.toLocaleString()} pts</span>` : "";
      card.innerHTML = `
        <span class="level-card-title">${level.name}</span>
        <span class="level-card-meta">${level.description}</span>
        ${badgeHtml}
        ${bestHtml}
      `;
      card.addEventListener("click", () => {
        selectedLevel = level;
        selectedLevelLabel.textContent = level.name;
        renderLevelCards();
        closeModal("levels-modal");
      });
      levelGrid.appendChild(card);
    });
  }

  function newChallenge() {
    isPaused = false;
    isGameOver = false;
    document.body.classList.remove("game-paused");
    closeModal("pause-modal");
    closeModal("gameover-modal");
    closeModal("victory-modal");
    if (selectedLevel.id === 0) {
      const puzzle = LEVEL1_PUZZLES[level1Index % LEVEL1_PUZZLES.length];
      targetValue = puzzle.target;
      level1Index++;
      if (beginnerTip) {
        beginnerTip.textContent = puzzle.tip;
        beginnerTip.classList.remove("hidden");
      }
    } else if (selectedLevel.id === 1) {
      const puzzle = LEVEL2_PUZZLES[level2Index % LEVEL2_PUZZLES.length];
      targetValue = puzzle.target;
      level2Index++;
      if (beginnerTip) {
        beginnerTip.textContent = puzzle.tip;
        beginnerTip.classList.remove("hidden");
      }
    } else if (selectedLevel.id === 2) {
      const puzzle = LEVEL3_PUZZLES[level3Index % LEVEL3_PUZZLES.length];
      targetValue = puzzle.target;
      level3Index++;
      if (beginnerTip) {
        beginnerTip.textContent = puzzle.tip;
        beginnerTip.classList.remove("hidden");
      }
    } else if (selectedLevel.id === 3) {
      const puzzle = LEVEL4_PUZZLES[level4Index % LEVEL4_PUZZLES.length];
      targetValue = puzzle.target;
      level4Index++;
      if (beginnerTip) {
        beginnerTip.textContent = puzzle.tip;
        beginnerTip.classList.remove("hidden");
      }
    } else if (selectedLevel.id === 4) {
      const puzzle = LEVEL5_PUZZLES[level5Index % LEVEL5_PUZZLES.length];
      targetValue = puzzle.target;
      level5Index++;
      if (beginnerTip) {
        beginnerTip.textContent = puzzle.tip;
        beginnerTip.classList.remove("hidden");
      }
    } else if (selectedLevel.id === 5) {
      const puzzle = LEVEL6_PUZZLES[level6Index % LEVEL6_PUZZLES.length];
      targetValue = puzzle.target;
      level6Index++;
      if (beginnerTip) {
        beginnerTip.textContent = puzzle.tip;
        beginnerTip.classList.remove("hidden");
      }
    } else {
      const min = Math.pow(10, selectedLevel.rods - 2);
      targetValue = Math.floor(Math.random() * (selectedLevel.maxTarget - min + 1)) + min;
      if (beginnerTip) {
        beginnerTip.classList.add("hidden");
      }
    }
    rodStates = Array.from({ length: selectedLevel.rods }, () => ({ heaven: false, earth: 0 }));
    scoredColumns = Array.from({ length: selectedLevel.rods }, () => false);
    levelCompletionAwarded = false;
    timeRemaining = selectedLevel.timeLimit;
    updateTimerUI();
    resetWaterLevel();
    hudLevelName.textContent = selectedLevel.name;
    targetValueEl.textContent = targetValue.toLocaleString();
    statusMessage.textContent = "Slide the golden beads to match the target number.";
    statusMessage.classList.remove("success");
    btnNextChallenge.classList.add("hidden");
    renderAbacus();
    updateTotal();
    startTimer();
    startMainspringHazard();
  }

  const HEAVEN_TRAVEL = 52;
  const EARTH_TRAVEL = 44;

  function attachHeavenDrag(bead, colIndex) {
    bead.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      bead.setPointerCapture(e.pointerId);
      const startY = e.clientY;
      const baseOffset = rodStates[colIndex].heaven ? HEAVEN_TRAVEL : 0;
      let moved = false;

      bead.classList.add("dragging");

      const onMove = (ev) => {
        const dy = ev.clientY - startY;
        if (Math.abs(dy) > 4) moved = true;
        const clamped = Math.max(0, Math.min(HEAVEN_TRAVEL, baseOffset + dy));
        bead.style.transform = `translateY(${clamped}px)`;
      };

      const onUp = (ev) => {
        bead.releasePointerCapture(ev.pointerId);
        bead.removeEventListener("pointermove", onMove);
        bead.removeEventListener("pointerup", onUp);
        bead.removeEventListener("pointercancel", onUp);
        bead.classList.remove("dragging");
        bead.style.transform = "";

        if (!moved) {
          rodStates[colIndex].heaven = !rodStates[colIndex].heaven;
        } else {
          const finalOffset = Math.max(0, Math.min(HEAVEN_TRAVEL, baseOffset + (ev.clientY - startY)));
          rodStates[colIndex].heaven = finalOffset >= HEAVEN_TRAVEL / 2;
        }
        bead.classList.toggle("active-heaven", rodStates[colIndex].heaven);
        playBeadTick();
        updateTotal();
      };

      bead.addEventListener("pointermove", onMove);
      bead.addEventListener("pointerup", onUp);
      bead.addEventListener("pointercancel", onUp);
    });
  }

  function attachEarthDrag(bead, colIndex, beadIndex) {
    bead.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      bead.setPointerCapture(e.pointerId);
      const startY = e.clientY;
      const isActive = beadIndex < rodStates[colIndex].earth;
      const baseOffset = isActive ? -EARTH_TRAVEL : 0;
      let moved = false;

      bead.classList.add("dragging");

      const onMove = (ev) => {
        const dy = ev.clientY - startY;
        if (Math.abs(dy) > 4) moved = true;
        const clamped = Math.max(-EARTH_TRAVEL, Math.min(0, baseOffset + dy));
        bead.style.transform = `translateY(${clamped}px)`;
      };

      const onUp = (ev) => {
        bead.releasePointerCapture(ev.pointerId);
        bead.removeEventListener("pointermove", onMove);
        bead.removeEventListener("pointerup", onUp);
        bead.removeEventListener("pointercancel", onUp);
        bead.classList.remove("dragging");
        bead.style.transform = "";

        if (!moved) {
          rodStates[colIndex].earth = rodStates[colIndex].earth === beadIndex + 1 ? beadIndex : beadIndex + 1;
        } else {
          const finalOffset = Math.max(-EARTH_TRAVEL, Math.min(0, baseOffset + (ev.clientY - startY)));
          const shouldBeActive = finalOffset <= -EARTH_TRAVEL / 2;
          if (shouldBeActive) {
            rodStates[colIndex].earth = Math.max(rodStates[colIndex].earth, beadIndex + 1);
          } else {
            rodStates[colIndex].earth = Math.min(rodStates[colIndex].earth, beadIndex);
          }
        }
        renderAbacus();
        playBeadTick();
        updateTotal();
      };

      bead.addEventListener("pointermove", onMove);
      bead.addEventListener("pointerup", onUp);
      bead.addEventListener("pointercancel", onUp);
    });
  }

  let selectedRodIndex = 0; // 0 = ONES (rightmost)

  function renderAbacus() {
    abacusFrame.innerHTML = "";
    if (selectedRodIndex >= selectedLevel.rods) selectedRodIndex = 0;
    for (let i = selectedLevel.rods - 1; i >= 0; i--) {
      const col = document.createElement("div");
      col.className = "rod-column" + (i === selectedRodIndex ? " kbd-selected" : "");
      col.dataset.rodIndex = String(i);

      const heavenZone = document.createElement("div");
      heavenZone.className = "heaven-zone";
      const heavenBead = document.createElement("div");
      heavenBead.className = "bead" + (rodStates[i].heaven ? " active-heaven" : "");
      heavenBead.title = "Drag or click to toggle 5";
      attachHeavenDrag(heavenBead, i);
      heavenZone.appendChild(heavenBead);

      const earthZone = document.createElement("div");
      earthZone.className = "earth-zone";
      for (let b = 0; b < 4; b++) {
        const bead = document.createElement("div");
        const isActive = b < rodStates[i].earth;
        bead.className = "bead" + (isActive ? " active-earth" : "");
        bead.title = `Drag or click to set earth beads (${b + 1})`;
        attachEarthDrag(bead, i, b);
        earthZone.appendChild(bead);
      }

      const label = document.createElement("div");
      label.className = "rod-label";
      label.textContent = PLACE_LABELS[i] || `10^${i}`;

      const readout = document.createElement("div");
      readout.className = "col-readout";
      readout.id = `col-readout-${i}`;

      col.appendChild(heavenZone);
      col.appendChild(earthZone);
      col.appendChild(label);
      col.appendChild(readout);
      abacusFrame.appendChild(col);
    }
  }

  function updateTotal() {
    let total = 0;
    let correctColumns = 0;
    const incorrectLabels = [];

    for (let i = 0; i < rodStates.length; i++) {
      const place = Math.pow(10, i);
      const colDigit = (rodStates[i].heaven ? 5 : 0) + rodStates[i].earth;
      const targetDigit = Math.floor(targetValue / place) % 10;
      const isCorrect = colDigit === targetDigit;

      total += colDigit * place;
      if (isCorrect) {
        correctColumns++;
        if (!scoredColumns[i]) {
          scoredColumns[i] = true;
          addScore(25);
        }
      } else {
        incorrectLabels.unshift((PLACE_LABELS[i] || `10^${i}`).split(" ")[0]);
      }

      const readout = document.getElementById(`col-readout-${i}`);
      if (readout) {
        readout.textContent = isCorrect ? `${colDigit} ✓` : `${colDigit} (${targetDigit})`;
        readout.classList.toggle("correct", isCorrect);
        readout.classList.toggle("incorrect", !isCorrect);
        readout.title = isCorrect
          ? `Column value ${colDigit * place} matches target`
          : `Column value is ${colDigit * place}; target digit is ${targetDigit}`;
      }
    }

    currentValueEl.textContent = total.toLocaleString();

    const allColumnsBalanced = correctColumns === rodStates.length;

    if (allColumnsBalanced && total === targetValue) {
      stopTimer();
      let bonusNote = "";
      if (!levelCompletionAwarded) {
        levelCompletionAwarded = true;
        playWin();
        const speedBonus = timeRemaining * 5;
        const completionPoints = 150 + speedBonus;
        addScore(completionPoints);
        bonusNote = ` (+${completionPoints} pts incl. +${speedBonus} speed bonus)`;
      }
      statusMessage.textContent =
        (selectedLevel.id === 0
          ? "✦ Puzzle Complete! Well done, Apprentice."
          : selectedLevel.id === 1
            ? "✦ All 3 columns balanced! Excellent work, Timekeeper."
            : selectedLevel.id === 2
              ? "✦ Masterful precision! All 4 columns aligned, Horologist."
              : selectedLevel.id === 4
                ? "✦ Grand Master Victory! You conquered the gears and mainspring!"
                : selectedLevel.id === 5
                  ? "✦ Sovereign Victory! You mastered water, gears, and mainsprings!"
                  : "✦ Exact alignment achieved! Masterful horology.") + bonusNote;
      statusMessage.classList.add("success");
      btnNextChallenge.classList.remove("hidden");

      const isFinalLevel = selectedLevel.id === LEVELS.length - 1;
      completedLevels.add(selectedLevel.id);
      if (!bestScores[selectedLevel.id] || score > bestScores[selectedLevel.id]) {
        bestScores[selectedLevel.id] = score;
      }
      if (!isFinalLevel && selectedLevel.id + 1 > unlockedMaxLevel) {
        unlockedMaxLevel = selectedLevel.id + 1;
      }
      saveProgress();
      renderLevelCards();

      if (victoryLevel) {
        victoryLevel.textContent = `Level ${selectedLevel.id + 1} (${selectedLevel.name})`;
      }
      if (victoryMessage) {
        victoryMessage.innerHTML = isFinalLevel
          ? `Grand Completion! You mastered every horology trial and conquered <strong>All 6 Levels</strong>!`
          : `You completed <strong>Level ${selectedLevel.id + 1} (${selectedLevel.name})</strong> with exact precision!${bonusNote}`;
      }
      if (victoryScore) {
        victoryScore.textContent = score.toLocaleString();
      }
      if (btnVictoryNext) {
        btnVictoryNext.classList.toggle("hidden", isFinalLevel);
      }
      openModal("victory-modal");
    } else {
      const adjustHint =
        incorrectLabels.length > 0 ? ` · Adjust: ${incorrectLabels.join(", ")}` : "";
      statusMessage.textContent = `${correctColumns} of ${rodStates.length} columns aligned${adjustHint}`;
      statusMessage.classList.remove("success");
      btnNextChallenge.classList.add("hidden");
    }
  }

  // Event Listeners
  btnStart.addEventListener("click", () => {
    showScreen(gameScreen);
    newChallenge();
  });

  btnLevels.addEventListener("click", () => {
    renderLevelCards();
    openModal("levels-modal");
  });

  btnInstructions.addEventListener("click", () => {
    openModal("instructions-modal");
  });

  function returnToMainMenu() {
    stopTimer();
    isPaused = false;
    isGameOver = false;
    document.body.classList.remove("game-paused");
    if (mechanicalHazards) {
      mechanicalHazards.classList.remove("active");
    }
    closeModal("pause-modal");
    closeModal("gameover-modal");
    closeModal("victory-modal");
    showScreen(mainMenu);
  }

  btnBackMenu.addEventListener("click", returnToMainMenu);

  if (btnSound) {
    btnSound.addEventListener("click", () => {
      soundEnabled = !soundEnabled;
      btnSound.textContent = soundEnabled ? "Sound: On" : "Sound: Off";
      btnSound.setAttribute("aria-pressed", String(soundEnabled));
      if (soundEnabled) playClick();
    });
  }

  btnPause.addEventListener("click", () => {
    if (isGameOver) return;
    playClick();
    isPaused = true;
    document.body.classList.add("game-paused");
    stopTimer();
    openModal("pause-modal");
  });

  btnResume.addEventListener("click", () => {
    playClick();
    isPaused = false;
    document.body.classList.remove("game-paused");
    closeModal("pause-modal");
    if (timeRemaining > 0 && !isGameOver) {
      startTimer();
      startMainspringHazard();
    }
  });

  if (btnPauseRestart) {
    btnPauseRestart.addEventListener("click", () => {
      playClick();
      document.body.classList.remove("game-paused");
      newChallenge();
    });
  }

  btnPauseMenu.addEventListener("click", returnToMainMenu);

  btnRetry.addEventListener("click", () => {
    playClick();
    newChallenge();
  });

  btnGameoverMenu.addEventListener("click", returnToMainMenu);

  if (btnVictoryNext) {
    btnVictoryNext.addEventListener("click", () => {
      playClick();
      closeModal("victory-modal");
      const nextIdx = selectedLevel.id + 1;
      if (nextIdx < LEVELS.length) {
        selectedLevel = LEVELS[nextIdx];
        if (nextIdx > unlockedMaxLevel) unlockedMaxLevel = nextIdx;
        selectedLevelLabel.textContent = selectedLevel.name;
        renderLevelCards();
        newChallenge();
      }
    });
  }

  if (btnVictoryMenu) {
    btnVictoryMenu.addEventListener("click", () => {
      playClick();
      returnToMainMenu();
    });
  }

  btnResetBeads.addEventListener("click", () => {
    rodStates = Array.from({ length: selectedLevel.rods }, () => ({ heaven: false, earth: 0 }));
    renderAbacus();
    updateTotal();
  });

  btnNextChallenge.addEventListener("click", newChallenge);

  document.querySelectorAll("[data-close]").forEach((el) => {
    el.addEventListener("click", () => closeModal(el.getAttribute("data-close")));
  });

  document.querySelectorAll(".modal-overlay").forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) overlay.classList.remove("open");
    });
  });

  function updateSelectedRodUI() {
    abacusFrame.querySelectorAll(".rod-column").forEach((col) => {
      const idx = Number(col.dataset.rodIndex);
      col.classList.toggle("kbd-selected", idx === selectedRodIndex);
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (document.getElementById("pause-modal").classList.contains("open")) {
        btnResume.click();
        return;
      }
      document.querySelectorAll(".modal-overlay.open").forEach((m) => m.classList.remove("open"));
      return;
    }

    const inGame = gameScreen.classList.contains("active");
    if (!inGame) return;

    const modalOpen = Boolean(document.querySelector(".modal-overlay.open"));
    const key = e.key.toLowerCase();

    if (key === "p" && !isGameOver) {
      e.preventDefault();
      if (isPaused) {
        btnResume.click();
      } else {
        btnPause.click();
      }
      return;
    }

    if (key === "m" && btnSound) {
      e.preventDefault();
      btnSound.click();
      return;
    }

    if (modalOpen || isPaused || isGameOver) return;

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      selectedRodIndex = Math.min(selectedLevel.rods - 1, selectedRodIndex + 1);
      updateSelectedRodUI();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      selectedRodIndex = Math.max(0, selectedRodIndex - 1);
      updateSelectedRodUI();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (rodStates[selectedRodIndex].earth < 4) {
        rodStates[selectedRodIndex].earth += 1;
        playBeadTick();
        renderAbacus();
        updateTotal();
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (rodStates[selectedRodIndex].earth > 0) {
        rodStates[selectedRodIndex].earth -= 1;
        playBeadTick();
        renderAbacus();
        updateTotal();
      }
    } else if (e.key === " " || e.key === "5" || key === "h") {
      e.preventDefault();
      rodStates[selectedRodIndex].heaven = !rodStates[selectedRodIndex].heaven;
      playBeadTick();
      renderAbacus();
      updateTotal();
    } else if (key === "r") {
      e.preventDefault();
      btnResetBeads.click();
    }
  });

  renderLevelCards();
})();
