(function(){
  "use strict";

  /* ---------- тема ---------- */
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch(e){}
  var prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  var theme = saved || (prefersLight ? 'light' : 'dark');
  applyTheme(theme);

  function applyTheme(t){
    root.setAttribute('data-theme', t);
    var ic = document.getElementById('themeIcon');
    if (!ic) return;
    ic.setAttribute('d', t === 'light'
      ? 'M12 4v2M12 18v2M4 12h2M18 12h2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4M12 8.5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 0 0 0-7z'
      : 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z');
  }

  document.getElementById('theme').addEventListener('click', function(){
    theme = theme === 'light' ? 'dark' : 'light';
    applyTheme(theme);
    try { localStorage.setItem('theme', theme); } catch(e){}
  });

  /* ---------- печатающийся текст ---------- */
  var lines = [
    'Учусь в школе, копаюсь в Linux по вечерам.',
    'Знаю базу: SSH и Docker. Остальное — гугл.',
    'Чаще ломается, чем работает с первого раза.'
  ];
  var el = document.getElementById('typed');
  var li = 0, ci = 0, del = false;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduced) {
    el.textContent = lines[0];
  } else {
    (function tick(){
      var text = lines[li];
      if (!del) {
        ci++;
        el.textContent = text.slice(0, ci);
        if (ci === text.length) { del = true; return setTimeout(tick, 2400); }
        setTimeout(tick, 34 + Math.random() * 45);
      } else {
        ci--;
        el.textContent = text.slice(0, ci);
        if (ci === 0) { del = false; li = (li + 1) % lines.length; return setTimeout(tick, 320); }
        setTimeout(tick, 16);
      }
    })();
  }

  /* ---------- звёзды/точки на фоне ---------- */
  var cv = document.getElementById('stars');
  var ctx = cv.getContext('2d');
  var pts = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);

  function resize(){
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.floor(W * dpr); cv.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var n = Math.min(70, Math.round(W / 16));
    pts = [];
    for (var i = 0; i < n; i++){
      pts.push({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 1.5 + 0.4,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.16,
        a: Math.random() * 0.5 + 0.15
      });
    }
  }

  var mouse = { x: -999, y: -999 };
  var spot = document.getElementById('spot');
  var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;

  window.addEventListener('pointermove', function(e){
    mouse.x = e.clientX; mouse.y = e.clientY;
    if (spot && !coarse) spot.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px) translate(-50%,-50%)';
  });

  // на сенсорных устройствах огонёк следует за прокруткой, а не за нажатием
  if (spot && coarse){
    window.addEventListener('scroll', function(){
      spot.style.transform = 'translate(-50%,' + (window.scrollY * 0.4) + 'px)';
    }, { passive: true });
  }

  function draw(){
    ctx.clearRect(0, 0, W, H);
    var accent = getComputedStyle(root).getPropertyValue('--accent').trim() || '#8b7cf6';
    for (var i = 0; i < pts.length; i++){
      var p = pts[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

      var dx = p.x - mouse.x, dy = p.y - mouse.y;
      var d2 = dx * dx + dy * dy;
      if (d2 < 18000){
        ctx.strokeStyle = accent;
        ctx.globalAlpha = (1 - d2 / 18000) * 0.28;
        ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      ctx.globalAlpha = p.a;
      ctx.fillStyle = accent;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener('resize', resize);
  if (!reduced) requestAnimationFrame(draw);

  /* ---------- прогресс прокрутки ---------- */
  var bar = document.getElementById('bar');
  function onScroll(){
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- появление блоков ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function(x){ io.observe(x); });
  } else {
    reveals.forEach(function(x){ x.classList.add('in'); });
  }
  // страховка: если что-то помешало появлению, блоки всё равно видны
  setTimeout(function(){
    reveals.forEach(function(x){ x.classList.add('in'); });
  }, 3000);

  /* ---------- копирование ника ---------- */
  var toast = document.getElementById('toast');
  var toastT;
  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function(){ toast.classList.remove('on'); }, 1600);
  }

  /* ---------- общее копирование с запасным способом ---------- */
  function copyText(text, okMsg, failMsg){
    function fallback(){
      try{
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, ta.value.length);
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(ok ? okMsg : failMsg);
      } catch(e){
        showToast(failMsg);
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){ showToast(okMsg); }, fallback);
    } else {
      fallback();
    }
  }

  /* ---------- копирование ника ---------- */
  document.getElementById('copyUser').addEventListener('click', function(){
    var v = this.getAttribute('data-user');
    copyText(v, 'Ник скопирован: ' + v, v);
  });

  /* ---------- копирование Discord ---------- */
  document.getElementById('copyDiscord').addEventListener('click', function(){
    var v = this.getAttribute('data-discord');
    copyText(v, 'aidol11 скопирован', v);
  });

  /* ---------- копирование ника друга ---------- */
  document.getElementById('copyFriend').addEventListener('click', function(){
    var v = this.getAttribute('data-user');
    copyText(v, 'Ник скопирован: ' + v, v);
  });

  /* ---------- часы ---------- */
  var clock = document.getElementById('clock');
  function tickClock(){
    var d = new Date();
    var p = function(n){ return n < 10 ? '0' + n : '' + n; };
    clock.textContent = p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ---------- терминал ---------- */
  var term = document.getElementById('termBody');
  var script = [
    { t: 'p', s: '$ ' },
    { t: 'c', s: 'neofetch --short' },
    { t: 'n', s: '\n' },
    { t: 'o', s: 'aidol@furros\nOS       FurrOS 1.0 x86_64\nKernel   7.3.6-arch1-1\nShell    bash 5.3.20\nDE       Plasma 6.8.3\nCPU      Ryzen 5 5500U\nMemory   6409MiB / 15360MiB' },
    { t: 'n', s: '\n' },
    { t: 'p', s: '$ ' },
    { t: 'c', s: 'uptime -p' },
    { t: 'n', s: '\n' },
    { t: 'o', s: 'up 1 hour, 39 minutes' },
    { t: 'n', s: '\n' },
    { t: 'p', s: '$ ' }
  ];

  if (reduced){
    term.innerHTML = '<span class="p">$ </span><span class="c">neofetch --short</span>\n<span class="o">aidol@furros · FurrOS 1.0 · Plasma 6.8.3 · bash</span>\n<span class="p">$ </span><span class="caret"></span>';
  } else {
    var si = 0, sIdx = 0;
    (function typeTerm(){
      if (si >= script.length){
        var caret = document.createElement('span');
        caret.className = 'caret';
        term.appendChild(caret);
        return;
      }
      var part = script[si];
      if (sIdx === 0){
        var span = document.createElement('span');
        span.className = part.t;
        term.appendChild(span);
      }
      var last = term.lastChild;
      last.textContent += part.s.charAt(sIdx);
      sIdx++;
      if (sIdx >= part.s.length){ si++; sIdx = 0; }
      setTimeout(typeTerm, part.t === 'o' ? 8 : 46);
    })();
  }

  document.getElementById('year').textContent = new Date().getFullYear();
})();
