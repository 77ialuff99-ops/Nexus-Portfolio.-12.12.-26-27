/* ============================================================
   PVHarkez — загрузка спрайтов
   ============================================================ */
'use strict';

const Sprites = {};

function loadCssSprite(className, w, h){
  return new Promise(resolve => {
    const el = document.createElement('div');
    el.className = className;
    el.style.cssText = `position:absolute;left:-9999px;top:0;width:${w}px;height:${h}px;background-size:contain;background-repeat:no-repeat;`;
    document.body.appendChild(el);
    const style = getComputedStyle(el);
    const bg = style.backgroundImage;
    document.body.removeChild(el);
    if(!bg || bg === 'none'){ resolve(null); return; }
    const match = bg.match(/url\(["']?(.+?)["']?\)/);
    if(!match){ resolve(null); return; }
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      resolve(c);
    };
    img.onerror = () => resolve(null);
    img.src = match[1];
  });
}

async function loadAllSprites(){
  const list = {};
  for(const key in PLANT_TYPES){
    list[key] = 'p-' + PLANT_TYPES[key].sprite;
  }
  for(const key in ENEMY_TYPES){
    list['e-' + key] = 'e-' + ENEMY_TYPES[key].sprite;
  }
  const promises = [];
  for(const key in list){
    promises.push(loadCssSprite(list[key], 128, 128).then(spr => {
      if(spr) Sprites[key] = spr;
    }));
  }
  await Promise.all(promises);
  for(const key in ENEMY_TYPES){
    if(!Sprites['e-' + key] && Sprites[key]){
      Sprites['e-' + key] = Sprites[key];
    }
  }
}

function getPlantSprite(typeKey){
  return Sprites[typeKey] || null;
}

function getEnemySprite(typeKey){
  return Sprites['e-' + typeKey] || Sprites[typeKey] || null;
}