/* Columns: German, Spanish (Spain), French, Italian, Japanese, Korean, Polish, Russian, Turkish, Simplified Chinese. */
(function () {
  const languages = ['de', 'es', 'fr', 'it', 'ja', 'ko', 'pl', 'ru', 'tr', 'zh'];
  window.registerEnigmaticaCopy = function (rows) {
    for (const line of rows.trim().split('\n')) {
      const [key, ...translations] = line.split('|');
      if (translations.length !== languages.length || translations.some(value => !value.trim())) {
        throw new Error('Incomplete localization: ' + key);
      }
      languages.forEach((language, index) => {
        (window.I18N[language] ||= {})[key] = translations[index];
      });
    }
  };
  registerEnigmaticaCopy(`
langGroup|Sprache|Idioma|Langue|Lingua|言語|언어|Język|Язык|Dil|语言
nav.games|Spiele|Juegos|Jeux|Giochi|ゲーム|게임|Gry|Игры|Oyunlar|游戏
nav.community|Community|Comunidad|Communauté|Comunità|コミュニティ|커뮤니티|Społeczność|Сообщество|Topluluk|社区
nav.devlogs|Entwicklerblog|Blog de desarrollo|Devblog|Diario di sviluppo|開発ログ|개발 일지|Blog deweloperski|Девлоги|Geliştirme günlüğü|开发日志
nav.about|Über uns|Quiénes somos|À propos|Chi siamo|スタジオについて|스튜디오 소개|O studiu|О студии|Stüdyo hakkında|关于工作室
footer.support|Support|Soporte|Assistance|Assistenza|サポート|지원|Wsparcie|Поддержка|Destek|支持
footer.press|Pressekit — Case 27: Noema|Kit de prensa — Case 27: Noema|Dossier de presse — Case 27: Noema|Kit stampa — Case 27: Noema|プレスキット — Case 27: Noema|프레스 키트 — Case 27: Noema|Materiały prasowe — Case 27: Noema|Пресс-кит — Case 27: Noema|Basın kiti — Case 27: Noema|媒体资料包 — Case 27: Noema
footer.global|International ↗|Internacional ↗|International ↗|Internazionale ↗|国際版 ↗|국제판 ↗|Wersja międzynarodowa ↗|Международная версия ↗|Uluslararası ↗|国际版 ↗
privacy.title|Datenschutz|Privacidad|Confidentialité|Privacy|プライバシー|개인정보 보호|Prywatność|Конфиденциальность|Gizlilik|隐私
devlogs.all|Alle Blogbeiträge ansehen ↗|Ver todas las entradas del blog ↗|Voir tous les articles du devblog ↗|Vedi tutte le voci del diario ↗|開発ログ一覧 ↗|개발 일지 모두 보기 ↗|Zobacz wszystkie wpisy na blogu ↗|Все девлоги ↗|Tüm günlük yazılarını gör ↗|全部开发日志 ↗
trailer.label|Offizieller Trailer|Tráiler oficial|Bande-annonce officielle|Trailer ufficiale|公式トレーラー|공식 트레일러|Oficjalny zwiastun|Официальный трейлер|Resmî fragman|官方预告片
  `);
  for (const lang of Object.keys(window.I18N)) {
    const dict = window.I18N[lang];
    const pt = lang === 'pt';
    if (lang === 'en' || pt) {
      dict['nav.games'] = pt ? 'Jogos' : 'Games';
      dict['nav.community'] = pt ? 'Comunidade' : 'Community';
      dict['nav.devlogs'] = 'Devlogs';
      dict['footer.support'] = pt ? 'Suporte' : 'Support';
      dict['privacy.title'] = pt ? 'Privacidade' : 'Privacy';
    }
    dict['devlogs.all'] ||= pt ? 'Ver todos os devlogs ↗' : 'View all devlogs ↗';
    dict['devlogs.featured'] = dict['nav.devlogs'];
    dict['footer.press'] ||= pt ? 'Kit de imprensa — Case 27: Noema' : 'Press kit — Case 27: Noema';
    dict['footer.global'] ||= 'Global ↗';
  }
})();
