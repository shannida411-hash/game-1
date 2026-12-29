/**
 * Entry point: initializes Zoo Keeper and connects UI controls.
 */
window.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  const game = new Game(canvas);

  // Menu & overlay buttons
  document.getElementById("btn-start").addEventListener("click", () => game.loadLevel(0));
  document.getElementById("btn-pause").addEventListener("click", () => game.togglePause());
  document.getElementById("btn-resume").addEventListener("click", () => game.setMode("playing"));
  document.getElementById("btn-restart").addEventListener("click", () => game.loadLevel(game.levelIndex));
  document.getElementById("btn-menu").addEventListener("click", () => game.setMode("menu"));

  document.getElementById("btn-next-level").addEventListener("click", () => {
    const next = (game.levelIndex + 1) % CONFIG.LEVELS.length;
    game.loadLevel(next);
  });
  document.getElementById("btn-replay-level").addEventListener("click", () => game.loadLevel(game.levelIndex));
  document.getElementById("btn-retry").addEventListener("click", () => game.loadLevel(game.levelIndex));
  document.getElementById("btn-gameover-menu").addEventListener("click", () => game.setMode("menu"));

  // Toolbar slots
  document.querySelectorAll(".tool-slot").forEach((slot) => {
    slot.addEventListener("click", () => game.selectTool(slot.dataset.tool));
  });

  // Start main loop
  game.start();
});
