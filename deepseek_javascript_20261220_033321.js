/* ============================================================
   PVHarkez — точка входа
   ============================================================ */
'use strict';

(async function main(){
  Game.init();
  Render.init();
  Input.bind();
  Dialog.bind();

  document.getElementById('btnMusic').addEventListener('click', () => UI.toggleMusic());
  document.getElementById('btnSfx').addEventListener('click', () => UI.toggleSfx());
  document.getElementById('btnPause').addEventListener('click', () => Game.pause());
  document.getElementById('btnMenu').addEventListener('click', () => {
    if(Game.state === 'playing' || Game.state === 'paused'){
      if(!confirm('Выйти в меню? Прогресс уровня будет потерян.')) return;
      Game.toMenu();
    }
  });

  document.getElementById('btnMusic').classList.toggle('off', !Game.saveData.settings.musicOn);
  document.getElementById('btnSfx').classList.toggle('off', !Game.saveData.settings.sfxOn);

  await loadAllSprites();
  UI.updateHUD();
  AchievementManager.updateUI();
  Menu.showMain();

  let lastTime = 0;
  function loop(ts){
    if(!lastTime) lastTime = ts;
    let dt = (ts - lastTime) / 1000;
    lastTime = ts;
    dt = Math.min(dt, 0.05);

    Game.update(dt);
    Render.frame(Game.time);

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();