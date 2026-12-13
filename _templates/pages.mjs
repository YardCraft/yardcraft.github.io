import { escape, layout } from './layout.mjs';
import { action, body, date, figure, items, posts } from './components.mjs';

export function homePage(ctx) {
  const { home, site } = ctx;
  const event = home.mode === 'event' ? home.event : null;
  const image = event ? event.image : home.image;
  const journal = ctx.route('journal');
  const actions = event?.journalSlug
    ? action('Читать запись', ctx.postUrl(event.journalSlug), 'primary')
    : action('Смотреть сборки', ctx.route('builds'), 'primary') + action('Открыть журнал', journal);
  const brand = '<div class="hero-brand" aria-hidden="true"><img src="' + ctx.url('YardCraft.png') +
    '" alt="" width="1254" height="1254" fetchpriority="high"></div>';
  const visual = figure(ctx, image, 'hero-cover', false) || (event ? '<div class="event-surface" aria-hidden="true"></div>' : brand);
  const installLink = ['Инструкция по установке', ctx.route('builds') + '#install'];
  const eventsLink = ['События в журнале', ctx.categoryUrl('events')];
  const legacy = new Map([
    ...[...ctx.legacyInstallAnchors, ...ctx.retiredStepIds].map(hash => [hash, installLink]),
    ...['events', 'tab-events', 'panel-events'].map(hash => [hash, eventsLink]),
    ...ctx.install.steps.map((step, index) => [
      step.id, ['К шагу ' + (index + 1) + ' инструкции', ctx.route('builds') + '#' + step.id]
    ])
  ]);
  return layout(ctx, {
    section: 'home',
    path: ctx.route('home'),
    title: event?.title,
    description: event?.description,
    script: 'legacy-links.js',
    content: `
  <div class="legacy">
    ${Array.from(legacy, ([hash, [label, url]]) => `<p id="${hash}"><a href="${url}" data-legacy>${label}</a></p>`).join('')}
  </div>
  <section class="hero${event ? ' event-hero' : ''}">
    <div class="hero-copy">
      ${event ? '<p class="kicker">' + escape(site.projectName) + '</p>' : ''}
      <h1>${escape(event?.title ?? site.projectName)}</h1>
      <p class="lead">${escape(event?.description ?? site.description)}</p>
      ${event?.details ? '<p>' + escape(event.details) + '</p>' : ''}
      <div class="actions">${actions}</div>
    </div>
    ${visual}
  </section>
  <section class="site-section recent" aria-labelledby="recent">
    <div class="section-heading"><h2 id="recent">Последние публикации</h2><a href="${journal}">Весь журнал</a></div>
    ${posts(ctx, ctx.posts.slice(0, 3), 'h3')}
  </section>`
  });
}

export function journalPage(ctx, category) {
  const filters = [['all', 'Все'], ...Object.entries(ctx.site.categories)].map(([id, label]) =>
    `<a href="${ctx.categoryUrl(id)}"${category === id ? ' aria-current="page"' : ''}>${escape(label)}</a>`).join('');
  const entries = category === 'all' ? ctx.posts : ctx.posts.filter(post => post.category === category);
  return layout(ctx, {
    section: 'journal',
    path: ctx.categoryUrl(category),
    title: category === 'all' ? 'Журнал' : ctx.site.categories[category] + ' · Журнал',
    description: {
      all: 'События игрового мира и обновления проекта YardCraft.',
      events: 'Публикации о событиях игрового мира YardCraft.',
      updates: 'Новости и обновления проекта YardCraft.'
    }[category],
    content: `
  <header class="page-intro">
    <h1>Журнал</h1>
    <p class="lead">События игрового мира и обновления проекта.</p>
  </header>
  <nav class="filters" aria-label="Категории журнала">${filters}</nav>
  <section class="journal-feed" aria-label="Публикации">${posts(ctx, entries)}</section>`
  });
}

export function articlePage(ctx, post) {
  return layout(ctx, {
    section: 'journal',
    path: ctx.postUrl(post.slug),
    type: 'article',
    title: post.title,
    description: post.summary,
    content: `
  <article class="article narrow" data-article>
    <header class="page-intro">
      <a class="back" href="${ctx.route('journal')}">Журнал</a>
      <p class="meta"><a href="${ctx.categoryUrl(post.category)}">${escape(ctx.site.categories[post.category])}</a>${date(post.date)}</p>
      <h1>${escape(post.title)}</h1>
    </header>
    ${figure(ctx, post.cover, 'article-cover', false)}
    <div class="article-body">${body(ctx, post.body)}</div>
    <footer class="article-footer">${action('Вернуться в журнал', ctx.route('journal'))}</footer>
  </article>`
  });
}

const mib = new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function buildCard(ctx, build, version, archived) {
  const values = [['Версия', version.version], ['Minecraft', version.minecraftVersion]];
  if (version.downloadSizeBytes !== undefined) {
    values.push(['Размер', mib.format(version.downloadSizeBytes / 1024 ** 2) + '\u00a0МиБ']);
  }
  const facts = values
    .map(([label, value]) => `<div><dt>${label}</dt><dd>${escape(value)}</dd></div>`).join('');
  const sections = [['Системные требования', version.requirements], ['Список изменений', version.changes]]
    .filter(([, values]) => values?.length)
    .map(([title, values]) => '<h4>' + title + '</h4>' + items(values)).join('');
  return `<article class="build-card${archived ? ' archived' : ''}">
    ${figure(ctx, version.image, 'build-cover')}
    <h3>${escape(build.name)}</h3>
    <p>${escape(build.description)}</p>
    <dl class="facts">${facts}</dl>
    <div class="actions">
      ${action('Скачать ZIP', version.downloadUrl, archived ? '' : 'primary',
        'Скачать ZIP — ' + build.name + ' ' + version.version)}
      <a class="plain-action" href="#install">Установка</a>
    </div>
    ${sections}
  </article>`;
}

export function buildsPage(ctx) {
  const archive = ctx.builds.flatMap(build => build.archive.map(version => buildCard(ctx, build, version, true)));
  const steps = ctx.install.steps.map(step => `
    <li id="${step.id}">
      <h3>${escape(step.title)}</h3>
      ${body(ctx, step.body, 'h4')}
    </li>`).join('');
  return layout(ctx, {
    section: 'builds',
    path: ctx.route('builds'),
    title: 'Клиентские сборки',
    description: 'Актуальные и предыдущие клиентские сборки YardCraft и YardCraft Potato. Инструкция по установке через PineconeMC.',
    content: `
  <header class="page-intro">
    <h1>Клиентские сборки</h1>
    <p class="lead">Выберите сборку для своего компьютера и импортируйте ZIP в PineconeMC.</p>
  </header>
  <section id="latest" aria-labelledby="latest-title">
    <h2 id="latest-title">Актуальные версии</h2>
    <div class="build-grid">${ctx.builds.map(build => buildCard(ctx, build, build, false)).join('')}</div>
  </section>
  ${archive.length ? `<details class="site-section build-archive">
    <summary><h2>Предыдущие версии</h2></summary>
    <div class="build-grid">${archive.join('')}</div>
  </details>` : ''}
  <section class="site-section install narrow" id="install">
    ${[...ctx.legacyInstallAnchors.slice(1), ...ctx.retiredStepIds].map(hash => `<span id="${hash}" aria-hidden="true"></span>`).join('')}
    <h2>${escape(ctx.install.title)}</h2>
    <ol class="steps">${steps}</ol>
  </section>`
  });
}

export function legacyInstructionPage(ctx) {
  const builds = ctx.route('builds');
  return layout(ctx, {
    section: 'builds',
    path: ctx.route('legacy'),
    canonicalPath: builds,
    title: ctx.install.title,
    description: 'Актуальная инструкция по установке клиентской сборки YardCraft.',
    script: 'legacy-links.js',
    content: `
  <header class="page-intro">
    <h1>${escape(ctx.install.title)}</h1>
    <p class="lead">Актуальная инструкция находится на странице сборок.</p>
  </header>
  <a class="button primary" href="${builds}#install" data-legacy-instruction
    data-step-ids="${ctx.install.steps.map(step => step.id).join(' ')}">Открыть инструкцию по установке</a>`
  });
}

export function supportPage(ctx) {
  const { title, paragraphs, bankDetails } = ctx.support;
  const fields = {
    recipient: 'ФИО получателя',
    account: 'Номер счёта получателя',
    bank: 'Банк получателя',
    bic: 'БИК банка получателя',
    correspondentAccount: 'Корреспондентский счёт',
    inn: 'ИНН банка получателя',
    kpp: 'КПП банка получателя'
  };
  const details = Object.entries(fields).map(([key, label]) =>
    `<div><dt>${label}</dt><dd${key === 'account' ? ' data-account' : ''}>${escape(bankDetails[key])}</dd></div>`).join('');
  return layout(ctx, {
    section: 'support',
    path: ctx.route('support'),
    title,
    description: 'Добровольная поддержка игрового сервера и развития YardCraft.',
    script: 'support-copy.js',
    content: `
  <div class="support narrow">
    <header class="page-intro">
      <h1>${escape(title)}</h1>
      ${paragraphs.map(text => `<p class="lead">${escape(text)}</p>`).join('')}
    </header>
    <section class="support-panel" aria-labelledby="bank-details-title">
      <h2 id="bank-details-title">Банковские реквизиты</h2>
      <p>Перевод можно совершить через банковское приложение по реквизитам счёта.</p>
      <dl class="bank-details">${details}</dl>
      <div class="support-actions" hidden>
        <div class="actions">
          <button class="button" type="button" data-copy="account">Скопировать номер счёта</button>
          <button class="button" type="button" data-copy="all">Скопировать все реквизиты</button>
        </div>
        <p class="copy-status" role="status"></p>
      </div>
    </section>
    <p>Поддержка добровольна и не предусматривает обязательных платежей или игровых преимуществ.</p>
    <p>Спасибо, что вы часть YardCraft!</p>
  </div>`
  });
}
