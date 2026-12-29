/**
 * Entry point: initializes Zoo Keeper and connects UI controls.
 */
window.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  const game = new Game(canvas);

  // Menu & overlay buttons
  const playClick = () => game.audio && game.audio.playClick();
  const muteBtn = document.getElementById("btn-mute");
  muteBtn.addEventListener("click", () => {
    const isMuted = game.audio.toggleMute();
    muteBtn.textContent = isMuted ? "Sound: Off" : "Sound: On";
  });

  document.getElementById("btn-start").addEventListener("click", () => { playClick(); game.loadLevel(0); });
  document.getElementById("btn-hud-restart").addEventListener("click", () => { playClick(); game.loadLevel(game.levelIndex); });
  document.getElementById("btn-pause").addEventListener("click", () => { playClick(); game.togglePause(); });
  document.getElementById("btn-resume").addEventListener("click", () => { playClick(); game.setMode("playing"); });
  document.getElementById("btn-restart").addEventListener("click", () => { playClick(); game.loadLevel(game.levelIndex); });
  document.getElementById("btn-menu").addEventListener("click", () => { playClick(); game.audio.stopMusic(); game.setMode("menu"); });

  document.getElementById("btn-next-level").addEventListener("click", () => {
    playClick();
    const next = (game.levelIndex + 1) % CONFIG.LEVELS.length;
    game.loadLevel(next);
  });
  document.getElementById("btn-replay-level").addEventListener("click", () => { playClick(); game.loadLevel(game.levelIndex); });
  document.getElementById("btn-retry").addEventListener("click", () => { playClick(); game.loadLevel(game.levelIndex); });
  document.getElementById("btn-gameover-menu").addEventListener("click", () => { playClick(); game.audio.stopMusic(); game.setMode("menu"); });

  // Toolbar slots
  document.querySelectorAll(".tool-slot").forEach((slot) => {
    slot.addEventListener("click", () => { playClick(); game.selectTool(slot.dataset.tool); });
  });

  // Start main loop
  game.start();
});
