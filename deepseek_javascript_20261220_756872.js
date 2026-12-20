/* ============================================================
   PVHarkez — дерево прокачки
   ============================================================ */
'use strict';

const UPGRADES = [
  {
    id:'damage',
    name:'Урон',
    desc:'+10% к урону всех растений за уровень.',
    maxLevel:10,
    baseCost:100,
    costPerLevel:150,
    effect:'damage',
    perLevel:0.10
  },
  {
    id:'health',
    name:'Прочность',
    desc:'+15% к здоровью всех растений за уровень.',
    maxLevel:10,
    baseCost:100,
    costPerLevel:150,
    effect:'health',
    perLevel:0.15
  },
  {
    id:'speed',
    name:'Скорострельность',
    desc:'-5% к перезарядке атак за уровень.',
    maxLevel:8,
    baseCost:150,
    costPerLevel:200,
    effect:'speed',
    perLevel:0.05
  },
  {
    id:'energy',
    name:'Энергия',
    desc:'+10% к стартовой энергии за уровень.',
    maxLevel:8,
    baseCost:125,
    costPerLevel:175,
    effect:'energy',
    perLevel:0.10
  },
  {
    id:'recharge',
    name:'Перезарядка',
    desc:'-8% к перезарядке карточек за уровень.',
    maxLevel:6,
    baseCost:200,
    costPerLevel:250,
    effect:'recharge',
    perLevel:0.08
  },
  {
    id:'slow',
    name:'Замедление',
    desc:'+20% к длительности замедления за уровень.',
    maxLevel:5,
    baseCost:150,
    costPerLevel:200,
    effect:'slow',
    perLevel:0.20
  },
  {
    id:'crit',
    name:'Критический удар',
    desc:'+5% шанс крита за уровень.',
    maxLevel:10,
    baseCost:175,
    costPerLevel:225,
    effect:'crit',
    perLevel:0.05
  },
  {
    id:'orb',
    name:'Энергия орбов',
    desc:'+2 к энергии с орба за уровень.',
    maxLevel:10,
    baseCost:100,
    costPerLevel:150,
    effect:'orb',
    perLevel:2
  },
  {
    id:'coins',
    name:'Монеты',
    desc:'+10% к получаемым монетам за уровень.',
    maxLevel:5,
    baseCost:150,
    costPerLevel:200,
    effect:'coins',
    perLevel:0.10
  },
  {
    id:'resistance',
    name:'Сопротивление',
    desc:'-5% к урону по растениям за уровень.',
    maxLevel:8,
    baseCost:175,
    costPerLevel:225,
    effect:'resistance',
    perLevel:0.05
  },
  {
    id:'range',
    name:'Дальность',
    desc:'+10% к дальности атак за уровень.',
    maxLevel:5,
    baseCost:150,
    costPerLevel:200,
    effect:'range',
    perLevel:0.10
  }
];

const Upgrades = {
  getLevel(id){
    return (Game.saveData && Game.saveData.upgrades && Game.saveData.upgrades[id]) || 0;
  },

  getCost(def, level){
    return def.baseCost + def.costPerLevel * level;
  },

  canBuy(def){
    const level = this.getLevel(def.id);
    if(level >= def.maxLevel) return false;
    const cost = this.getCost(def, level);
    return Game.saveData.coins >= cost;
  },

  buy(def){
    if(!this.canBuy(def)) return false;
    const level = this.getLevel(def.id);
    const cost = this.getCost(def, level);
    Game.saveData.coins -= cost;
    Game.saveData.upgrades[def.id] = level + 1;
    Save.save(Game.saveData);
    Audio.sfxCoin();
    return true;
  },

  getBonus(effect){
    let total = 0;
    UPGRADES.forEach(def => {
      if(def.effect === effect){
        const level = this.getLevel(def.id);
        total += level * def.perLevel;
      }
    });
    return total;
  },

  applyDamage(base){
    return base * (1 + this.getBonus('damage'));
  },

  applyHealth(base){
    return base * (1 + this.getBonus('health'));
  },

  applySpeed(base){
    return base * (1 - this.getBonus('speed'));
  },

  applyRecharge(base){
    return base * (1 - this.getBonus('recharge'));
  },

  applySlow(base){
    return base * (1 + this.getBonus('slow'));
  },

  applyOrb(base){
    return base + this.getBonus('orb');
  },

  applyResistance(base){
    return base * (1 - this.getBonus('resistance'));
  },

  applyRange(base){
    return base * (1 + this.getBonus('range'));
  },

  applyEnergy(base){
    return base * (1 + this.getBonus('energy'));
  },

  applyCoins(base){
    return base * (1 + this.getBonus('coins'));
  }
};