/**
 * Main Game controller: manages loop, state transitions, level loading, and HUD.
 */
class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.input = new InputHandler(canvas);
    this.renderer = new Renderer(this.ctx, canvas.width, canvas.height);

    this.mode = "menu"; // "menu" | "playing" | "paused" | "levelComplete" | "gameOver"
    this.levelIndex = 0;
    this.score = 0;
    this.coins = CONFIG.STARTING_COINS;
    this.rating = CONFIG.STARTING_RATING;
    this.timeLeft = 90;

    this.player = new Player(480, 340);
    this.enclosures = [];
    this.foodStations = [];
    this.visitors = [];

    this._lastTime = 0;
    this._rafId = null;

    this._cacheUI();
  }

  _cacheUI() {
    this.ui = {
      hud: document.getElementById("hud"),
      toolbar: document.getElementById("toolbar"),
      menu: document.getElementById("screen-menu"),
      pause: document.getElementById("screen-pause"),
      levelComplete: document.getElementById("screen-level-complete"),
      gameOver: document.getElementById("screen-gameover"),

      level: document.getElementById("hud-level"),
      time: document.getElementById("hud-time"),
      score: document.getElementById("hud-score"),
      target: document.getElementById("hud-target"),
      coins: document.getElementById("hud-coins"),
      happiness: document.getElementById("hud-happiness"),
      rating: document.getElementById("hud-rating"),
      completeSummary: document.getElementById("complete-summary"),
      gameoverSummary: document.getElementById("gameover-summary"),
      toolSlots: document.querySelectorAll(".tool-slot")
    };
  }

  start() {
    this._lastTime = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - this._lastTime) / 1000);
      this._lastTime = now;
      this.update(dt);
      this.render();
      this.input.endFrame();
      this._rafId = requestAnimationFrame(loop);
    };
    this._rafId = requestAnimationFrame(loop);
  }

  loadLevel(index) {
    this.levelIndex = Math.max(0, Math.min(CONFIG.LEVELS.length - 1, index));
    const level = CONFIG.LEVELS[this.levelIndex];

    this.score = 0;
    this.coins = CONFIG.STARTING_COINS;
    this.rating = CONFIG.STARTING_RATING;
    this.timeLeft = level.duration;

    this.player = new Player(480, 340);
    this.enclosures = level.enclosures.map((def) => new Enclosure(def));
    this.foodStations = level.foodStations.map((st) => ({ ...st }));
    this.visitors = [];

    this.setMode("playing");
    this.updateHUD();
  }

  setMode(mode) {
    this.mode = mode;
    this.ui.menu.classList.toggle("hidden", mode !== "menu");
    this.ui.pause.classList.toggle("hidden", mode !== "paused");
    this.ui.levelComplete.classList.toggle("hidden", mode !== "levelComplete");
    this.ui.gameOver.classList.toggle("hidden", mode !== "gameOver");

    const showInGameUI = mode === "playing" || mode === "paused";
    this.ui.hud.classList.toggle("hidden", !showInGameUI);
    this.ui.toolbar.classList.toggle("hidden", !showInGameUI);
  }

  selectTool(tool) {
    this.player.tool = tool;
    this.ui.toolSlots.forEach((slot) => {
      slot.classList.toggle("active", slot.dataset.tool === tool);
    });
  }

  togglePause() {
    if (this.mode === "playing") {
      this.setMode("paused");
    } else if (this.mode === "paused") {
      this.setMode("playing");
    }
  }

  update(dt) {
    if (this.input.wasPressed("KeyP") || this.input.wasPressed("Escape")) {
      this.togglePause();
    }

    if (this.mode !== "playing") return;

    // Tool shortcuts
    if (this.input.wasPressed("Digit1")) this.selectTool("food");
    if (this.input.wasPressed("Digit2")) this.selectTool("broom");
    if (this.input.wasPressed("Digit3")) this.selectTool("pet");

    const level = CONFIG.LEVELS[this.levelIndex];

    // Timer
    this.timeLeft = Math.max(0, this.timeLeft - dt);

    // Player movement
    this.player.update(dt, this.input, {
      width: this.canvas.width,
      height: this.canvas.height
    });

    // Animal needs decay
    for (const enc of this.enclosures) {
      for (const animal of enc.animals) {
        animal.update(dt, level.decayMultiplier);
      }
    }

    // End of shift check (gameplay interactions & win/fail polish arrive in next phase)
    if (this.timeLeft <= 0) {
      const avgHappy = this.getAverageHappiness();
      if (this.score >= level.targetScore && avgHappy >= level.minHappiness) {
        this.ui.completeSummary.textContent =
          `Score: ${this.score} / ${level.targetScore} | Happiness: ${Math.round(avgHappy)}%`;
        this.setMode("levelComplete");
      } else {
        this.ui.gameoverSummary.textContent =
          `Score: ${this.score} / ${level.targetScore} | Happiness: ${Math.round(avgHappy)}%`;
        this.setMode("gameOver");
      }
    }

    this.updateHUD();
  }

  getAverageHappiness() {
    let total = 0;
    let count = 0;
    for (const enc of this.enclosures) {
      for (const animal of enc.animals) {
        total += animal.happiness;
        count++;
      }
    }
    return count === 0 ? 100 : total / count;
  }

  updateHUD() {
    const level = CONFIG.LEVELS[this.levelIndex];
    this.ui.level.textContent = `${level.id} - ${level.name}`;
    this.ui.time.textContent = Math.ceil(this.timeLeft);
    this.ui.score.textContent = this.score;
    this.ui.target.textContent = level.targetScore;
    this.ui.coins.textContent = this.coins;
    this.ui.happiness.textContent = Math.round(this.getAverageHappiness());
    this.ui.rating.textContent = this.rating;
  }

  render() {
    this.renderer.render({
      player: this.player,
      enclosures: this.enclosures,
      foodStations: this.foodStations,
      visitors: this.visitors
    });
  }
}
