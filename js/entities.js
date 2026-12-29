/**
 * Core game entity classes: Player, Animal, Enclosure, Visitor, Waste.
 */
class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.radius = 16;
    this.speed = CONFIG.PLAYER_SPEED;
    this.tool = "food"; // "food" | "broom" | "pet"
    this.carryingFood = null; // null | "herbivore" | "carnivore"
  }

  update(dt, input, bounds) {
    let dx = 0;
    let dy = 0;
    if (input.isDown("KeyW") || input.isDown("ArrowUp")) dy -= 1;
    if (input.isDown("KeyS") || input.isDown("ArrowDown")) dy += 1;
    if (input.isDown("KeyA") || input.isDown("ArrowLeft")) dx -= 1;
    if (input.isDown("KeyD") || input.isDown("ArrowRight")) dx += 1;

    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }

    this.x = Math.max(this.radius, Math.min(bounds.width - this.radius, this.x + dx * this.speed * dt));
    this.y = Math.max(this.radius, Math.min(bounds.height - this.radius, this.y + dy * this.speed * dt));
  }
}

class Animal {
  constructor(species, color, foodType, x, y) {
    this.species = species;
    this.color = color;
    this.foodType = foodType;
    this.x = x;
    this.y = y;
    this.radius = 13;
    this.hunger = 100;
    this.hygiene = 100;
    this.happiness = 100;
  }

  update(dt, decayMultiplier) {
    this.hunger = Math.max(0, this.hunger - 1.2 * decayMultiplier * dt);
    this.hygiene = Math.max(0, this.hygiene - 0.8 * decayMultiplier * dt);
    const targetHappiness = (this.hunger + this.hygiene) / 2;
    this.happiness += (targetHappiness - this.happiness) * Math.min(1, dt * 0.5);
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
    this.animals = def.animals.map((a, idx) => {
      const ax = this.x + 60 + idx * 70;
      const ay = this.y + this.h / 2 + (idx % 2 === 0 ? -10 : 15);
      return new Animal(a.species, a.color, a.foodType, ax, ay);
    });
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
