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

    // Visitors (if any)
    for (const v of state.visitors) {
      this._drawVisitor(v);
    }

    // Player
    this._drawPlayer(state.player);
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

    // Wooden fence border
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

    // Enclosure nameplate
    ctx.fillStyle = "rgba(29, 43, 31, 0.8)";
    ctx.fillRect(enc.x + 8, enc.y + 8, Math.min(150, enc.w - 16), 20);
    ctx.fillStyle = "#f2f7f2";
    ctx.font = "bold 11px Segoe UI, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(enc.name, enc.x + 14, enc.y + 22);

    // Animals
    for (const animal of enc.animals) {
      ctx.beginPath();
      ctx.arc(animal.x, animal.y, animal.radius, 0, Math.PI * 2);
      ctx.fillStyle = animal.color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#2b2b2b";
      ctx.stroke();

      // Species label
      ctx.fillStyle = "#111";
      ctx.font = "bold 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(animal.species, animal.x, animal.y + 24);

      // Hunger bar above animal
      const barW = 28;
      const barH = 4;
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(animal.x - barW / 2, animal.y - 22, barW, barH);
      ctx.fillStyle = animal.hunger > 40 ? "#4caf50" : "#e53935";
      ctx.fillRect(animal.x - barW / 2, animal.y - 22, barW * (animal.hunger / 100), barH);
    }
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

  _drawVisitor(v) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.arc(v.x, v.y, v.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#42a5f5";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#1a237e";
    ctx.stroke();
  }

  _drawPlayer(player) {
    const ctx = this.ctx;
    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
    ctx.beginPath();
    ctx.ellipse(player.x, player.y + 12, player.radius * 0.85, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
    ctx.fillStyle = CONFIG.COLORS.PLAYER;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#3a2e08";
    ctx.stroke();

    ctx.fillStyle = "#1d2b1f";
    ctx.font = "bold 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Keeper", player.x, player.y - 22);
  }
}
