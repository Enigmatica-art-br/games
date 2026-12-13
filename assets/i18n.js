/* Shared language selection for the Enigmática sites. */
(function () {
  var options = [
    ['en', 'en', 'gb', 'English'], ['pt', 'pt-BR', 'br', 'Português (Brasil)'],
    ['de', 'de', 'de', 'Deutsch'],
    ['es', 'es-ES', 'es', 'Español'], ['fr', 'fr', 'fr', 'Français'],
    ['it', 'it', 'it', 'Italiano'], ['ja', 'ja', 'jp', '日本語'],
    ['ko', 'ko', 'kr', '한국어'], ['pl', 'pl', 'pl', 'Polski'],
    ['ru', 'ru', 'ru', 'Русский'],
    ['tr', 'tr', 'tr', 'Türkçe'], ['zh', 'zh-Hans', 'cn', '简体中文']
  ];
  var LANGS = new Map(options.map(function (option) { return option.slice(0, 2); }));
  var KEY = 'enigmatica-lang';
  var listeners = [];

  function readCookie() {
    var m = document.cookie.match(/(?:^|;\s*)enigmatica-lang=([^;]+)/);
    return m && LANGS.has(m[1]) ? m[1] : null;
  }

  function save(lang) {
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    var domain = /(^|\.)enigmatica\.art\.br$/.test(location.hostname) ? '; domain=.enigmatica.art.br' : '';
    document.cookie = KEY + '=' + lang + '; path=/; max-age=31536000; SameSite=Lax' + domain;
  }

  function initial() {
    var q = new URLSearchParams(location.search).get('lang');
    if (LANGS.has(q)) { save(q); return q; }
    var c = readCookie();
    if (c) return c;
    try {
      var s = localStorage.getItem(KEY);
      if (LANGS.has(s)) return s;
    } catch (e) {}
    return 'en'; // padrão: inglês
  }

  function t(key, lang) {
    var dictionaries = window.I18N || {};
    var dict = dictionaries[lang || current] || {};
    return Object.hasOwn(dict, key) ? dict[key] : dictionaries.en?.[key] ?? null;
  }

  var assets = new URL('.', document.currentScript.src);
  var current = initial();

  function flagIcon(country) {
    var image = document.createElement('img');
    image.className = 'language-flag';
    image.src = new URL('locale-flags/' + country + '.svg', assets);
    image.alt = '';
    return image;
  }


  var displayNames = new Map();

  function languageName(code, displayLang, generic) {
    var locale = LANGS.get(displayLang);
    var option = options.find(function (item) { return item[0] === code; });
    if (!option) return '';
    if (!window.Intl?.DisplayNames) return option[3];
    if (!displayNames.has(locale)) displayNames.set(locale, new Intl.DisplayNames(locale, {type: 'language'}));
    var name = code === 'zh' && displayLang === 'ru'
      ? 'Упрощённый китайский'
      : displayNames.get(locale).of(generic || code === 'es' ? code : option[1]);
    return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
  }

  function mountSelector() {
    document.querySelectorAll('.locale-control:not([data-language-ready])').forEach(function (group) {
      group.dataset.languageReady = '';
      var menu = document.createElement('details');
      menu.className = 'language-menu';
      var summary = document.createElement('summary');
      var label = document.createElement('span');
      label.className = 'language-current';
      summary.append(label);
      var choices = document.createElement('div');
      choices.className = 'language-choices';
      options.forEach(function ([code, , flag]) {
        var button = document.createElement('button');
        button.type = 'button';
        button.dataset.lang = code;
        var name = document.createElement('span');
        name.className = 'language-name';
        button.append(flagIcon(flag), name);
        choices.append(button);
      });
      menu.append(summary, choices);
      group.replaceChildren(menu);
      document.addEventListener('click', function (event) {
        if (!menu.contains(event.target)) menu.open = false;
      });
      menu.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && menu.open) {
          event.preventDefault();
          event.stopPropagation();
          menu.open = false;
          summary.focus();
        }
      });
    });
  }


  function updateSelector(lang) {
    var option = options.find(function (item) { return item[0] === lang; });
    document.querySelectorAll('.language-current').forEach(function (label) {
      var currentName = languageName(lang, lang);
      if (label.dataset.currentLang !== lang) {
        var name = document.createElement('span');
        name.className = 'language-current-name';
        var nameText = document.createElement('span');
        nameText.textContent = currentName;
        name.append(nameText);
        var short = document.createElement('span');
        short.className = 'language-current-code';
        short.textContent = lang.toUpperCase();
        label.replaceChildren(flagIcon(option[2]), short, name);
        label.dataset.currentLang = lang;
      }
      label.parentElement.setAttribute('aria-label', (t('langGroup') || 'Language') + ' · ' + currentName);
    });
    document.querySelectorAll('.language-choices [data-lang]').forEach(function (button) {
      button.querySelector('.language-name').textContent = languageName(button.dataset.lang, lang);
    });
    document.querySelectorAll('[data-language-label]').forEach(function (link) {
      link.textContent = languageName(link.dataset.languageLabel, lang, true) + ' ↗';
    });
  }

  function shareURL(url, lang) {
    const page = document.body.dataset.sharePage;
    if (!page) return url;
    const id = url.searchParams.get('post');
    const article = page === 'devlogs' && (window.EnigmaticaSharePosts || []).includes(id);
    const name = article ? 'post-' + id : page;
    url.pathname = new URL('share-' + name + '-' + lang + '.html', location.href).pathname;
    url.searchParams.set('lang', lang);
    return url;
  }

  function apply(lang, notify) {
    current = lang;
    var url = new URL(location.href); if (url.searchParams.has("lang")) { url.searchParams.set("lang", lang); history.replaceState(history.state, "", url); }
    var root = document.documentElement;
    root.lang = LANGS.get(lang);
    mountSelector();
    updateSelector(lang);

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n'));
      if (v !== null) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n-html'));
      if (v !== null) el.innerHTML = v;
    });
    document.querySelectorAll('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var p = pair.split(':');
        if (p.length < 2) return;
        var v = t(p[1].trim());
        if (v !== null) el.setAttribute(p[0].trim(), v);
      });
    });

    var pageTitle = document.body.dataset.titleKey;
    var title = pageTitle ? t(pageTitle) + ' — Enigmática' : t('meta.title');
    if (title) document.title = title;
    var desc = t(document.body.dataset.descriptionKey || 'meta.description');
    var meta = document.querySelector('meta[name="description"]');
    if (desc && meta) meta.setAttribute('content', desc);

    document.querySelectorAll('[data-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
    });

    if (document.body.dataset.sharePage && document.readyState !== 'loading') {
      const link = shareURL(new URL(location.href), lang);
      if (location.href !== link.href) history.replaceState(history.state, '', link);
      const socialTitle = document.querySelector('meta[property="og:title"]');
      const socialDescription = document.querySelector('meta[property="og:description"]');
      if (socialTitle && title) socialTitle.content = title;
      if (socialDescription && desc) socialDescription.content = desc;
    }
    if (notify) listeners.forEach(function (fn) { fn(lang); });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lang]');
    if (!b) return;
    var lang = b.getAttribute('data-lang');
    if (!LANGS.has(lang)) return;
    var menu = b.closest('details');
    if (menu) { menu.open = false; menu.querySelector('summary').focus(); }
    if (lang === current) return;
    save(lang);
    apply(lang, true);
  });

  function syncGlobalLanguage() { var value = readCookie(); if (value && value !== current) apply(value, true); }
  window.addEventListener('focus', syncGlobalLanguage);
  window.addEventListener('pageshow', syncGlobalLanguage);
  window.addEventListener('storage', function (event) { if (event.key === KEY) syncGlobalLanguage(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) syncGlobalLanguage(); });
  if (window.cookieStore) window.cookieStore.addEventListener('change', syncGlobalLanguage);
  window.setInterval(function () { if (!document.hidden) syncGlobalLanguage(); }, 1000);
  window.EnigmaticaI18n = {
    get lang() { return current; },
    get locale() { return LANGS.get(current); },
    t: t,
    shareURL: shareURL,
    apply: function () { apply(current); },
    onChange: function (fn) { listeners.push(fn); }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { apply(current); });
  } else {
    apply(current);
  }
})();
