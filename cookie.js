/* Баннер о cookie и Яндекс Метрика.
   Метрика загружается только после согласия, Вебвизор — только если разрешён и он.
   Выбор хранится в localStorage: all | analytics | none.
   Любой элемент с атрибутом data-cookie-settings открывает настройки. */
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

  function showButtons(){
    box.innerHTML =
      '<p>Использую cookie, чтобы понимать, как работает сайт. Выберите, что разрешаете,\u00a0— ' +
      'подробнее в\u00a0<a href="/privacy.html">политике конфиденциальности</a>.</p>' +
      '<div class="ck-btns"><button type="button" class="is-main" data-v="all">Принять все</button>' +
      '<button type="button" data-v="setup">Настроить</button>' +
      '<button type="button" data-v="none">Отказаться</button></div>';
  }

  function showSettings(){
    box.innerHTML =
      '<label class="ck-opt"><input type="checkbox" role="switch" data-o="analytics"><span><b>Аналитика</b>' +
      'Яндекс\u00a0Метрика считает посещения и\u00a0показывает, какие страницы полезны.</span></label>' +
      '<label class="ck-opt"><input type="checkbox" role="switch" data-o="webvisor"><span><b>Вебвизор</b>' +
      'Записывает клики и\u00a0прокрутку. Работает только вместе с\u00a0аналитикой.</span></label>' +
      '<div class="ck-btns"><button type="button" class="is-main" data-v="save">Сохранить выбор</button></div>';
    var a = box.querySelector('[data-o=analytics]'), w = box.querySelector('[data-o=webvisor]');
    a.checked = choice === 'all' || choice === 'analytics';
    w.checked = choice === 'all';
    a.addEventListener('change', function(){ if (!a.checked) w.checked = false; });
    w.addEventListener('change', function(){ if (w.checked) a.checked = true; });
    a.focus({ preventScroll: true });
  }

  function open(){
    if (box) return;
    box = document.createElement('section');
    box.className = 'ck';
    box.setAttribute('aria-label', 'Настройки cookie');
    box.addEventListener('click', function(e){
      var b = e.target.closest('button');
      if (!b) return;
      var v = b.getAttribute('data-v');
      if (v === 'setup') { showSettings(); return; }
      if (v === 'save') {
        v = box.querySelector('[data-o=webvisor]').checked ? 'all'
          : box.querySelector('[data-o=analytics]').checked ? 'analytics' : 'none';
      }
      choose(v);
    });
    showButtons();
    document.body.appendChild(box);
  }

  document.addEventListener('click', function(e){
    if (!e.target.closest('[data-cookie-settings]')) return;
    e.preventDefault();
    open();
    showSettings();
  });

  if (!choice) open();
  else if (choice !== 'none') loadMetrika();
})();
