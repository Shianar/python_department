// Classic bootstrap also provides a useful explanation for a direct file:// opening.
if (location.protocol === 'file:') {
  document.getElementById('app').innerHTML = '<main class="local-start"><span class="eyebrow">ОТДЕЛ СУРОВЫХ ОБЪЯСНЕНИЙ · PYTHON</span><h1>Сначала откройте отдел.</h1><p>Откройте опубликованную веб-ссылку на приложение. Если у вас полная локальная версия проекта, дважды нажмите <strong>Запустить.command</strong> в папке проекта.</p><p>Для полной локальной версии можно также открыть Terminal в папке проекта и выполнить:</p><pre>python3 scripts/serve.py --open</pre><p>Прямое открытие index.html не загружает модули надёжно. Используйте адрес сайта или локальный HTTP-сервер. Инструкция находится в README.</p><a href="./README.md">Открыть инструкцию README</a></main>';
} else {
  const script = document.createElement('script');
  script.type = 'module';
  script.src = './src/app.js';
  document.head.appendChild(script);
}
