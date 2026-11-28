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
  window.addEventListener('pointermove', function(e){
    mouse.x = e.clientX; mouse.y = e.clientY;
    var spot = document.getElementById('spot');
    if (spot) spot.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px) translate(-50%,-50%)';
  });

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

  document.getElementById('copyUser').addEventListener('click', function(){
    var v = this.getAttribute('data-user');
    var done = function(){ showToast('Ник скопирован: ' + v); };
    if (navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(v).then(done, function(){ showToast(v); });
    } else {
      showToast(v);
    }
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

  /* ---------- плейлист: 9 треков ---------- */
  var tracks = [{"id": "6sGIMrtIzQjdzNndVxe397", "title": "So Easy (To Fall In Love)", "artist": "Olivia Dean", "img": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e029a336bfb6d40bbd90a507417", "dur": 169}, {"id": "0oA9wBGDY4uyILLg4GymWP", "title": "Tom's Diner", "artist": "AnnenMayKantereit, Giant Rooks", "img": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e022186eb1b0b5436f858c0508c", "dur": 269}, {"id": "5odlY52u43F5BjByhxg7wg", "title": "golden hour", "artist": "JVKE", "img": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02c2504e80ba2f258697ab2954", "dur": 209}, {"id": "2jHBaZjG5QBfJYz7C8aZj5", "title": "Крылья", "artist": "Nautilus Pompilius", "img": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02844dd65e1fe0b89aa6ce1eb2", "dur": 225}, {"id": "40x5K8xyIWVmSeUrYjj0os", "title": "Lost on You", "artist": "LP", "img": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02af9276f7c7faec1beee16dc8", "dur": 268}, {"id": "5hY09NvKjD3gBQS3qhriXD", "title": "Танцы", "artist": "ssshhhiiittt!", "img": "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0267d822f59b9064e7e7dffd3a", "dur": 175}, {"id": "7dSzRotXIy4a4HKXrNTkrI", "title": "Половинка", "artist": "Танцы Минус", "img": "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02647974fd979d3498c6148f25", "dur": 170}];
  var plList = document.getElementById('plList');
  var plMosaic = document.getElementById('plMosaic');
  var plSub = document.getElementById('plSub');
  if (plList){
    var total = tracks.reduce(function(a, t){ return a + t.dur; }, 0);
    var mm = Math.floor(total / 60), ss = total % 60;
    var n = tracks.length;
    var w = (n % 10 === 1 && n % 100 !== 11) ? 'трек' : ((n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? 'трека' : 'треков');
    plSub.textContent = n + ' ' + w + ' · ' + mm + ' мин ' + (ss < 10 ? '0' + ss : ss) + ' сек';

    if (plMosaic){
      tracks.slice(0, 4).forEach(function(t){
        var im = document.createElement('img');
        im.src = t.img; im.alt = ''; im.loading = 'lazy';
        plMosaic.appendChild(im);
      });
    }

    var fmt = function(s){
      var m = Math.floor(s / 60), r = s % 60;
      return m + ':' + (r < 10 ? '0' + r : r);
    };

    var openRow = null;
    tracks.forEach(function(t, i){
      var row = document.createElement('div');
      row.className = 'pl-row';
      row.setAttribute('role', 'button');
      row.setAttribute('tabindex', '0');
      row.innerHTML =
        '<span class="idx">' + (i + 1) + '</span>' +
        '<img class="cov" alt="" loading="lazy">' +
        '<span class="tt"><b></b><span></span></span>' +
        '<span class="dur">' + fmt(t.dur) + '</span>' +
        '<span class="pl-btn"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg></span>';
      row.querySelector('.cov').src = t.img;
      row.querySelector('.tt b').textContent = t.title;
      row.querySelector('.tt span').textContent = t.artist;

      var toggle = function(){
        if (openRow === row){
          var p = row.nextElementSibling;
          if (p && p.classList.contains('pl-player')) p.remove();
          openRow = null;
          return;
        }
        if (openRow){
          var old = openRow.nextElementSibling;
          if (old && old.classList.contains('pl-player')) old.remove();
        }
        var box = document.createElement('div');
        box.className = 'pl-player';
        var fr = document.createElement('iframe');
        fr.src = 'https://open.spotify.com/embed/track/' + t.id + '?utm_source=generator&theme=0';
        fr.title = t.title + ' — ' + t.artist;
        fr.setAttribute('allow', 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture');
        fr.loading = 'lazy';
        box.appendChild(fr);
        row.after(box);
        openRow = row;
      };

      row.addEventListener('click', toggle);
      row.addEventListener('keydown', function(e){
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      });
      plList.appendChild(row);
    });
  }
})();
