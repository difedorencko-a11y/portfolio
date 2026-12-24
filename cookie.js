/* Уведомление о cookie. Показывается, пока посетитель не нажмёт «Понятно».
   Отметка хранится в localStorage браузера и никуда не отправляется.
   Это только уведомление: если появится Метрика или другая аналитика,
   нужны кнопка отказа и запуск счётчика после согласия. */
(function(){
  var KEY = 'cookie-notice';
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}

  var box = document.createElement('section');
  box.className = 'ck';
  box.setAttribute('aria-label', 'Уведомление о cookie');
  box.innerHTML =
    '<p>Сайт не\u00a0собирает статистику и\u00a0не\u00a0ставит рекламные cookie. ' +
    '<a href="cookie.html">Подробнее о\u00a0cookie</a></p><button type="button">Понятно</button>';
  box.querySelector('button').addEventListener('click', function(){
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
    box.remove();
  });
  document.body.appendChild(box);
})();
