/**
 * Canvas 2D renderer for Zoo Keeper.
 */
class Renderer {
  constructor(ctx, width, height) {
    this.ctx = ctx;
    this.width = width;
    this.height = height;
  }

  render(state) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Grass background
    ctx.fillStyle = CONFIG.COLORS.GRASS;
    ctx.fillRect(0, 0, this.width, this.height);

    // Main horizontal path & gate path
    ctx.fillStyle = CONFIG.COLORS.PATH;
    ctx.fillRect(0, 310, this.width, 60);
    ctx.fillRect(450, 370, 60, 170);

    // Gate label
    ctx.fillStyle = CONFIG.COLORS.TEXT_DARK;
    ctx.font = "bold 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("MAIN GATE", 480, 526);

    // Enclosures
    for (const enc of state.enclosures) {
      this._drawEnclosure(enc);
    }

    // Food stations
    for (const st of state.foodStations) {
      this._drawFoodStation(st);
    }

    // Player
    this._drawPlayer(state.player);
  }

  _drawEnclosure(enc) {
    const ctx = this.ctx;

    // Ground
    ctx.fillStyle = enc.color;
    ctx.fillRect(enc.x, enc.y, enc.w, enc.h);

    // Fence border
    ctx.strokeStyle = CONFIG.COLORS.FENCE;
    ctx.lineWidth = 6;
    ctx.strokeRect(enc.x, enc.y, enc.w, enc.h);

    // Enclosure title
    ctx.fillStyle = "#1d2b1f";
    ctx.font = "bold 13px Segoe UI, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(enc.name, enc.x + 10, enc.y + 20);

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
      ctx.font = "11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(animal.species, animal.x, animal.y + 26);

      // Tiny hunger bar above animal
      const barW = 28;
      const barH = 4;
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.fillRect(animal.x - barW / 2, animal.y - 22, barW, barH);
      ctx.fillStyle = animal.hunger > 40 ? "#4caf50" : "#e53935";
      ctx.fillRect(animal.x - barW / 2, animal.y - 22, barW * (animal.hunger / 100), barH);
    }
  }

  _drawFoodStation(st) {
    const ctx = this.ctx;
    ctx.fillStyle = st.color;
    ctx.beginPath();
    ctx.arc(st.x, st.y, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#1d2b1f";
    ctx.stroke();

    ctx.fillStyle = "#1d2b1f";
    ctx.font = "bold 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(st.label, st.x, st.y + 34);
  }

  _drawPlayer(player) {
    const ctx = this.ctx;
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
