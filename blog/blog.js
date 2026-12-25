(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* плавный скролл, как на главной */
  var lenis = null;
  if (!reduce && innerWidth > 768 && typeof Lenis !== 'undefined'){
    lenis = new Lenis({ lerp: 0.07, smoothWheel: true });
    (function raf(t){ lenis.raf(t); requestAnimationFrame(raf); })(0);
  }
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click', function(e){
      var id = a.getAttribute('href').slice(1), el = id && document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      var y = id === 'top' ? 0 : el.getBoundingClientRect().top + scrollY;
      if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  /* шапка появляется, блоки всплывают при прокрутке */
  document.documentElement.classList.add('go');
  var els = document.querySelectorAll('.rise');
  if (reduce || !('IntersectionObserver' in window)) els.forEach(function(el){ el.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    els.forEach(function(el){ io.observe(el); });
  }

  /* меню: белая «капля» под курсором, в покое стоит на «Блоге» */
  var links = document.getElementById('navLinks'), blob = document.getElementById('navBlob'), active = links.querySelector('.is-on');
  function move(a){
    blob.style.width = a.offsetWidth + 'px'; blob.style.transform = 'translateX(' + a.offsetLeft + 'px)';
    links.querySelectorAll('a').forEach(function(x){ x.classList.toggle('is-on', x === a); });
  }
  links.querySelectorAll('a').forEach(function(a){ a.addEventListener('mouseenter', function(){ move(a); }); });
  links.addEventListener('mouseleave', function(){ move(active); });
  addEventListener('resize', function(){ move(active); });
  move(active);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ move(active); });

  /* меню на телефоне */
  var btn = document.getElementById('menuBtn'), menu = document.getElementById('mMenu'), label = document.getElementById('menuLabel');
  function setOpen(on){ menu.classList.toggle('open', on); btn.setAttribute('aria-expanded', on); label.textContent = on ? 'Закрыть' : 'Меню'; }
  btn.addEventListener('click', function(e){ e.stopPropagation(); setOpen(!menu.classList.contains('open')); });
  document.addEventListener('click', function(e){ if (!menu.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') setOpen(false); });
})();
/* ---- кастомный курсор ---- */
(function(){
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var dot = document.createElement('div'), ring = document.createElement('div');
  dot.className = 'cur-dot'; ring.className = 'cur-ring';
  document.body.append(ring, dot);
  root.classList.add('has-cursor');

  var x = -100, y = -100, rx = x, ry = y, raf = 0;
  function place(el, px, py){ el.style.translate = px + 'px ' + py + 'px'; }
  function tick(){
    rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
    place(ring, rx, ry);
    raf = (Math.abs(x - rx) + Math.abs(y - ry) > 0.1) ? requestAnimationFrame(tick) : 0;
  }
  addEventListener('mousemove', function(e){
    x = e.clientX; y = e.clientY;
    if (!root.classList.contains('cur-on')){ rx = x; ry = y; root.classList.add('cur-on'); }
    place(dot, x, y);
    if (reduce){ place(ring, x, y); } else if (!raf){ raf = requestAnimationFrame(tick); }
  }, {passive:true});

  var HOT = 'a,button,[role="button"],label,summary,.flip,.faq-q,[onclick]';
  document.addEventListener('mouseover', function(e){ root.classList.toggle('cur-hover', !!e.target.closest(HOT)); });
  document.addEventListener('mouseleave', function(){ root.classList.remove('cur-on'); });
  addEventListener('mousedown', function(){ root.classList.add('cur-down'); });
  addEventListener('mouseup', function(){ root.classList.remove('cur-down'); });
})();

/* ---- футер: параллакс плавающих карточек ---- */
(function(){
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var foot = document.querySelector('.foot'); if (!foot) return;
  var cards = [].slice.call(foot.querySelectorAll('.fc'));
  var ins = cards.map(function(c){ return c.querySelector('.fc-in'); });
  var sp = cards.map(function(c){ return parseFloat(c.dataset.s) || 0; });
  var ticking = false, on = false;
  function upd(){
    ticking = false;
    var r = foot.getBoundingClientRect();
    var d = r.top + r.height / 2 - innerHeight / 2;   // 0, когда футер по центру экрана
    for (var i = 0; i < ins.length; i++) ins[i].style.setProperty('--py', (d * sp[i] * 0.35).toFixed(1) + 'px');
  }
  function req(){ if (on && !ticking){ ticking = true; requestAnimationFrame(upd); } }
  new IntersectionObserver(function(e){ on = e[0].isIntersecting; req(); }).observe(foot);
  addEventListener('scroll', req, {passive:true});
  addEventListener('resize', req);
})();
