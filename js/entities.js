/**
 * Core game entity classes: Player, Animal, Enclosure, Visitor, Waste.
 */
class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 16;
    this.speed = CONFIG.PLAYER_SPEED;
    this.tool = "food"; // "food" | "broom" | "pet"
    this.carryingFood = null; // null | "herbivore" | "carnivore"
    this.facing = 1;
    this.isMoving = false;
    this.walkPhase = 0;
  }

  update(dt, input, bounds) {
    let ix = 0;
    let iy = 0;
    if (input.isDown("KeyW") || input.isDown("ArrowUp")) iy -= 1;
    if (input.isDown("KeyS") || input.isDown("ArrowDown")) iy += 1;
    if (input.isDown("KeyA") || input.isDown("ArrowLeft")) ix -= 1;
    if (input.isDown("KeyD") || input.isDown("ArrowRight")) ix += 1;

    if (ix !== 0 && iy !== 0) {
      const inv = 1 / Math.SQRT2;
      ix *= inv;
      iy *= inv;
    }

    const targetVx = ix * this.speed;
    const targetVy = iy * this.speed;
    const smoothing = Math.min(1, dt * 14);
    this.vx += (targetVx - this.vx) * smoothing;
    this.vy += (targetVy - this.vy) * smoothing;

    if (ix > 0) this.facing = 1;
    else if (ix < 0) this.facing = -1;

    const speedMag = Math.hypot(this.vx, this.vy);
    this.isMoving = speedMag > 12;
    if (this.isMoving) {
      this.walkPhase += dt * (8 + speedMag / 35);
    } else {
      this.walkPhase = 0;
    }

    this.x = Math.max(this.radius, Math.min(bounds.width - this.radius, this.x + this.vx * dt));
    this.y = Math.max(this.radius, Math.min(bounds.height - this.radius, this.y + this.vy * dt));
  }
}

class Animal {
  constructor(species, color, foodType, x, y, enclosure) {
    this.species = species;
    this.color = color;
    this.foodType = foodType;
    this.x = x;
    this.y = y;
    this.homeX = x;
    this.homeY = y;
    this.radius = species === "Elephant" ? 20 : 16;
    this.hunger = 100;
    this.hygiene = 100;
    this.happiness = 100;

    // Animation & gentle wandering state
    this.animPhase = Math.random() * Math.PI * 2;
    this.animSpeed = species === "Monkey" ? 4.2 : species === "Elephant" ? 1.8 : 2.6;
    this.facing = Math.random() > 0.5 ? 1 : -1;
    this.wanderDir = this.facing;
    this.wanderSpeed = species === "Monkey" ? 28 : species === "Elephant" ? 10 : 16;
    this.enclosure = enclosure || null;
  }

  update(dt, decayMultiplier) {
    this.hunger = Math.max(0, this.hunger - 1.2 * decayMultiplier * dt);
    this.hygiene = Math.max(0, this.hygiene - 0.8 * decayMultiplier * dt);
    const targetHappiness = (this.hunger + this.hygiene) / 2;
    this.happiness += (targetHappiness - this.happiness) * Math.min(1, dt * 0.5);

    // Advance animation clock
    this.animPhase += this.animSpeed * dt;

    // Gentle pacing within enclosure bounds
    if (this.enclosure) {
      const minX = this.enclosure.x + 42;
      const maxX = this.enclosure.x + this.enclosure.w - 64;
      this.x += this.wanderDir * this.wanderSpeed * dt;
      if (this.x <= minX) {
        this.x = minX;
        this.wanderDir = 1;
        this.facing = 1;
      } else if (this.x >= maxX) {
        this.x = maxX;
        this.wanderDir = -1;
        this.facing = -1;
      }
      // Subtle vertical bob when moving
      this.y = this.homeY + Math.sin(this.animPhase * 0.9) * (this.species === "Monkey" ? 6 : 2.5);
    }
  }
}

class Enclosure {
  constructor(def) {
    this.id = def.id;
    this.name = def.name;
    this.x = def.x;
    this.y = def.y;
    this.w = def.w;
    this.h = def.h;
    this.color = def.color;
    this.foodType = def.foodType;
    this.capacity = def.capacity;
    this.waste = [];
    this.wasteTimer = 10 + Math.random() * 10;
    this.cleanliness = 100;
    this.warningThreshold = def.warningThreshold || 55;
    this.animals = def.animals.map((a, idx) => {
      const spacing = this.w / (def.animals.length + 1);
      const ax = this.x + spacing * (idx + 1);
      const ay = this.y + this.h * 0.56 + (idx % 2 === 0 ? -6 : 8);
      return new Animal(a.species, a.color, a.foodType, ax, ay, this);
    });
  }

  update(dt, decayMultiplier) {
    // Spawn waste periodically up to 3 piles
    this.wasteTimer -= dt * decayMultiplier;
    if (this.wasteTimer <= 0 && this.waste.length < 3 && this.animals.length > 0) {
      this.waste.push({
        x: this.x + 38 + Math.random() * (this.w - 92),
        y: this.y + 48 + Math.random() * (this.h - 80)
      });
      this.wasteTimer = 16 + Math.random() * 10;
    }

    // Update cleanliness based on waste count
    const targetClean = Math.max(0, 100 - this.waste.length * 28);
    this.cleanliness += (targetClean - this.cleanliness) * Math.min(1, dt * 0.8);

    // Extra hygiene decay when dirty
    if (this.waste.length > 0) {
      for (const a of this.animals) {
        a.hygiene = Math.max(0, a.hygiene - this.waste.length * 0.65 * dt);
      }
    }

    // Prevent overlapping animal sprites inside the enclosure
    for (let i = 0; i < this.animals.length; i++) {
      for (let j = i + 1; j < this.animals.length; j++) {
        const a = this.animals[i];
        const b = this.animals[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = a.radius + b.radius + 6;
        if (dist > 0 && dist < minDist) {
          const push = (minDist - dist) * 0.5;
          const nx = dx / dist;
          a.x = Math.max(this.x + 36, Math.min(this.x + this.w - 48, a.x - nx * push));
          b.x = Math.max(this.x + 36, Math.min(this.x + this.w - 48, b.x + nx * push));
        }
      }
    }
  }

  getCondition() {
    const avgHunger =
      this.animals.length === 0
        ? 100
        : this.animals.reduce((acc, a) => acc + a.hunger, 0) / this.animals.length;
    const avgHappiness = this.getAverageHappiness();
    const warnings = [];
    if (this.waste.length >= 2 || this.cleanliness < this.warningThreshold) warnings.push("DIRTY");
    if (avgHunger < 45) warnings.push("HUNGRY");
    if (this.animals.length > this.capacity) warnings.push("CROWDED");
    if (this.animals.some((a) => a.foodType !== this.foodType)) warnings.push("UNSUITABLE");

    return {
      cleanliness: Math.round(this.cleanliness),
      avgHunger: Math.round(avgHunger),
      avgHappiness: Math.round(avgHappiness),
      warnings,
      needsAttention: warnings.length > 0
    };
  }

  getAverageHappiness() {
    if (this.animals.length === 0) return 100;
    const sum = this.animals.reduce((acc, a) => acc + a.happiness, 0);
    return sum / this.animals.length;
  }
}

class Visitor {
  constructor(x, y, targetEnclosure, speedMultiplier = 1) {
    this.x = x;
    this.y = y;
    this.radius = 9;
    this.speed = (55 + Math.random() * 18) * speedMultiplier;
    this.mood = 100;
    this.targetEnclosure = targetEnclosure;
    this.viewX = targetEnclosure
      ? Math.max(90, Math.min(870, targetEnclosure.x + targetEnclosure.w / 2 + (Math.random() - 0.5) * 70))
      : 480;
    this.viewY = 330 + (Math.random() - 0.5) * 24;
    this.state = "toPlaza"; // "toPlaza" | "toView" | "viewing" | "toExitPlaza" | "leaving"
    this.waitTimer = 0;
    this.scored = false;
    this.done = false;
    const palette = ["#42a5f5", "#ab47bc", "#ef5350", "#26a69a", "#ffa726", "#ec407a"];
    this.shirtColor = palette[Math.floor(Math.random() * palette.length)];
  }

  update(dt, visitors, onViewComplete) {
    let tx = 480;
    let ty = 340;

    if (this.state === "toPlaza") {
      tx = 480;
      ty = 340;
    } else if (this.state === "toView") {
      tx = this.viewX;
      ty = this.viewY;
    } else if (this.state === "viewing") {
      this.waitTimer -= dt;
      if (this.waitTimer <= 0) {
        if (!this.scored && onViewComplete) {
          this.scored = true;
          onViewComplete(this);
        }
        this.state = "toExitPlaza";
      }
      return;
    } else if (this.state === "toExitPlaza") {
      tx = 480;
      ty = 340;
    } else if (this.state === "leaving") {
      tx = 480;
      ty = 532;
    }

    const dx = tx - this.x;
    const dy = ty - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 10) {
      if (this.state === "toPlaza") this.state = "toView";
      else if (this.state === "toView") {
        this.state = "viewing";
        this.waitTimer = 3.2;
      } else if (this.state === "toExitPlaza") this.state = "leaving";
      else if (this.state === "leaving") this.done = true;
      return;
    }

    // Gentle crowding avoidance from other visitors
    let avoidX = 0;
    let avoidY = 0;
    for (const other of visitors) {
      if (other === this) continue;
      const ox = this.x - other.x;
      const oy = this.y - other.y;
      const od = Math.hypot(ox, oy);
      if (od > 0 && od < 26) {
        const push = (26 - od) / 26;
        avoidX += (ox / od) * push * 40;
        avoidY += (oy / od) * push * 40;
      }
    }

    const vx = (dx / dist) * this.speed + avoidX;
    const vy = (dy / dist) * this.speed + avoidY;
    this.x += vx * dt;
    this.y = Math.max(314, Math.min(536, this.y + vy * dt));
  }
}

class Blocker {
  constructor(def) {
    this.startX = def.startX;
    this.startY = def.startY;
    this.endX = def.endX;
    this.endY = def.endY;
    this.x = def.startX;
    this.y = def.startY;
    this.w = def.w || 46;
    this.h = def.h || 26;
    this.speed = def.speed || 90;
    this.dir = 1; // 1 toward end, -1 toward start
  }

  update(dt) {
    const tx = this.dir === 1 ? this.endX : this.startX;
    const ty = this.dir === 1 ? this.endY : this.startY;
    const dx = tx - this.x;
    const dy = ty - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= this.speed * dt + 2) {
      this.x = tx;
      this.y = ty;
      this.dir *= -1;
      return;
    }

    this.x += (dx / dist) * this.speed * dt;
    this.y += (dy / dist) * this.speed * dt;
  }

  collidesCircle(cx, cy, r) {
    const halfW = this.w / 2;
    const halfH = this.h / 2;
    const closestX = Math.max(this.x - halfW, Math.min(cx, this.x + halfW));
    const closestY = Math.max(this.y - halfH, Math.min(cy, this.y + halfH));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy < r * r;
  }
}
