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
  }

  getCondition() {
    const avgHunger =
      this.animals.length === 0
        ? 100
        : this.animals.reduce((acc, a) => acc + a.hunger, 0) / this.animals.length;
    const avgHappiness = this.getAverageHappiness();
    const warnings = [];
    if (this.waste.length >= 2 || this.cleanliness < 55) warnings.push("DIRTY");
    if (avgHunger < 40) warnings.push("HUNGRY");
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
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 10;
    this.speed = 65;
    this.mood = 100;
  }
}
