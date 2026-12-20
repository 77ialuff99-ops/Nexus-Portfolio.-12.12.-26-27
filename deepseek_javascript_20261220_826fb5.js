/* ============================================================
   PVHarkez — меню, выбор уровней, магазин, достижения
   ============================================================ */
'use strict';

const Menu = {
  showMain(){
    const ov = document.getElementById('overlay');
    ov.classList.remove('hide');
    ov.innerHTML = `
      <h1>PVHar<span class="pk">kez</span></h1>
      <h2>PlantesVsHarkez</h2>
      <div class="sub">// СЕКРЕТНАЯ ЛАБОРАТОРИЯ · ПРОТОКОЛ ЗАЧИСТКИ //</div>
      <div class="desc">
        Апокалипсис случился вчера. Группа «Харкез» прорвалась в лабораторию с востока.
        Ты — оператор биологической защиты. Выращивай мутировавшие растения, ставь барьеры
        и не дай заражённым добраться до шлюза слева. Каждая 10-я волна — босс.
      </div>
      <div style="display:flex; gap:.6em; flex-wrap:wrap; justify-content:center;">
        <button class="btn" id="btnPlay">ИГРАТЬ</button>
        <button class="btn purple" id="btnContinue">ПРОДОЛЖИТЬ</button>
        <button class="btn gold" id="btnShop">МАГАЗИН</button>
        <button class="btn small" id="btnAch">ДОСТИЖЕНИЯ</button>
      </div>
      <div class="sub" style="margin-top:.4em;">Сектор: ${Game.saveData.unlockedLevels + 1} / ${LEVELS.length} · Достижений: ${Game.saveData.achievements.length}/${ACHIEVEMENTS.length} · Монет: ♦ ${Game.saveData.coins}</div>
      <div class="sub" style="margin-top:.2em; opacity:.6;">В меню играет синтезированный рифф в стиле Back in Black (не оригинал)</div>
    `;
    document.getElementById('btnPlay').addEventListener('click', () => {
      Audio.stopMenuMusic();
      this.showLevelSelect();
    });
    document.getElementById('btnContinue').addEventListener('click', () => {
      Audio.stopMenuMusic();
      Audio.init();
      Audio.resume();
      Game.startLevel(Math.min(Game.saveData.unlockedLevels, LEVELS.length - 1));
    });
    document.getElementById('btnShop').addEventListener('click', () => this.showShop());
    document.getElementById('btnAch').addEventListener('click', () => this.showAchievements());
    Audio.init();
    Audio.resume();
    Audio.startMenuMusic();
  },

  showAchievements(){
    const ov = document.getElementById('overlay');
    ov.classList.remove('hide');
    let html = `<h1 style="font-size:2.8em;">ДОСТИЖЕНИЯ</h1>`;
    html += `<div id="levelSelect">`;
    AchievementManager.getAll().forEach(a => {
      html += `<div class="lvl-card ${a.got ? '' : 'locked'}" style="cursor:default;">
        <div class="lname">${a.icon} ${a.name}</div>
        <div class="ldesc">${a.desc}</div>
        <div class="lmeta">${a.got ? '★ Получено' : '— Не получено'}</div>
      </div>`;
    });
    html += `</div>`;
    html += `<button class="btn" id="btnBack">НАЗАД</button>`;
    ov.innerHTML = html;
    document.getElementById('btnBack').addEventListener('click', () => this.showMain());
  },

  showShop(){
    const ov = document.getElementById('overlay');
    ov.classList.remove('hide');
    let html = `<h1 style="font-size:3.2em;">МАГАЗИН</h1>`;
    html += `<div class="sub">// МОНЕТЫ: ♦ ${Game.saveData.coins} //</div>`;
    html += `<div id="levelSelect">`;
    UPGRADES.forEach(u => {
      const level = Upgrades.getLevel(u.id);
      const maxed = level >= u.maxLevel;
      const cost = Upgrades.getCost(u, level);
      const canBuy = Upgrades.canBuy(u);
      html += `<div class="shop-card" data-id="${u.id}">
        <div class="sname">${u.name}</div>
        <div class="sdesc">${u.desc}</div>
        <div class="slevel">Уровень: ${level} / ${u.maxLevel}</div>
        <div class="scost">${maxed ? '★ МАКС' : '♦ ' + cost}</div>
        <button class="btn small sbuy" data-id="${u.id}" ${maxed || !canBuy ? 'disabled' : ''}>${maxed ? 'МАКС' : 'КУПИТЬ'}</button>
      </div>`;
    });
    html += `</div>`;
    html += `<button class="btn" id="btnBack">НАЗАД</button>`;
    ov.innerHTML = html;
    ov.querySelectorAll('.sbuy').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const def = UPGRADES.find(u => u.id === id);
        if(Upgrades.buy(def)){
          AchievementManager.check('upgrader', true);
          const totalUpgrades = Object.keys(Game.saveData.upgrades)
            .reduce((sum, k) => sum + Game.saveData.upgrades[k], 0);
          AchievementManager.check('upgrader2', totalUpgrades >= 10);
          AchievementManager.check('upgrader3', totalUpgrades >= 25);
          this.showShop();
        } else {
          Audio.sfxHit();
        }
      });
    });
    document.getElementById('btnBack').addEventListener('click', () => this.showMain());
  },

  showLevelSelect(){
    const ov = document.getElementById('overlay');
    ov.classList.remove('hide');
    let html = `<h1 style="font-size:3.2em;">ВЫБОР СЕКТОРА</h1>`;
    html += `<div class="sub">// ВЫБЕРИ УРОВЕНЬ · ПРОГРЕСС СОХРАНЯЕТСЯ //</div>`;
    html += `<div id="levelSelect">`;
    LEVELS.forEach((lv, i) => {
      const locked = i > Game.saveData.unlockedLevels;
      const best = Game.saveData.bestScores[i] || 0;
      html += `<div class="lvl-card ${locked ? 'locked' : ''}" data-id="${i}">
        <div class="lname">${lv.name}</div>
        <div class="ldesc">${lv.desc}</div>
        <div class="lmeta">Волн: ${lv.waves} · Старт: ◆ ${lv.startEnergy}${lv.boss ? ' · БОСС' : ''}</div>
        ${best ? '<div class="lmeta">Рекорд: ★ ' + best + '</div>' : ''}
        <div class="lbadge">${locked ? '🔒' : (i <= Game.saveData.unlockedLevels ? '✓' : '')}</div>
      </div>`;
    });
    html += `</div>`;
    html += `<div style="display:flex; gap:.6em; margin-top:.5em;">
      <button class="btn small" id="btnBackMenu">В МЕНЮ</button>
    </div>`;
    ov.innerHTML = html;
    document.getElementById('btnBackMenu').addEventListener('click', () => {
      Audio.startMenuMusic();
      this.showMain();
    });
    ov.querySelectorAll('.lvl-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = parseInt(card.dataset.id);
        if(id > Game.saveData.unlockedLevels){ Audio.sfxHit(); return; }
        Audio.sfxSelect();
        Audio.stopMenuMusic();
        Audio.init();
        Audio.resume();
        Game.startLevel(id);
      });
    });
  }
};