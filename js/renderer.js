/**
 * Canvas 2D renderer for Zoo Keeper.
 * Draws the full zoo park environment: lawn, pathways, plaza, entrance gate,
 * visitor seating areas, trees, flower beds, enclosures, food stalls, and entities.
 */
class Renderer {
  constructor(ctx, width, height) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;

    // Static park decorations (trees, flowers, benches) kept outside enclosures & main paths
    this.trees = [
      { x: 32, y: 38, r: 22 },
      { x: 928, y: 38, r: 22 },
      { x: 30, y: 240, r: 19 },
      { x: 930, y: 240, r: 19 },
      { x: 48, y: 410, r: 24 },
      { x: 112, y: 488, r: 20 },
      { x: 908, y: 412, r: 24 },
      { x: 846, y: 488, r: 20 },
      { x: 310, y: 495, r: 18 },
      { x: 650, y: 495, r: 18 }
    ];

    this.flowers = [
      { x: 44, y: 288, c: "#ff6b6b" },
      { x: 62, y: 292, c: "#ffd166" },
      { x: 80, y: 288, c: "#f78fb3" },
      { x: 878, y: 288, c: "#ffd166" },
      { x: 896, y: 292, c: "#ff6b6b" },
      { x: 914, y: 288, c: "#a29bfe" },
      { x: 392, y: 492, c: "#ff6b6b" },
      { x: 410, y: 498, c: "#ffd166" },
      { x: 552, y: 498, c: "#ffd166" },
      { x: 570, y: 492, c: "#f78fb3" }
    ];

    this.benches = [
      { x: 165, y: 382 },
      { x: 745, y: 382 }
    ];
  }

  render(state) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    this._drawGrassBackground();
    this._drawPathways();
    this._drawVisitorAreas();
    this._drawEntranceGate();

    // Enclosures
    for (const enc of state.enclosures) {
      this._drawEnclosure(enc);
    }

    // Food stations (stalls)
    for (const st of state.foodStations) {
      this._drawFoodStation(st);
    }

    // Decorative flowers & trees around the park
    this._drawFlowers();
    this._drawTrees();

    // Moving blockers / maintenance carts (Level 2)
    if (state.blockers) {
      for (const b of state.blockers) {
        this._drawBlocker(b);
      }
    }

    // Visitors (if any)
    for (const v of state.visitors) {
      this._drawVisitor(v);
    }

    // Compact visitor flow counter near main gate
    if (state.maxVisitors !== undefined) {
      ctx.fillStyle = "rgba(29, 43, 31, 0.82)";
      ctx.fillRect(540, 496, 98, 20);
      ctx.fillStyle = "#f2f7f2";
      ctx.font = "bold 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`Visitors: ${state.visitors.length}/${state.maxVisitors}`, 589, 510);
    }

    // Player
    this._drawPlayer(state.player);

    // Floating feedback popups & sparkle particles
    if (state.particles) {
      this._drawParticles(state.particles);
    }
    if (state.popups) {
      this._drawPopups(state.popups);
    }

    // Level 1 tutorial guidance banner
    if (state.tutorialText) {
      ctx.fillStyle = "rgba(20, 32, 22, 0.88)";
      ctx.beginPath();
      ctx.roundRect(190, 12, 580, 28, 8);
      ctx.fill();
      ctx.strokeStyle = "#f5c542";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#fff8e1";
      ctx.font = "bold 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(state.tutorialText, 480, 30);
    }
  }

  _drawGrassBackground() {
    const ctx = this.ctx;
    ctx.fillStyle = CONFIG.COLORS.GRASS;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle mowed-lawn stripes
    ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
    for (let x = 0; x < this.width; x += 64) {
      ctx.fillRect(x, 0, 32, this.height);
    }
  }

  _drawPathways() {
    const ctx = this.ctx;

    // Curb/border layer
    ctx.fillStyle = CONFIG.COLORS.PATH_BORDER;
    ctx.fillRect(0, 304, this.width, 72);
    ctx.fillRect(444, 370, 72, 170);

    // Central plaza curb
    ctx.beginPath();
    ctx.arc(480, 340, 56, 0, Math.PI * 2);
    ctx.fill();

    // Inner paved path
    ctx.fillStyle = CONFIG.COLORS.PATH;
    ctx.fillRect(0, 310, this.width, 60);
    ctx.fillRect(450, 370, 60, 170);

    // Central plaza fill
    ctx.beginPath();
    ctx.arc(480, 340, 50, 0, Math.PI * 2);
    ctx.fill();

    // Subtle stepping stones
    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    for (let x = 36; x < this.width; x += 68) {
      if (Math.abs(x - 480) < 55) continue;
      ctx.beginPath();
      ctx.ellipse(x, 340, 14, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let y = 408; y < 500; y += 36) {
      ctx.beginPath();
      ctx.ellipse(480, y, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Center fountain decoration on plaza (small compass ring)
    ctx.strokeStyle = "rgba(124, 83, 51, 0.25)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(480, 340, 32, 0, Math.PI * 2);
    ctx.stroke();
  }

  _drawVisitorAreas() {
    const ctx = this.ctx;
    for (const b of this.benches) {
      // Soft patio patch under bench
      ctx.fillStyle = "rgba(216, 195, 158, 0.55)";
      ctx.fillRect(b.x - 16, b.y - 6, 92, 34);

      // Shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
      ctx.fillRect(b.x + 2, b.y + 4, 54, 16);

      // Wooden bench slats
      ctx.fillStyle = "#8d5b34";
      ctx.fillRect(b.x, b.y, 54, 7);
      ctx.fillStyle = "#a46d40";
      ctx.fillRect(b.x, b.y + 9, 54, 7);

      // Legs
      ctx.fillStyle = "#4b382a";
      ctx.fillRect(b.x + 6, b.y, 4, 17);
      ctx.fillRect(b.x + 44, b.y, 4, 17);

      // Small trash bin next to bench
      ctx.fillStyle = "#37474f";
      ctx.beginPath();
      ctx.arc(b.x + 66, b.y + 9, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#546e7a";
      ctx.beginPath();
      ctx.arc(b.x + 66, b.y + 9, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawEntranceGate() {
    const ctx = this.ctx;

    // Gate mat / threshold
    ctx.fillStyle = "#a1887f";
    ctx.fillRect(438, 506, 84, 34);

    // Stone pillars
    ctx.fillStyle = "#78716c";
    ctx.fillRect(430, 496, 18, 40);
    ctx.fillRect(512, 496, 18, 40);
    ctx.fillStyle = "#a8a29e";
    ctx.fillRect(427, 492, 24, 8);
    ctx.fillRect(509, 492, 24, 8);

    // Wooden overhead arch sign
    ctx.fillStyle = "#6d4425";
    ctx.fillRect(430, 482, 100, 14);
    ctx.strokeStyle = "#f5c542";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(432, 484, 96, 10);

    ctx.fillStyle = "#fff8e1";
    ctx.font = "bold 9px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("ZOO ENTRANCE", 480, 492);
  }

  _drawEnclosure(enc) {
    const ctx = this.ctx;

    // Outer drop shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.16)";
    ctx.fillRect(enc.x + 4, enc.y + 5, enc.w, enc.h);

    // Ground
    ctx.fillStyle = enc.color;
    ctx.fillRect(enc.x, enc.y, enc.w, enc.h);

    // Subtle inner highlight border
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 4;
    ctx.strokeRect(enc.x + 4, enc.y + 4, enc.w - 8, enc.h - 8);

    // Small water trough inside enclosure
    const troughX = enc.x + enc.w - 52;
    const troughY = enc.y + enc.h - 32;
    ctx.fillStyle = "#5d4037";
    ctx.fillRect(troughX - 3, troughY - 3, 38, 20);
    ctx.fillStyle = CONFIG.COLORS.WATER;
    ctx.fillRect(troughX, troughY, 32, 14);

    // Small bush decoration inside enclosure corner
    ctx.fillStyle = "rgba(38, 89, 32, 0.5)";
    ctx.beginPath();
    ctx.arc(enc.x + 28, enc.y + enc.h - 24, 14, 0, Math.PI * 2);
    ctx.arc(enc.x + 42, enc.y + enc.h - 20, 10, 0, Math.PI * 2);
    ctx.fill();

    // Wooden fence border (pulses red/amber if habitat needs attention)
    const condition = enc.getCondition();
    if (condition.needsAttention) {
      const pulse = 0.55 + 0.45 * Math.sin(performance.now() * 0.008);
      ctx.strokeStyle = `rgba(255, 82, 82, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 7;
      ctx.strokeRect(enc.x - 2, enc.y - 2, enc.w + 4, enc.h + 4);
    }

    ctx.strokeStyle = CONFIG.COLORS.FENCE;
    ctx.lineWidth = 6;
    ctx.strokeRect(enc.x, enc.y, enc.w, enc.h);

    // Fence posts
    ctx.fillStyle = "#5d3a1f";
    const postStep = 40;
    for (let x = enc.x; x <= enc.x + enc.w; x += postStep) {
      ctx.fillRect(x - 4, enc.y - 4, 8, 8);
      ctx.fillRect(x - 4, enc.y + enc.h - 4, 8, 8);
    }
    for (let y = enc.y; y <= enc.y + enc.h; y += postStep) {
      ctx.fillRect(enc.x - 4, y - 4, 8, 8);
      ctx.fillRect(enc.x + enc.w - 4, y - 4, 8, 8);
    }

    // Enclosure nameplate + habitat condition status
    const labelW = Math.min(enc.w - 16, 210);
    ctx.fillStyle = "rgba(29, 43, 31, 0.84)";
    ctx.fillRect(enc.x + 8, enc.y + 8, labelW, 20);
    ctx.fillStyle = "#f2f7f2";
    ctx.font = "bold 11px Segoe UI, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(enc.name, enc.x + 14, enc.y + 22);

    // Cleanliness percentage pill on top right of enclosure
    ctx.fillStyle = condition.cleanliness >= 60 ? "rgba(46, 125, 50, 0.85)" : "rgba(198, 40, 40, 0.9)";
    ctx.fillRect(enc.x + enc.w - 58, enc.y + 8, 50, 20);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 10px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${condition.cleanliness}%`, enc.x + enc.w - 33, enc.y + 22);

    // Warning badge when enclosure needs attention
    if (condition.needsAttention) {
      const warnText = `! ${condition.warnings[0]}`;
      ctx.fillStyle = "#e53935";
      ctx.fillRect(enc.x + 8, enc.y + 32, 74, 17);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(warnText, enc.x + 45, enc.y + 44);
    }

    // Waste piles inside enclosure
    for (const pile of enc.waste) {
      ctx.fillStyle = "#5d4037";
      ctx.beginPath();
      ctx.arc(pile.x, pile.y + 2, 7, 0, Math.PI * 2);
      ctx.arc(pile.x + 4, pile.y - 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#3e2723";
      ctx.beginPath();
      ctx.arc(pile.x - 2, pile.y - 1, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Animals
    for (const animal of enc.animals) {
      this._drawAnimal(animal);
    }
  }

  _drawAnimal(animal) {
    const ctx = this.ctx;
    const bob = Math.sin(animal.animPhase) * 2.2;
    const sway = Math.cos(animal.animPhase * 1.3) * 3;

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    ctx.beginPath();
    ctx.ellipse(animal.x, animal.y + 15, animal.radius * 0.9, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(animal.x, animal.y + bob);
    ctx.scale(animal.facing, 1);

    switch (animal.species) {
      case "Lion":
        this._drawLionSprite(ctx, sway);
        break;
      case "Elephant":
        this._drawElephantSprite(ctx, sway);
        break;
      case "Zebra":
        this._drawZebraSprite(ctx, sway);
        break;
      case "Monkey":
        this._drawMonkeySprite(ctx, sway, bob);
        break;
      case "Giraffe":
        this._drawGiraffeSprite(ctx, sway);
        break;
      default:
        ctx.beginPath();
        ctx.arc(0, 0, animal.radius, 0, Math.PI * 2);
        ctx.fillStyle = animal.color;
        ctx.fill();
        ctx.strokeStyle = "#2b2b2b";
        ctx.lineWidth = 2;
        ctx.stroke();
        break;
    }

    ctx.restore();

    // Species label
    ctx.fillStyle = "#111";
    ctx.font = "bold 10px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(animal.species, animal.x, animal.y + 27);

    // Hunger bar above animal + food requirement dot (green=herbivore, red=carnivore)
    const barW = 30;
    const barH = 4;
    const barY = animal.species === "Giraffe" ? animal.y - 40 : animal.y - 26;
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(animal.x - barW / 2, barY, barW, barH);
    ctx.fillStyle = animal.hunger > 40 ? "#4caf50" : "#e53935";
    ctx.fillRect(animal.x - barW / 2, barY, barW * (animal.hunger / 100), barH);

    // Food requirement indicator dot
    ctx.beginPath();
    ctx.arc(animal.x + barW / 2 + 6, barY + 2, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = animal.foodType === "carnivore" ? "#e53935" : "#66bb6a";
    ctx.fill();
    ctx.strokeStyle = "#1d2b1f";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  _drawLionSprite(ctx, sway) {
    // Tail
    ctx.strokeStyle = "#d49435";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, 2);
    ctx.quadraticCurveTo(-24, -4 + sway, -22, -10 + sway);
    ctx.stroke();
    ctx.fillStyle = "#8d4916";
    ctx.beginPath();
    ctx.arc(-22, -10 + sway, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = "#e09f3e";
    ctx.beginPath();
    ctx.ellipse(-2, 4, 15, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Mane
    ctx.fillStyle = "#9c5221";
    ctx.beginPath();
    ctx.arc(10, -2, 12, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = "#e8af4f";
    ctx.beginPath();
    ctx.arc(11, -2, 8, 0, Math.PI * 2);
    ctx.fill();

    // Eye & nose
    ctx.fillStyle = "#1d1d1d";
    ctx.beginPath();
    ctx.arc(14, -4, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#5d2e14";
    ctx.beginPath();
    ctx.arc(18, -1, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawElephantSprite(ctx, sway) {
    // Big body
    ctx.fillStyle = "#8e9fa8";
    ctx.beginPath();
    ctx.ellipse(-2, 3, 20, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = "#788992";
    ctx.fillRect(-13, 10, 6, 8);
    ctx.fillRect(4, 10, 6, 8);

    // Flapping ear
    ctx.fillStyle = "#a3b3bc";
    ctx.beginPath();
    ctx.ellipse(5, -2, 8 + sway * 0.25, 11, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = "#90a4ae";
    ctx.beginPath();
    ctx.arc(13, -3, 10, 0, Math.PI * 2);
    ctx.fill();

    // Animated trunk
    ctx.strokeStyle = "#8e9fa8";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.quadraticCurveTo(26, 6 + sway * 0.5, 22, 13 + sway * 0.5);
    ctx.stroke();

    // Tusk
    ctx.strokeStyle = "#fffde7";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(18, 3);
    ctx.lineTo(25, 6);
    ctx.stroke();

    // Eye
    ctx.fillStyle = "#1d1d1d";
    ctx.beginPath();
    ctx.arc(16, -6, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawZebraSprite(ctx, sway) {
    // Tail
    ctx.strokeStyle = "#222";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-14, 2);
    ctx.lineTo(-20, 8 + sway * 0.4);
    ctx.stroke();

    // Legs
    ctx.fillStyle = "#f5f5f5";
    ctx.fillRect(-11, 9, 4, 8);
    ctx.fillRect(5, 9, 4, 8);

    // Body
    ctx.fillStyle = "#f5f5f5";
    ctx.beginPath();
    ctx.ellipse(-2, 3, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stripes
    ctx.strokeStyle = "#222";
    ctx.lineWidth = 2.2;
    for (let sx = -9; sx <= 5; sx += 5) {
      ctx.beginPath();
      ctx.moveTo(sx, -5);
      ctx.lineTo(sx - 2, 10);
      ctx.stroke();
    }

    // Neck & head
    ctx.fillStyle = "#f5f5f5";
    ctx.beginPath();
    ctx.ellipse(10, -5, 6, 8, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(15, -9, 7, 5, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Mane stripe
    ctx.strokeStyle = "#222";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(5, -10);
    ctx.lineTo(12, -13);
    ctx.stroke();

    // Eye
    ctx.fillStyle = "#111";
    ctx.beginPath();
    ctx.arc(17, -10, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawMonkeySprite(ctx, sway) {
    // Curly tail
    ctx.strokeStyle = "#6d4c41";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, 4);
    ctx.bezierCurveTo(-22, 0, -24, -12 + sway, -14, -14 + sway);
    ctx.stroke();

    // Body
    ctx.fillStyle = "#8d6e63";
    ctx.beginPath();
    ctx.ellipse(0, 4, 10, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ears
    ctx.fillStyle = "#d7ccc8";
    ctx.beginPath();
    ctx.arc(-6, -8, 4, 0, Math.PI * 2);
    ctx.arc(8, -8, 4, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = "#795548";
    ctx.beginPath();
    ctx.arc(2, -7, 8, 0, Math.PI * 2);
    ctx.fill();

    // Face mask
    ctx.fillStyle = "#d7ccc8";
    ctx.beginPath();
    ctx.ellipse(4, -5, 5.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#1d1d1d";
    ctx.beginPath();
    ctx.arc(2, -6, 1.3, 0, Math.PI * 2);
    ctx.arc(6, -6, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawGiraffeSprite(ctx, sway) {
    // Legs
    ctx.fillStyle = "#d9a032";
    ctx.fillRect(-10, 8, 4, 10);
    ctx.fillRect(5, 8, 4, 10);

    // Body
    ctx.fillStyle = "#f4b942";
    ctx.beginPath();
    ctx.ellipse(-2, 4, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Long animated neck
    ctx.strokeStyle = "#f4b942";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(10 + sway * 0.4, -24);
    ctx.stroke();

    // Spots on body & neck
    ctx.fillStyle = "#8d5524";
    ctx.beginPath();
    ctx.arc(-6, 3, 2.6, 0, Math.PI * 2);
    ctx.arc(1, 5, 2.2, 0, Math.PI * 2);
    ctx.arc(8 + sway * 0.2, -10, 2, 0, Math.PI * 2);
    ctx.arc(9 + sway * 0.3, -18, 1.8, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = "#f4b942";
    ctx.beginPath();
    ctx.ellipse(13 + sway * 0.4, -26, 7, 4.5, 0.1, 0, Math.PI * 2);
    ctx.fill();

    // Ossicones (horns)
    ctx.strokeStyle = "#8d5524";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10 + sway * 0.4, -29);
    ctx.lineTo(9 + sway * 0.4, -34);
    ctx.moveTo(13 + sway * 0.4, -29);
    ctx.lineTo(13 + sway * 0.4, -34);
    ctx.stroke();

    // Eye
    ctx.fillStyle = "#1d1d1d";
    ctx.beginPath();
    ctx.arc(15 + sway * 0.4, -27, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawFoodStation(st) {
    const ctx = this.ctx;
    const x = st.x;
    const y = st.y;

    // Stall shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
    ctx.beginPath();
    ctx.ellipse(x, y + 18, 28, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wooden counter base
    ctx.fillStyle = "#7c5333";
    ctx.fillRect(x - 24, y - 6, 48, 22);
    ctx.strokeStyle = "#4b301b";
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 24, y - 6, 48, 22);

    // Striped awning roof
    ctx.fillStyle = st.color;
    ctx.beginPath();
    ctx.moveTo(x - 28, y - 6);
    ctx.lineTo(x + 28, y - 6);
    ctx.lineTo(x + 22, y - 22);
    ctx.lineTo(x - 22, y - 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#1d2b1f";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Awning stripes
    ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
    for (let sx = -16; sx <= 16; sx += 16) {
      ctx.fillRect(x + sx - 3, y - 20, 6, 13);
    }

    // Label pill
    ctx.fillStyle = "rgba(29, 43, 31, 0.85)";
    ctx.fillRect(x - 48, y + 22, 96, 17);
    ctx.fillStyle = "#f2f7f2";
    ctx.font = "bold 10px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(st.label, x, y + 34);
  }

  _drawTrees() {
    const ctx = this.ctx;
    for (const t of this.trees) {
      // Shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
      ctx.beginPath();
      ctx.ellipse(t.x + 5, t.y + 8, t.r, t.r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();

      // Trunk
      ctx.fillStyle = "#6d4c33";
      ctx.fillRect(t.x - 4, t.y + 4, 8, 12);

      // Outer canopy
      ctx.fillStyle = "#2e7d32";
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
      ctx.fill();

      // Highlighted inner canopy
      ctx.fillStyle = "#43a047";
      ctx.beginPath();
      ctx.arc(t.x - 4, t.y - 4, t.r * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawFlowers() {
    const ctx = this.ctx;
    for (const f of this.flowers) {
      ctx.fillStyle = "#2e7d32";
      ctx.beginPath();
      ctx.arc(f.x, f.y + 2, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = f.c;
      ctx.beginPath();
      ctx.arc(f.x, f.y, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(f.x, f.y, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawBlocker(b) {
    const ctx = this.ctx;
    const left = b.x - b.w / 2;
    const top = b.y - b.h / 2;

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
    ctx.fillRect(left + 3, top + 4, b.w, b.h);

    // Cart body
    ctx.fillStyle = "#f57c00";
    ctx.beginPath();
    ctx.roundRect(left, top, b.w, b.h, 5);
    ctx.fill();
    ctx.strokeStyle = "#3e2723";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Hazard stripe
    ctx.fillStyle = "#212121";
    ctx.fillRect(left + 6, top + b.h / 2 - 3, b.w - 12, 6);

    // Wheels
    ctx.fillStyle = "#111";
    ctx.fillRect(left + 6, top - 3, 10, 4);
    ctx.fillRect(left + b.w - 16, top - 3, 10, 4);
    ctx.fillRect(left + 6, top + b.h - 1, 10, 4);
    ctx.fillRect(left + b.w - 16, top + b.h - 1, 10, 4);
  }

  _drawVisitor(v) {
    const ctx = this.ctx;
    const bob = v.state === "viewing" ? 0 : Math.abs(Math.sin(performance.now() * 0.008 + v.x * 0.1)) * 2.5;

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
    ctx.beginPath();
    ctx.ellipse(v.x, v.y + 10, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body/shirt
    ctx.fillStyle = v.shirtColor || "#42a5f5";
    ctx.beginPath();
    ctx.arc(v.x, v.y + 2 - bob, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#1d2b1f";
    ctx.stroke();

    // Head
    ctx.fillStyle = "#f2c6a0";
    ctx.beginPath();
    ctx.arc(v.x, v.y - 6 - bob, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#6d4c3d";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Mood indicator dot when scored
    if (v.scored) {
      ctx.fillStyle = v.mood >= 55 ? "#4caf50" : "#e53935";
      ctx.beginPath();
      ctx.arc(v.x + 8, v.y - 10 - bob, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawPlayer(player) {
    const ctx = this.ctx;
    const step = player.isMoving ? Math.sin(player.walkPhase) * 4 : 0;
    const bob = player.isMoving ? Math.abs(Math.cos(player.walkPhase)) * 2.5 : 0;

    // Ground shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 15, 13, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(player.x, player.y - bob);
    ctx.scale(player.facing, 1);

    // Animated boots/feet
    ctx.fillStyle = "#4e342e";
    ctx.beginPath();
    ctx.ellipse(-4 - step * 0.6, 13, 4.5, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(5 + step * 0.6, 13, 4.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Khaki zookeeper uniform body
    ctx.fillStyle = "#c8a96e";
    ctx.beginPath();
    ctx.roundRect(-9, -2, 18, 15, 5);
    ctx.fill();
    ctx.strokeStyle = "#5d4a26";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Belt
    ctx.fillStyle = "#5d4037";
    ctx.fillRect(-9, 8, 18, 3);
    ctx.fillStyle = "#f5c542";
    ctx.fillRect(-2, 7.5, 4, 4);

    // Arms
    ctx.fillStyle = "#c8a96e";
    ctx.beginPath();
    ctx.roundRect(-13, -1 + step * 0.4, 5, 10, 2.5);
    ctx.roundRect(8, -1 - step * 0.4, 5, 10, 2.5);
    ctx.fill();

    // Head
    ctx.fillStyle = "#f2c6a0";
    ctx.beginPath();
    ctx.arc(0, -9, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#6d4c3d";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Eyes
    ctx.fillStyle = "#1d1d1d";
    ctx.beginPath();
    ctx.arc(2.5, -9, 1.4, 0, Math.PI * 2);
    ctx.arc(6.5, -9, 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Ranger hat brim & crown
    ctx.fillStyle = "#3e6b3e";
    ctx.beginPath();
    ctx.ellipse(0, -15, 13, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4d824d";
    ctx.beginPath();
    ctx.roundRect(-7, -22, 14, 8, 3);
    ctx.fill();
    ctx.fillStyle = "#f5c542";
    ctx.fillRect(-7, -17, 14, 2);

    ctx.restore();

    // Carried food indicator beside keeper
    if (player.carryingFood) {
      const fx = player.x + 18 * player.facing;
      const fy = player.y - 4 - bob;
      ctx.fillStyle = player.carryingFood === "carnivore" ? "#e53935" : "#4caf50";
      ctx.beginPath();
      ctx.arc(fx, fy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#1d2b1f";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.font = "bold 8px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(player.carryingFood === "carnivore" ? "M" : "H", fx, fy + 3);
    }

    // Small label above keeper
    ctx.fillStyle = "rgba(29, 43, 31, 0.8)";
    ctx.fillRect(player.x - 24, player.y - 42, 48, 14);
    ctx.fillStyle = "#f5c542";
    ctx.font = "bold 9px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("KEEPER", player.x, player.y - 32);
  }

  _drawParticles(particles) {
    const ctx = this.ctx;
    ctx.save();
    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawPopups(popups) {
    const ctx = this.ctx;
    ctx.save();
    ctx.font = "bold 13px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    for (const p of popups) {
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
      ctx.fillText(p.text, p.x + 1, p.y + 1);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.restore();
  }
}
