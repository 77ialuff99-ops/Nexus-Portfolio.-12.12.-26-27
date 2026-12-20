/* ============================================================
   PVHarkez — утилиты
   ============================================================ */
'use strict';

const Utils = {
  rnd(a, b){ return a + Math.random() * (b - a); },
  rndi(a, b){ return Math.floor(this.rnd(a, b + 1)); },
  clamp(v, a, b){ return Math.max(a, Math.min(b, v)); },
  lerp(a, b, t){ return a + (b - a) * t; },
  dist(x1, y1, x2, y2){ return Math.hypot(x2 - x1, y2 - y1); },
  pick(arr){ return arr[Math.floor(Math.random() * arr.length)]; },
  shuffle(arr){
    const a = arr.slice();
    for(let i = a.length - 1; i > 0; i--){
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  uid(){ return Math.random().toString(36).slice(2) + Date.now().toString(36); },
  fmt(n){
    if(n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
    if(n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
    return Math.floor(n).toString();
  },
  pad(n, w){
    let s = n.toString();
    while(s.length < w) s = '0' + s;
    return s;
  },
  deg(rad){ return rad * 180 / Math.PI; },
  rad(deg){ return deg * Math.PI / 180; },
  angle(x1, y1, x2, y2){ return Math.atan2(y2 - y1, x2 - x1); },
  pointInRect(px, py, rx, ry, rw, rh){
    return px >= rx && px <= rx + rw && py >= ry && py <= ry + rh;
  },
  pointInCircle(px, py, cx, cy, r){
    return Math.hypot(px - cx, py - cy) <= r;
  }
};