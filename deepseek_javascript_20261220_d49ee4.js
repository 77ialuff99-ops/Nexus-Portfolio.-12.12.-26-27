/* ============================================================
   PVHarkez — диалоговая система
   ============================================================ */
'use strict';

const Dialog = {
  queue: [],
  active: false,

  show(queue){
    if(!queue || queue.length === 0) return;
    this.queue = queue.slice();
    this.active = true;
    this.next();
  },

  next(){
    const el = document.getElementById('dialog');
    if(this.queue.length === 0){
      el.classList.remove('on');
      this.active = false;
      return;
    }
    const item = this.queue.shift();
    el.querySelector('.speaker').textContent = item.sp;
    el.querySelector('.text').textContent = item.tx;
    el.classList.add('on');
  },

  skip(){
    this.queue = [];
    document.getElementById('dialog').classList.remove('on');
    this.active = false;
  },

  bind(){
    document.getElementById('dialog').addEventListener('click', () => {
      this.next();
    });
  }
};