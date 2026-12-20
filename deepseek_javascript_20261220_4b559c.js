/* ============================================================
   PVHarkez — достижения
   ============================================================ */
'use strict';

const ACHIEVEMENTS = [
  { id:'firstPlant', name:'Первый росток', desc:'Посадить первое растение', icon:'🌱' },
  { id:'wave5', name:'Отбил 5 волн', desc:'Дойти до 5-й волны', icon:'⚔' },
  { id:'wave10', name:'Отбил 10 волн', desc:'Дойти до 10-й волны', icon:'🔥' },
  { id:'wave15', name:'Отбил 15 волн', desc:'Дойти до 15-й волны', icon:'⚡' },
  { id:'wave20', name:'Отбил 20 волн', desc:'Дойти до 20-й волны', icon:'💥' },
  { id:'boss1', name:'Убийца босса', desc:'Убить первого босса', icon:'💀' },
  { id:'boss5', name:'Гроза боссов', desc:'Убить 5 боссов', icon:'☠' },
  { id:'boss10', name:'Легенда', desc:'Убить 10 боссов', icon:'👹' },
  { id:'level1', name:'Сектор B-07', desc:'Пройти первый уровень', icon:'⭐' },
  { id:'level5', name:'Био-купол', desc:'Пройти 5 уровней', icon:'🌟' },
  { id:'level10', name:'Купол смерти', desc:'Пройти 10 уровней', icon:'✨' },
  { id:'level15', name:'Химическая лаборатория', desc:'Пройти 15 уровней', icon:'💫' },
  { id:'level20', name:'Ядро', desc:'Пройти игру', icon:'👑' },
  { id:'collector', name:'Коллекционер', desc:'Собрать 500 энергии', icon:'⚡' },
  { id:'collector2', name:'Богач', desc:'Собрать 5000 энергии', icon:'💰' },
  { id:'collector3', name:'Магнат', desc:'Собрать 50000 энергии', icon:'💎' },
  { id:'killer', name:'Убийца', desc:'Убить 100 врагов', icon:'🗡' },
  { id:'killer2', name:'Мясник', desc:'Убить 1000 врагов', icon:'🪓' },
  { id:'killer3', name:'Легендарный убийца', desc:'Убить 10000 врагов', icon:'⚔' },
  { id:'plantmaster', name:'Мастер растений', desc:'Посадить 100 растений', icon:'🌿' },
  { id:'plantmaster2', name:'Садовник', desc:'Посадить 1000 растений', icon:'🌳' },
  { id:'upgrader', name:'Прокачка', desc:'Купить первое улучшение', icon:'🔧' },
  { id:'upgrader2', name:'Инженер', desc:'Купить 10 улучшений', icon:'⚙' },
  { id:'upgrader3', name:'Гений', desc:'Купить 25 улучшений', icon:'🧪' },
  { id:'perfect', name:'Идеально', desc:'Пройти уровень без потерь', icon:'🏆' },
  { id:'speedrun', name:'Спидран', desc:'Пройти уровень за 5 минут', icon:'⏱' }
];

const AchievementManager = {
  has(id){
    return Game.saveData.achievements.includes(id);
  },

  unlock(id){
    if(this.has(id)) return;
    Game.saveData.achievements.push(id);
    Save.save(Game.saveData);
    Audio.sfxAch();
    const def = ACHIEVEMENTS.find(a => a.id === id);
    if(def) UI.showMessage(`★ ${def.name}`, 2.5);
    UI.updateAchievements();
  },

  check(id, condition){
    if(condition) this.unlock(id);
  },

  updateUI(){
    const cont = document.getElementById('achievements');
    cont.innerHTML = '';
    ACHIEVEMENTS.forEach(a => {
      if(this.has(a.id)){
        const el = document.createElement('div');
        el.className = 'ach on';
        el.textContent = a.icon;
        el.title = a.name + ' — ' + a.desc;
        cont.appendChild(el);
      }
    });
  },

  getAll(){
    return ACHIEVEMENTS.map(a => ({
      ...a,
      got: this.has(a.id)
    }));
  }
};