'use strict';
(() => {
  const panel = document.querySelector('.interactive');
  const inputs = [...panel.querySelectorAll('input')];
  const steps = panel.querySelector('.steps');
  const labels = inputs.map((el, i) => {
    const row = document.createElement('div');
    row.className = 'step-row';
    row.innerHTML = '<span>' + (50 + i * 10) + '–' + (60 + i * 10) + '%</span><div aria-hidden="true"><i></i><i></i></div><span></span>';
    steps.append(row);
    return row;
  });
  function update() {
    const values = inputs.map((el, i) => {
      const power = el.valueAsNumber;
      const minutes = 60 * 5 / power;
      el.parentElement.querySelector('output').value = power + ' kW';
      labels[i].querySelector('i').style.width = power + '%';
      labels[i].querySelector('i:last-child').style.width = (minutes / 30 * 100) + '%';
      labels[i].lastElementChild.textContent = minutes.toFixed(1) + ' min';
      return minutes;
    });
    document.getElementById('total').value = values.reduce((a, b) => a + b, 0).toFixed(1) + ' min';
    document.getElementById('sum').value = values.map(x => x.toFixed(1)).join(' + ') + ' min';
  }
  panel.addEventListener('input', update);
  document.getElementById('flat').onclick = () => { inputs.forEach(el => el.value = 60); update(); };
  document.getElementById('reset').onclick = () => { inputs.forEach(el => el.value = el.defaultValue); update(); };
  update();
  panel.hidden = false;
})();
