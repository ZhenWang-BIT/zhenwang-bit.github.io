'use strict';
(() => {
  const panel = document.querySelector('.interactive');
  const slider = document.getElementById('progress');
  const symbols = 'ABCDEFGH';
  const colors = ['#be96ff','#ffa269','#ed85c9','#58dfcc','#fff6dd','#b5bac9','#ffdc7b','#83d3ff'];
  const bucket = 8;
  // The same ordered stream as the four counting sequences in the film.
  const stream = 'ABACDBEA' + 'BCADABAF' + 'ABCAAGBH' + 'CADBACAB';
  const sequence = panel.querySelector('.sequence');
  const bars = panel.querySelector('.stack-frame');
  for (let b=0; b<4; b++) {
    const part = document.createElement('div');
    for (const key of stream.slice(b*bucket, (b+1)*bucket)) {
      const item = document.createElement('span');
      item.textContent = key;
      item.style.setProperty('--item', colors[symbols.indexOf(key)]);
      part.append(item);
    }
    sequence.append(part);
  }
  function update() {
    const n = slider.valueAsNumber;
    const state = new Map();
    let dropped = [];
    for (let i=0; i<n; i++) {
      const key = stream[i], group = Math.floor(i/bucket)+1;
      if (!state.has(key)) state.set(key, {count:0, allowance:group-1});
      state.get(key).count++;
      if ((i+1)%bucket === 0) {
        dropped = [];
        for (const [s,v] of state) {
          if (v.count+v.allowance <= group) { state.delete(s); dropped.push(s); }
        }
      }
    }
    sequence.querySelectorAll('span').forEach((el,i) => {
      el.className = i >= n ? 'future' : i === n-1 ? 'arrived' : '';
    });
    const summary = [];
    bars.replaceChildren();
    for (const key of symbols) {
      const record = state.get(key);
      const count = record?.count || 0;
      const column = document.createElement('div');
      column.className = 'stack';
      column.style.setProperty('--item', colors[symbols.indexOf(key)]);
      column.innerHTML = count + '<div>' + '<i></i>'.repeat(count) + '</div>' + key;
      column.title = key + ' · Count ' + count + ' · Allowance ' + (record?.allowance || 0);
      bars.append(column);
      if (count) summary.push(column.title);
    }
    bars.setAttribute('aria-label',summary.join('. ') || 'All stacks empty');
    document.getElementById('position').value = n + ' / ' + stream.length;
    document.getElementById('active').value = state.size + ' / 8';
    document.getElementById('checkpoint').textContent = n && n%8===0 ? 'Check ' + n/8 : 'Next check at item ' + (Math.floor(n/8)+1)*8;
    document.getElementById('change').value = !n ? 'Ready' : n%8 ? 'Read ' + stream[n-1] : dropped.length ? 'Removed ' + dropped.join(', ') : 'All active counters kept';
    document.getElementById('group').disabled = document.getElementById('next').disabled = n === stream.length;
  }
  function move(n) { slider.value = n; update(); }
  document.getElementById('next').onclick = () => move(slider.valueAsNumber+1);
  document.getElementById('group').onclick = () => move((Math.floor(slider.valueAsNumber/8)+1)*8);
  document.getElementById('reset').onclick = () => move(0);
  slider.oninput = update;
  update();
  panel.hidden = false;
})();
