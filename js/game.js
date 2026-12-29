/**
 * Main Game controller: manages loop, state transitions, level loading, and HUD.
 */
class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.input = new InputHandler(canvas);
    this.audio = new AudioManager();
    this.renderer = new Renderer(this.ctx, canvas.width, canvas.height);

    this.mode = "menu"; // "menu" | "playing" | "paused" | "levelComplete" | "gameOver"
    this.levelIndex = 0;
    this.score = 0;
    this.highScore = Number(localStorage.getItem("zookeeper_high_score") || 0);
    this.scoreStats = { fed: 0, cleaned: 0, happyVisitors: 0, penalties: 0 };
    this.coins = CONFIG.STARTING_COINS;
    this.rating = CONFIG.STARTING_RATING;
    this.timeLeft = 90;

    this.player = new Player(480, 340);
    this.enclosures = [];
    this.foodStations = [];
    this.visitors = [];
    this.blockers = [];
    this.blockerHitCooldown = 0;
    this.visitorSpawnTimer = 3;
    this.maxVisitors = 6;
    this.careStreakTimer = 0;
    this.neglectCooldown = 0;
    this.neglectWarnings = 0;
    this.tutorialMoved = false;
    this.popups = [];
    this.particles = [];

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
      food: document.getElementById("hud-food"),
      habitat: document.getElementById("hud-habitat"),
      visitors: document.getElementById("hud-visitors"),
      rating: document.getElementById("hud-rating"),
      toolbarHint: document.getElementById("toolbar-hint"),
      completeStars: document.getElementById("complete-stars"),
      completeTitle: document.getElementById("complete-title"),
      completeMessage: document.getElementById("complete-message"),
      completeSummary: document.getElementById("complete-summary"),
      gameoverMessage: document.getElementById("gameover-message"),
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
    this.highScore = Number(localStorage.getItem("zookeeper_high_score") || 0);
    this.scoreStats = { fed: 0, cleaned: 0, happyVisitors: 0, penalties: 0 };
    this.coins = CONFIG.STARTING_COINS;
    this.rating = CONFIG.STARTING_RATING;
    this.timeLeft = level.duration;
    this.warnedLowTime = false;

    this.player = new Player(480, 340);
    this.enclosures = level.enclosures.map(
      (def) => new Enclosure({ ...def, warningThreshold: level.habitatWarningThreshold || 55 })
    );
    this.foodStations = level.foodStations.map((st) => ({ ...st }));
    this.visitors = [];
    this.blockers = (level.blockers || []).map((b) => new Blocker(b));
    this.blockerHitCooldown = 0;
    this.visitorSpawnTimer = 2.5;
    this.maxVisitors = level.maxVisitors || (level.id === 1 ? 6 : 12);
    this.careStreakTimer = 0;
    this.neglectCooldown = 0;
    this.neglectWarnings = 0;
    this.tutorialMoved = false;
    this.popups = [];
    this.particles = [];

    this.setMode("playing");
    this.audio.startMusic();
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
      this.audio.stopMusic();
      this.setMode("paused");
    } else if (this.mode === "paused") {
      this.setMode("playing");
      this.audio.startMusic();
    }
  }

  update(dt) {
    if (this.input.wasPressed("KeyP") || this.input.wasPressed("Escape")) {
      this.togglePause();
    }
    if (this.input.wasPressed("KeyR") && (this.mode === "playing" || this.mode === "paused")) {
      this.audio.playClick();
      this.loadLevel(this.levelIndex);
      return;
    }

    if (this.mode !== "playing") return;

    // Tool shortcuts
    if (this.input.wasPressed("Digit1")) this.selectTool("food");
    if (this.input.wasPressed("Digit2")) this.selectTool("broom");
    if (this.input.wasPressed("Digit3")) this.selectTool("pet");

    const level = CONFIG.LEVELS[this.levelIndex];

    // Timer countdown (skip for untimed training Level 1)
    if (level.duration > 0) {
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (!this.warnedLowTime && this.timeLeft <= 10 && this.timeLeft > 0) {
        this.warnedLowTime = true;
        this._addPopup("10 seconds left!", this.canvas.width / 2, 110, "#ff6b6b");
      }
    }

    // Player movement
    this.player.update(dt, this.input, {
      width: this.canvas.width,
      height: this.canvas.height
    });
    if (this.player.isMoving) this.tutorialMoved = true;

    // Solid sprite-based collision resolution (enclosures & food stalls)
    this._resolvePlayerSolidCollisions();

    // Interactions (E / Space / Canvas Click)
    const clicked = this.input.consumeClick();
    if (this.input.wasPressed("KeyE") || this.input.wasPressed("Space") || clicked) {
      this._handleInteract(clicked);
    }

    // Update floating popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].y -= 28 * dt;
      this.popups[i].life -= dt;
      if (this.popups[i].life <= 0) {
        this.popups.splice(i, 1);
      }
    }

    // Update sparkle/action particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Moving blockers update & collision detection (Level 2)
    if (this.blockerHitCooldown > 0) this.blockerHitCooldown -= dt;
    for (const blocker of this.blockers) {
      blocker.update(dt);

      // Player collision
      if (blocker.collidesCircle(this.player.x, this.player.y, this.player.radius)) {
        const pushY = this.player.y < blocker.y ? -1 : 1;
        this.player.y = Math.max(
          this.player.radius,
          Math.min(this.canvas.height - this.player.radius, this.player.y + pushY * 22)
        );
        if (this.blockerHitCooldown <= 0) {
          this.blockerHitCooldown = 1.2;
          this.score = Math.max(0, this.score - 10);
          this.audio.playWarning();
          this._addPopup("Watch out! -10", this.player.x, this.player.y - 34, "#ff8a65");
        }
      }

      // Visitor collision avoidance
      for (const v of this.visitors) {
        if (blocker.collidesCircle(v.x, v.y, v.radius + 4)) {
          const pushY = v.y < blocker.y ? -1 : 1;
          v.y = Math.max(314, Math.min(536, v.y + pushY * 18));
        }
      }
    }

    // Enclosure habitat & animal needs update
    for (const enc of this.enclosures) {
      enc.update(dt, level.decayMultiplier);
      for (const animal of enc.animals) {
        animal.update(dt, level.decayMultiplier);
      }
    }

    // Visitor spawning & flow management (prevent overcrowding at gate/plaza)
    this.visitorSpawnTimer -= dt;
    const gateCrowded = this.visitors.filter((v) => v.y > 440).length >= 2;
    if (this.visitorSpawnTimer <= 0 && this.visitors.length < this.maxVisitors && !gateCrowded) {
      const targetEnc = this.enclosures[Math.floor(Math.random() * this.enclosures.length)];
      this.visitors.push(
        new Visitor(480 + (Math.random() - 0.5) * 18, 520, targetEnc, level.visitorSpeedMultiplier || 1)
      );
      this.visitorSpawnTimer = level.visitorInterval || (level.id === 1 ? 7.5 : 3.6);
    }

    for (let i = this.visitors.length - 1; i >= 0; i--) {
      const v = this.visitors[i];
      v.update(dt, this.visitors, (visitor) => {
        const happy = visitor.targetEnclosure ? visitor.targetEnclosure.getAverageHappiness() : 100;
        visitor.mood = happy;
        if (happy >= 55) {
          this.score += CONFIG.SCORING.HAPPY_VISITOR;
          this.scoreStats.happyVisitors += 1;
          this.coins += 8;
          this._addPopup(`+$8 +${CONFIG.SCORING.HAPPY_VISITOR}`, visitor.x, visitor.y - 22, "#ffe082");
        } else {
          this.score = Math.max(0, this.score + CONFIG.SCORING.UNHAPPY_VISITOR_PENALTY);
          this.scoreStats.penalties += 1;
          this._addPopup(`Unhappy! ${CONFIG.SCORING.UNHAPPY_VISITOR_PENALTY}`, visitor.x, visitor.y - 22, "#ff6b6b");
        }
      });
      if (v.done) {
        this.visitors.splice(i, 1);
      }
    }

    // Balanced zoo reward loop (Care Streak) & neglect check
    const avgHappy = this.getAverageHappiness();
    const allClean = this.enclosures.every((e) => e.cleanliness >= 60);
    const allFed = this.enclosures.every((e) => e.animals.every((a) => a.hunger >= 40));

    if (avgHappy >= 80 && allClean && allFed) {
      this.careStreakTimer += dt;
      if (this.careStreakTimer >= 15) {
        this.careStreakTimer = 0;
        this.score += CONFIG.SCORING.CARE_STREAK;
        this.coins += 15;
        this._addPopup(
          `Balanced Zoo! +${CONFIG.SCORING.CARE_STREAK} pts +$15`,
          this.player.x,
          this.player.y - 44,
          "#ffd166"
        );
      }
    } else {
      this.careStreakTimer = Math.max(0, this.careStreakTimer - dt * 0.5);
    }

    if (this.neglectCooldown > 0) {
      this.neglectCooldown -= dt;
    } else {
      let neglectedAnimal = null;
      for (const enc of this.enclosures) {
        for (const a of enc.animals) {
          if (a.hunger < 15 || a.hygiene < 15) {
            neglectedAnimal = a;
            break;
          }
        }
        if (neglectedAnimal) break;
      }

      if (neglectedAnimal) {
        this.neglectCooldown = 8;
        this.neglectWarnings += 1;
        this.scoreStats.penalties += 1;
        this.rating = Math.max(0, this.rating - 1);
        this.score = Math.max(0, this.score + CONFIG.SCORING.NEGLECT_PENALTY);
        this._addPopup(
          `Neglect! ${neglectedAnimal.species} (${CONFIG.SCORING.NEGLECT_PENALTY})`,
          neglectedAnimal.x,
          neglectedAnimal.y - 36,
          "#ff5252"
        );
        if (this.rating <= 0) {
          this.audio.stopMusic();
          this.audio.playLose();
          this._showLoseScreen(level, avgHappy, "Zoo Rating dropped to 0! Keep a closer eye on hungry or dirty habitats.");
          this.setMode("gameOver");
          this.updateHUD();
          return;
        }
      }
    }

    // End of shift check
    // Level 1 (training) completes when score, animal food, habitat quality, and visitor satisfaction are all met
    const allAnimalsFed = this.enclosures.every((e) => e.animals.every((a) => a.hunger >= 50));
    const allHabitatsClean = this.enclosures.every((e) => e.cleanliness >= 60);
    const trainingComplete =
      level.duration === 0 &&
      this.score >= level.targetScore &&
      allAnimalsFed &&
      allHabitatsClean &&
      avgHappy >= level.minHappiness;
    if (trainingComplete || (level.duration > 0 && this.timeLeft <= 0)) {
      if (this.score >= level.targetScore && avgHappy >= level.minHappiness) {
        if (this.neglectWarnings === 0) {
          this.score += CONFIG.SCORING.PERFECT_KEEPER;
        }
        if (this.score > this.highScore) {
          this.highScore = this.score;
          localStorage.setItem("zookeeper_high_score", String(this.highScore));
        }
        this._showWinScreen(level, avgHappy);
        this.audio.stopMusic();
        this.audio.playWin();
        this.setMode("levelComplete");
      } else {
        this._showLoseScreen(
          level,
          avgHappy,
          "Time ran out before reaching all goals. Prioritize hungry enclosures and dirty habitats!"
        );
        this.audio.stopMusic();
        this.audio.playLose();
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
    if (level.duration === 0) {
      this.ui.time.textContent = "∞";
      this.ui.time.classList.remove("hud-urgent");
    } else {
      const timeVal = Math.ceil(this.timeLeft);
      const mins = Math.floor(timeVal / 60);
      const secs = String(timeVal % 60).padStart(2, "0");
      this.ui.time.textContent = `${mins}:${secs}`;
      this.ui.time.classList.toggle("hud-urgent", timeVal <= 15);
    }
    this.ui.score.textContent = this.score;
    this.ui.target.textContent = level.targetScore;
    this.ui.coins.textContent = this.coins;
    this.ui.rating.textContent = this.rating;

    // Animal food supply indicator
    if (this.player.carryingFood === "herbivore") {
      this.ui.food.textContent = "Herbivore";
      this.ui.food.className = "hud-pill hud-good";
    } else if (this.player.carryingFood === "carnivore") {
      this.ui.food.textContent = "Carnivore";
      this.ui.food.className = "hud-pill hud-bad";
    } else {
      this.ui.food.textContent = "None";
      this.ui.food.className = "hud-pill hud-empty";
    }

    // Average habitat cleanliness
    const avgHabitat =
      this.enclosures.length === 0
        ? 100
        : Math.round(
            this.enclosures.reduce((acc, e) => acc + e.cleanliness, 0) / this.enclosures.length
          );
    this.ui.habitat.textContent = `${avgHabitat}%`;
    this.ui.habitat.className =
      "hud-pill " + (avgHabitat >= 70 ? "hud-good" : avgHabitat >= 45 ? "hud-warn" : "hud-bad");

    // Visitor satisfaction (based on average animal happiness)
    const visitorSat = Math.round(this.getAverageHappiness());
    this.ui.visitors.textContent = `${visitorSat}%`;
    this.ui.visitors.className =
      "hud-pill " + (visitorSat >= 70 ? "hud-good" : visitorSat >= 50 ? "hud-warn" : "hud-bad");

    // Sync toolbar hint with Level 1 tutorial or Level 2 tip
    if (this.ui.toolbarHint) {
      this.ui.toolbarHint.textContent =
        this.getTutorialText() || "Match Herbivore/Carnivore food and keep habitats clean!";
    }
  }

  _addPopup(text, x, y, color = "#fff8e1") {
    this.popups.push({ text, x, y, color, life: 1.25 });
  }

  _addBurst(x, y, color = "#ffd166", count = 8) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 40 + Math.random() * 55;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7
      });
    }
  }

  _handleInteract(clickPos) {
    const px = this.player.x;
    const py = this.player.y;

    // 1. Check nearby food stations to collect food
    for (const st of this.foodStations) {
      const distPlayer = Math.hypot(px - st.x, py - st.y);
      const distClick = clickPos ? Math.hypot(clickPos.x - st.x, clickPos.y - st.y) : Infinity;
      if (distPlayer <= 65 || (distClick <= 42 && distPlayer <= 160)) {
        const level = CONFIG.LEVELS[this.levelIndex];
        const foodCost = level.foodCost || 0;
        if (foodCost > 0 && this.coins < foodCost) {
          this._addPopup(`Need $${foodCost}! Keep visitors happy!`, st.x, st.y - 30, "#ff6b6b");
          return;
        }
        if (foodCost > 0) this.coins -= foodCost;
        this.player.carryingFood = st.foodType;
        const label = st.foodType === "carnivore" ? "Carnivore Food" : "Herbivore Food";
        const costTag = foodCost > 0 ? ` (-$${foodCost})` : "";
        this._addPopup(`Picked up ${label}${costTag}`, st.x, st.y - 30, "#c8ffbe");
        this._addBurst(st.x, st.y - 4, st.color, 9);
        this.audio.playPickup();
        return;
      }
    }

    // 2. Check enclosures to deliver food to animals
    if (this.player.tool === "food") {
      for (const enc of this.enclosures) {
        const nearPlayer = this._isNearRect(px, py, enc, 46);
        const insideClick =
          clickPos &&
          clickPos.x >= enc.x &&
          clickPos.x <= enc.x + enc.w &&
          clickPos.y >= enc.y &&
          clickPos.y <= enc.y + enc.h;

        if (nearPlayer || (insideClick && this._isNearRect(px, py, enc, 110))) {
          if (!this.player.carryingFood) {
            this._addPopup("Get food at a stall!", px, py - 38, "#ffd166");
            return;
          }

          // Find hungriest animal in this enclosure
          const target = [...enc.animals].sort((a, b) => a.hunger - b.hunger)[0];
          if (!target) return;

          if (target.foodType !== this.player.carryingFood) {
            const needed = target.foodType === "carnivore" ? "Carnivore" : "Herbivore";
            this._addPopup(`${target.species} needs ${needed} food!`, target.x, target.y - 34, "#ff6b6b");
            return;
          }

          if (target.hunger >= 95) {
            this._addPopup(`${target.species} is full!`, target.x, target.y - 34, "#e0e0e0");
            return;
          }

          target.hunger = Math.min(100, target.hunger + 45);
          target.happiness = Math.min(100, target.happiness + 18);
          this.score += CONFIG.SCORING.FEED_ANIMAL;
          this.scoreStats.fed += 1;
          this.player.carryingFood = null;
          this._addPopup(`+${CONFIG.SCORING.FEED_ANIMAL} Fed ${target.species}!`, target.x, target.y - 36, "#a5ff8a");
          this._addBurst(target.x, target.y, "#a5ff8a", 10);
          this.audio.playFeed();
          return;
        }
      }
    }

    // 3. Broom tool: clean waste inside nearby enclosure
    if (this.player.tool === "broom") {
      for (const enc of this.enclosures) {
        const nearPlayer = this._isNearRect(px, py, enc, 46);
        const insideClick =
          clickPos &&
          clickPos.x >= enc.x &&
          clickPos.x <= enc.x + enc.w &&
          clickPos.y >= enc.y &&
          clickPos.y <= enc.y + enc.h;
        if (nearPlayer || (insideClick && this._isNearRect(px, py, enc, 110))) {
          if (enc.waste.length === 0) {
            this._addPopup(`${enc.name} is clean!`, enc.x + enc.w / 2, enc.y + 36, "#e0e0e0");
            return;
          }
          const pile = enc.waste.pop();
          for (const a of enc.animals) {
            a.hygiene = Math.min(100, a.hygiene + 28);
          }
          this.score += CONFIG.SCORING.CLEAN_WASTE;
          this.scoreStats.cleaned += 1;
          this._addPopup(`+${CONFIG.SCORING.CLEAN_WASTE} Cleaned!`, pile.x, pile.y - 16, "#90eeff");
          this._addBurst(pile.x, pile.y, "#90eeff", 10);
          this.audio.playClean();
          return;
        }
      }
    }

    // 4. Pet / Vet tool: cheer up least happy animal in nearby enclosure
    if (this.player.tool === "pet") {
      for (const enc of this.enclosures) {
        const nearPlayer = this._isNearRect(px, py, enc, 46);
        if (nearPlayer && enc.animals.length > 0) {
          const target = [...enc.animals].sort((a, b) => a.happiness - b.happiness)[0];
          target.happiness = Math.min(100, target.happiness + 20);
          this.score += CONFIG.SCORING.PET_ANIMAL;
          this._addPopup(`+${CONFIG.SCORING.PET_ANIMAL} Happy!`, target.x, target.y - 34, "#ffe082");
          this._addBurst(target.x, target.y - 8, "#ffe082", 8);
          return;
        }
      }
    }
  }

  _resolvePlayerSolidCollisions() {
    const p = this.player;

    // 1. Solid fenced enclosures (circle vs AABB push-out)
    for (const enc of this.enclosures) {
      const closestX = Math.max(enc.x, Math.min(p.x, enc.x + enc.w));
      const closestY = Math.max(enc.y, Math.min(p.y, enc.y + enc.h));
      const dx = p.x - closestX;
      const dy = p.y - closestY;
      const distSq = dx * dx + dy * dy;

      if (distSq < p.radius * p.radius) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.001) {
          const overlap = p.radius - dist;
          p.x += (dx / dist) * overlap;
          p.y += (dy / dist) * overlap;
        } else {
          // Player center somehow inside rect: push out along nearest edge
          const left = p.x - enc.x;
          const right = enc.x + enc.w - p.x;
          const top = p.y - enc.y;
          const bottom = enc.y + enc.h - p.y;
          const minEdge = Math.min(left, right, top, bottom);
          if (minEdge === left) p.x = enc.x - p.radius;
          else if (minEdge === right) p.x = enc.x + enc.w + p.radius;
          else if (minEdge === top) p.y = enc.y - p.radius;
          else p.y = enc.y + enc.h + p.radius;
        }
      }
    }

    // 2. Solid food station stalls (circle vs circle push-out)
    for (const st of this.foodStations) {
      const dx = p.x - st.x;
      const dy = p.y - st.y;
      const dist = Math.hypot(dx, dy);
      const minDist = p.radius + 22;
      if (dist > 0 && dist < minDist) {
        const overlap = minDist - dist;
        p.x += (dx / dist) * overlap;
        p.y += (dy / dist) * overlap;
      }
    }

    // Re-clamp to zoo canvas boundaries
    p.x = Math.max(p.radius, Math.min(this.canvas.width - p.radius, p.x));
    p.y = Math.max(p.radius, Math.min(this.canvas.height - p.radius, p.y));
  }

  _isNearRect(x, y, rect, margin) {
    return (
      x >= rect.x - margin &&
      x <= rect.x + rect.w + margin &&
      y >= rect.y - margin &&
      y <= rect.y + rect.h + margin
    );
  }

  _showWinScreen(level, avgHappy) {
    const stars = this.neglectWarnings === 0 && avgHappy >= 75 ? 3 : avgHappy >= 65 ? 2 : 1;
    this.ui.completeStars.textContent = "★".repeat(stars) + "☆".repeat(3 - stars);
    this.ui.completeTitle.textContent = `Level ${level.id} Complete!`;
    this.ui.completeMessage.textContent =
      stars === 3
        ? "Perfect Keeper! Flawless zoo management with zero neglect warnings!"
        : stars === 2
          ? "Great job! Your animals and visitors stayed happy."
          : "Level cleared! Keep balancing feeding and cleaning for 3 stars.";

    this.ui.completeSummary.innerHTML = `
      <div class="stat-card"><span class="stat-label">Final Score</span><span class="stat-value">${this.score} pts</span></div>
      <div class="stat-card"><span class="stat-label">Best Score</span><span class="stat-value">${this.highScore} pts</span></div>
      <div class="stat-card"><span class="stat-label">Level Status</span><span class="stat-value">Passed (${Math.round(avgHappy)}% Happy)</span></div>
      <div class="stat-card"><span class="stat-label">Fed / Cleaned</span><span class="stat-value">${this.scoreStats.fed} / ${this.scoreStats.cleaned}</span></div>
    `;
  }

  _showLoseScreen(level, avgHappy, reason) {
    this.ui.gameoverMessage.textContent = reason;
    this.ui.gameoverSummary.innerHTML = `
      <div class="stat-card"><span class="stat-label">Final Score</span><span class="stat-value">${this.score} / ${level.targetScore}</span></div>
      <div class="stat-card"><span class="stat-label">Best Score</span><span class="stat-value">${this.highScore} pts</span></div>
      <div class="stat-card"><span class="stat-label">Level Status</span><span class="stat-value">Level ${level.id} Failed</span></div>
      <div class="stat-card"><span class="stat-label">Penalties / Happy</span><span class="stat-value">${this.scoreStats.penalties} / ${Math.round(avgHappy)}%</span></div>
    `;
  }

  getTutorialText() {
    const level = CONFIG.LEVELS[this.levelIndex];
    if (level.id !== 1) return "";
    if (!this.tutorialMoved) {
      return "Step 1/4: Move the keeper using WASD or Arrow Keys.";
    }
    if (this.scoreStats.fed === 0) {
      return this.player.carryingFood
        ? "Step 2/4: Walk to an enclosure and press E/Space to feed!"
        : "Step 2/4: Walk to the Herbivore Food stall and press E/Space.";
    }
    if (this.scoreStats.cleaned === 0) {
      return "Step 3/4: Press 2 (Broom), then E/Space at a dirty enclosure to clean.";
    }
    const level = CONFIG.LEVELS[this.levelIndex];
    const missing = [];
    if (this.score < level.targetScore) missing.push(`${level.targetScore} pts`);
    if (!this.enclosures.every((e) => e.animals.every((a) => a.hunger >= 50))) missing.push("feed animals");
    if (!this.enclosures.every((e) => e.cleanliness >= 60)) missing.push("clean habitats");
    if (this.getAverageHappiness() < level.minHappiness) missing.push("visitor satisfaction");
    return missing.length > 0
      ? `Step 4/4: Complete goals to win — ${missing.join(", ")}.`
      : "All goals met! Completing Level 1...";
  }

  render() {
    this.renderer.render({
      player: this.player,
      enclosures: this.enclosures,
      foodStations: this.foodStations,
      visitors: this.visitors,
      maxVisitors: this.maxVisitors,
      blockers: this.blockers,
      popups: this.popups,
      particles: this.particles,
      tutorialText: this.getTutorialText()
    });
  }
}
