'use strict';

function initFilm() {
  const player = document.getElementById('player');
  const cover = document.querySelector('.cover');
  const language = document.getElementById('language');
  const chapters = [...document.querySelectorAll('.chapters button')];
  const warning = document.getElementById('play-error');

  cover.hidden = false;
  document.querySelector('.subs').hidden = false;
  document.querySelector('.chapters').hidden = false;

  function showProgress() {
    const now = player.currentTime;
    chapters.forEach((chapter, i) => {
      const start = Number(chapter.dataset.start);
      const end = Number(chapters[i + 1]?.dataset.start || player.duration || 75);
      const fraction = Math.min(1, Math.max(0, (now - start) / (end - start)));
      chapter.style.setProperty('--played', (100 * fraction) + '%');
      if (now >= start && now < end) chapter.setAttribute('aria-current', 'true');
      else chapter.removeAttribute('aria-current');
    });
  }

  function playFrom(time) {
    cover.hidden = true;
    player.parentElement.classList.add('playing');
    warning.hidden = true;
    player.controls = true;
    player.currentTime = time;
    player.play().catch(error => {
      if (error.name !== 'AbortError') warning.hidden = false;
    });
  }

  player.controls = false;
  cover.addEventListener('click', () => {
    playFrom(0);
    player.focus({preventScroll: true});
  });
  chapters.forEach(button => {
    button.addEventListener('click', () => playFrom(Number(button.dataset.start)));
  });
  player.addEventListener('timeupdate', showProgress);
  player.addEventListener('ended', () => {
    cover.hidden = false;
    player.parentElement.classList.remove('playing');
    player.controls = false;
  });
  player.addEventListener('error', () => { warning.hidden = false; });
  language.addEventListener('change', () => {
    for (const track of player.textTracks) {
      track.mode = track.language === language.value ? 'showing' : 'disabled';
    }
  });
  player.textTracks.addEventListener('change', () => {
    language.value = [...player.textTracks].find(track => track.mode === 'showing')?.language || '';
  });
}

initFilm();
