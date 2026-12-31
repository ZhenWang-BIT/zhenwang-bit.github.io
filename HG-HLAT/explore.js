'use strict';
(() => {
  const panel = document.querySelector('.interactive');
  const slider = document.getElementById('length');
  const buttons = [...panel.querySelectorAll('[data-channel]')];
  const canvases = [...panel.querySelectorAll('canvas')];
  const colors = ['#ff913e', '#48d6c5', '#ffca59'];
  const clip = x => Math.min(1, Math.max(0, x));
  function smooth(a, b, x) {
    const s = clip((x - a) / (b - a));
    return s * s * (3 - 2 * s);
  }
  // These three synthetic signals and the 61-sample default also appear in the film.
  function signal(i, channel) {
    const x = i / 147;
    if (channel === 0) return clip(.08 + .77 * x + .038 * Math.sin(12*x) + .012 * Math.cos(187*x));
    if (channel === 1) return clip(.81 - .29 * smooth(.27,.295,x) - .23 * smooth(.56,.59,x) - .15 * smooth(.79,.84,x) + .025 * Math.sin(48*x));
    return clip(.17 + .55 * x + .087 * Math.sin(10*x - 1) + .018 * Math.cos(133*x));
  }
  function draw(index) {
    const ctx = canvases[index].getContext('2d');
    ctx.clearRect(0,0,560,560);
    return ctx;
  }
  function blend(c1,c2,s) {
    const rgb = [1,3,5].map(i => Math.round((1-s)*parseInt(c1.slice(i,i+2),16)+s*parseInt(c2.slice(i,i+2),16)));
    return 'rgb(' + rgb.join(',') + ')';
  }
  let channel = 0;
  function update() {
    buttons.forEach((btn,i) => btn.setAttribute('aria-pressed', String(channel === i)));
    const n = slider.valueAsNumber;
    const first = 76 - (n-1)/2, last = first+n-1;
    const color = colors[channel];
    const counts = Array(16).fill(0);
    document.getElementById('sample-size').value = n + ' samples';
    const trace = draw(0), histogram = draw(1), field = draw(2);
    trace.fillStyle = color + '1c';
    trace.fillRect(24+first*3.48,24,(n-1)*3.48,512);
    for (let i=0; i<148; i++) {
      const y = signal(i,channel), inRange = first <= i && i <= last;
      if (inRange) counts[Math.min(15,Math.floor(y*16))]++;
      trace.fillStyle = inRange ? color : '#505761';
      trace.beginPath();
      trace.arc(24+i*3.48, 536-512*y, inRange ? 4.8 : 3.2, 0, 2*Math.PI);
      trace.fill();
    }
    const peak = Math.max(...counts);
    const angles = counts.map(c => Math.acos(c/peak));
    for (let i=0; i<16; i++) {
      const h = 483 * counts[i] / peak;
      histogram.fillStyle = i === 6 || i === 7 ? '#fff1dc' : color;
      histogram.fillRect(26+32*i,522-h,27,Math.max(2,h));
      for (let j=0; j<16; j++) {
        const a = .5 * (1 + Math.cos(angles[i]+angles[j]));
        field.fillStyle = a < .5 ? blend('#202933',color,2*a) : blend(color,'#fff1dc',2*a-1);
        field.fillRect(24+32*i,24+32*j,30,30);
      }
    }
    field.lineWidth = 5;
    field.strokeStyle = '#fff';
    field.strokeRect(24+32*6,24+32*7,30,30);
    const angle = i => (angles[i]*180/Math.PI).toFixed(1)+'°';
    const value = Math.cos(angles[6]+angles[7]);
    document.getElementById('pair').value = 'cos(' + angle(6) + ' + ' + angle(7) + ') ≈ ' + value.toFixed(3);
    canvases[1].setAttribute('aria-label','Counts by bin, from low to high. ' + counts.join(', '));
    canvases[2].setAttribute('aria-label','16 by 16 angular field. Selected value ' + value.toFixed(3));
  }
  slider.oninput = update;
  buttons.forEach((btn,i) => btn.onclick = () => { channel = i; update(); });
  document.getElementById('reset').onclick = () => { channel = 0; slider.value = slider.defaultValue; update(); };
  update();
  panel.hidden = false;
})();
