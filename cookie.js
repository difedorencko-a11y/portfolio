/* Баннер о cookie и Яндекс Метрика.
   Метрика загружается только после согласия, Вебвизор — только при «Разрешить всё».
   Выбор хранится в localStorage: all | analytics | none.
   Любой элемент с атрибутом data-cookie-settings снова открывает баннер. */
(function(){
  var METRIKA_ID = 115518597; // номер счётчика Яндекс Метрики
  var KEY = 'cookie-consent';
  var choice = null, loaded = false, box = null;

  try { choice = localStorage.getItem(KEY); localStorage.removeItem('cookie-notice'); } catch (e) {}
  if (['all', 'analytics', 'none'].indexOf(choice) < 0) choice = null;

  function loadMetrika(){
    if (!METRIKA_ID || loaded) return;
    loaded = true;
    var all = choice === 'all';
    window.ym = window.ym || function(){ (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + METRIKA_ID;
    document.head.appendChild(s);
    window.ym(METRIKA_ID, 'init', { webvisor: all, clickmap: all, trackLinks: all, accurateTrackBounce: true });
  }

  function clearMetrika(){
    var host = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function(c){
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ym') !== 0 && name !== 'mdd') return;
      ['', ';domain=' + host, ';domain=.' + host].forEach(function(d){
        document.cookie = name + '=;path=/;max-age=0' + d;
      });
    });
    try {
      Object.keys(localStorage).forEach(function(k){ if (k.indexOf('_ym') === 0) localStorage.removeItem(k); });
    } catch (e) {}
  }

  function choose(value){
    var changed = value !== choice;
    choice = value;
    try { localStorage.setItem(KEY, value); } catch (e) {}
    box.remove();
    box = null;
    if (value === 'none') clearMetrika();
    // уже запущенный счётчик нельзя перенастроить, поэтому перезагружаем страницу
    if (loaded && changed) { location.reload(); return; }
    if (value !== 'none') loadMetrika();
  }

  function open(){
    if (box) return;
    box = document.createElement('section');
    box.className = 'ck';
    box.tabIndex = -1;
    box.setAttribute('aria-label', 'Настройки cookie');
    box.innerHTML =
      '<p>Можно включить Яндекс\u00a0Метрику? Она\u00a0помогает понять, какие страницы полезны. ' +
      'Вебвизор дополнительно записывает клики и\u00a0прокрутку. ' +
      '<a href="cookie.html">Подробнее о\u00a0cookie</a></p>' +
      '<div class="ck-btns"><button type="button" data-v="all">Разрешить всё</button>' +
      '<button type="button" data-v="analytics">Без Вебвизора</button>' +
      '<button type="button" data-v="none">Отказаться</button></div>';
    box.addEventListener('click', function(e){
      var b = e.target.closest('button');
      if (b) choose(b.getAttribute('data-v'));
    });
    document.body.appendChild(box);
  }

  document.addEventListener('click', function(e){
    if (!e.target.closest('[data-cookie-settings]')) return;
    e.preventDefault();
    open();
    box.focus();
  });

  if (!choice) open();
  else if (choice !== 'none') loadMetrika();
})();
