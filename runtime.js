/* Independent recovery, essential sizing and conservative release checking. */
(function () {
  'use strict';
  if (window.crosswordRuntime) return;
  var ready = false, touched = false, timer, checkTimer;
  var recovery = document.getElementById('recovery');
  var game = document.getElementById('game');
  function fail() { if (!ready) recovery.hidden = false; }
  function resize() {
    if (window.CSS && CSS.supports && CSS.supports('container-type', 'inline-size') && CSS.supports('width', '1cqw') && CSS.supports('width', 'min(1px, 2px)')) return;
    var size = Math.min(document.documentElement.clientWidth, document.documentElement.clientHeight);
    game.style.width = size + 'px'; game.style.height = size + 'px';
    var content = size * .97;
    if (window.getComputedStyle) { var style = window.getComputedStyle(game); content = game.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight); }
    game.style.setProperty('--unit', (content / 100) + 'px');
    game.style.setProperty('--cell-size', 'calc(4.4 * var(--unit))');
    game.style.setProperty('--cell-gap', 'calc(.25 * var(--unit))');
  }
  resize(); window.addEventListener('resize', resize);
  ['pointerdown', 'mousedown', 'touchstart', 'keydown', 'input', 'paste', 'focusin'].forEach(function (name) {
    game.addEventListener(name, function () { touched = true; }, true);
  });
  window.addEventListener('error', fail, true);
  window.addEventListener('unhandledrejection', fail);
  document.getElementById('retry-startup').onclick = function () { window.location.reload(); };
  timer = window.setTimeout(fail, 8000);
  function schedule() { checkTimer = window.setTimeout(check, 300000); }
  function check() {
    if (document.hidden) { schedule(); return; }
    var request = new XMLHttpRequest();
    request.open('GET', './release.json?t=' + Date.now(), true); request.timeout = 5000;
    var ended = false;
    function finish() { if (!ended) { ended = true; schedule(); } }
    request.onload = function () {
      try {
        var next = JSON.parse(request.responseText);
        if (request.status === 200 && /^[a-f0-9]{16}$/.test(next.release) && next.release !== window.crosswordRelease && !touched && ready) {
          // Fail closed if session storage is unavailable; one automatic reload per tab.
          if (!sessionStorage.getItem('crossword-auto-reloaded')) {
            sessionStorage.setItem('crossword-auto-reloaded', next.release);
            if (!touched) window.location.replace('./?release=' + next.release);
          }
        }
      } catch (_) {} finally { finish(); }
    };
    request.onerror = request.ontimeout = request.onabort = finish;
    try { request.send(); } catch (_) { finish(); }
  }
  window.crosswordRuntime = {
    ready: function () { if (!document.querySelector('link[rel=stylesheet]').sheet) { fail(); return; } if (ready) return; ready = true; window.crosswordStarted = true; clearTimeout(window.crosswordEarlyTimer); clearTimeout(timer); recovery.hidden = true; checkTimer = window.setTimeout(check, 60000); },
    fail: fail
  };
}());
