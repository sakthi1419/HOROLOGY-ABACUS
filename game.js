(() => {
  const LEVELS = [
    { id: 0, name: "I. Apprentice", rods: 2, maxTarget: 59, description: "Two brass rods · 0–59" },
    { id: 1, name: "II. Timekeeper", rods: 3, maxTarget: 399, description: "Three brass rods · 0–399" },
    { id: 2, name: "III. Horologist", rods: 4, maxTarget: 1999, description: "Four brass rods · 0–1,999" },
    { id: 3, name: "IV. Chronometer", rods: 4, maxTarget: 9999, description: "Four brass rods · 0–9,999" }
  ];

  const PLACE_LABELS = ["ONES (1)", "TENS (10)", "HUNDREDS (100)", "THOUSANDS"];

  let selectedLevel = LEVELS[0];
  let rodStates = [];
  let targetValue = 0;

  const mainMenu = document.getElementById("main-menu");
  const gameScreen = document.getElementById("game-screen");
  const btnStart = document.getElementById("btn-start");
  const btnLevels = document.getElementById("btn-levels");
  const btnInstructions = document.getElementById("btn-instructions");
  const btnBackMenu = document.getElementById("btn-back-menu");
  const btnResetBeads = document.getElementById("btn-reset-beads");
  const btnNextChallenge = document.getElementById("btn-next-challenge");

  const selectedLevelLabel = document.getElementById("selected-level-label");
  const hudLevelName = document.getElementById("hud-level-name");
  const targetValueEl = document.getElementById("target-value");
  const currentValueEl = document.getElementById("current-value");
  const abacusFrame = document.getElementById("abacus-frame");
  const statusMessage = document.getElementById("status-message");
  const levelGrid = document.getElementById("level-grid");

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
      card.innerHTML = `
        <span class="level-card-title">${level.name}</span>
        <span class="level-card-meta">${level.description}</span>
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
    const min = selectedLevel.id === 0 ? 1 : Math.pow(10, selectedLevel.rods - 2);
    targetValue = Math.floor(Math.random() * (selectedLevel.maxTarget - min + 1)) + min;
    rodStates = Array.from({ length: selectedLevel.rods }, () => ({ heaven: false, earth: 0 }));
    hudLevelName.textContent = selectedLevel.name;
    targetValueEl.textContent = targetValue.toLocaleString();
    statusMessage.textContent = "Slide the golden beads to match the target number.";
    statusMessage.classList.remove("success");
    btnNextChallenge.classList.add("hidden");
    renderAbacus();
    updateTotal();
  }

  function renderAbacus() {
    abacusFrame.innerHTML = "";
    for (let i = selectedLevel.rods - 1; i >= 0; i--) {
      const col = document.createElement("div");
      col.className = "rod-column";

      const heavenZone = document.createElement("div");
      heavenZone.className = "heaven-zone";
      const heavenBead = document.createElement("div");
      heavenBead.className = "bead" + (rodStates[i].heaven ? " active-heaven" : "");
      heavenBead.title = "Toggle 5";
      heavenBead.addEventListener("click", () => {
        rodStates[i].heaven = !rodStates[i].heaven;
        heavenBead.classList.toggle("active-heaven", rodStates[i].heaven);
        updateTotal();
      });
      heavenZone.appendChild(heavenBead);

      const earthZone = document.createElement("div");
      earthZone.className = "earth-zone";
      for (let b = 0; b < 4; b++) {
        const bead = document.createElement("div");
        const isActive = b < rodStates[i].earth;
        bead.className = "bead" + (isActive ? " active-earth" : "");
        bead.title = `Set earth beads to ${b + 1}`;
        bead.addEventListener("click", () => {
          rodStates[i].earth = rodStates[i].earth === b + 1 ? b : b + 1;
          renderAbacus();
          updateTotal();
        });
        earthZone.appendChild(bead);
      }

      const label = document.createElement("div");
      label.className = "rod-label";
      label.textContent = PLACE_LABELS[i] || `10^${i}`;

      col.appendChild(heavenZone);
      col.appendChild(earthZone);
      col.appendChild(label);
      abacusFrame.appendChild(col);
    }
  }

  function updateTotal() {
    let total = 0;
    for (let i = 0; i < rodStates.length; i++) {
      const digit = (rodStates[i].heaven ? 5 : 0) + rodStates[i].earth;
      total += digit * Math.pow(10, i);
    }
    currentValueEl.textContent = total.toLocaleString();

    if (total === targetValue) {
      statusMessage.textContent = "✦ Exact alignment achieved! Masterful horology.";
      statusMessage.classList.add("success");
      btnNextChallenge.classList.remove("hidden");
    } else {
      statusMessage.textContent = "Slide the golden beads to match the target number.";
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

  btnBackMenu.addEventListener("click", () => {
    showScreen(mainMenu);
  });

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

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".modal-overlay.open").forEach((m) => m.classList.remove("open"));
    }
  });

  renderLevelCards();
})();
