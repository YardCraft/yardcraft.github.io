# YardCraft

Статический сайт игрового мира YardCraft. Для работы нужен Node.js 22 или новее. Пакеты npm не требуются.

```powershell
node _tools/build.mjs --check --publication-index
node _tools/build.mjs --publication-index
node _tools/serve.mjs
```

Локальный адрес · http://127.0.0.1:4173/

Публичный сайт · https://yardcraft.github.io/

Источники данных хранятся в `_content/`, шаблоны и компоненты — в `_templates/`, стили и скрипты браузера — в `assets/`. Генератор записывает готовый сайт в `build/site/`. Корневой снимок GitHub Pages включает `index.html`, `Instruction.html`, `journal/`, `builds/` и `support/`. Ключ `--publication-index` нужен при обновлении корневого снимка, поскольку он включает `journal/announcements.json`.

Локальный просмотр статьи с параметром `?font=b` показывает основной текст системным шрифтом.
