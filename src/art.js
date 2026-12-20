export const icon = (name, size = 20) => {
  const paths = {
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    play: '<path d="m9 5 11 7-11 7z"/>',
    step: '<path d="m5 5 10 7-10 7zM19 5v14"/>',
    reset: '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
    book: '<path d="M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2Zm0 0v15"/>',
    settings: '<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="m9 3-1 3-3 1-2 3 2 2-1 4 3 2 3-1 2 3 3-1 1-3 3-1 2-3-2-2 1-4-3-2-3 1Z"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    flag: '<path d="M5 21V3c5-3 9 3 14 0v11c-5 3-9-3-14 0"/>',
    code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18"/>',
    bulb: '<path d="M9 18h6m-6 3h6M8 14a7 7 0 1 1 8 0l-1 2H9Z"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    shield: '<path d="m12 2 8 4v6c0 5-8 9-8 9s-8-4-8-9V6Z"/><path d="m8 11 3 3 5-5"/>',
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] ?? paths.arrow}</svg>`;
};

const ifArt = `<path d="M31 215v-49q8-29 63-32h67q54 3 65 32v49" fill="#314657"/><path d="m95 132 34 74 30-74-28-9Z" fill="#eee7d8"/><path d="m123 147 12 0 6 52-12 15-12-15Z" fill="#a04e45"/><path d="m91 132-19 34 23 1-5 15 30 33m43-83 19 34-23 1 5 15-25 33" fill="none"/>
<path d="M111 116v23q17 14 35-1v-24" fill="#d8b692"/><path d="M90 57q-14-6-13 10t15 13m73-23q14-6 13 10t-15 13" fill="#d8b692"/><path d="M87 35q38-23 78 0v54q-4 39-38 42-32-6-38-42Z" fill="#dfc3a2"/><path d="m86 51-3-26 14-19 30-4 30 8 12 21-3 22-12-27-21 6-29-5-9 23" fill="#283744"/>
<path class="brow" d="m97 57 21 6m18 0 20-8" stroke-width="7"/><path d="M100 71h13m27 0h13" stroke-width="2"/><circle class="pupil" cx="109" cy="72" r="3" fill="#172c3a"/><circle class="pupil" cx="144" cy="72" r="3" fill="#172c3a"/><path d="m127 70-6 19 11 2" fill="none"/><path class="mouth" d="M111 107h32" stroke-width="3"/><path d="m99 92 5 7m47-7-5 7M115 119h23" stroke="#b59376"/>
<g transform="rotate(-9 197 177)"><rect x="164" y="138" width="56" height="77" rx="3" fill="#ba9b6c"/><rect x="170" y="145" width="44" height="63" fill="#f4eddf"/><path d="M181 140v-5h22v5" fill="#59636a"/><path d="M177 159h28m-28 9h28m-28 9h19" stroke="#a99d88"/><path d="m179 192 7 5 12-13" stroke="#9a5247" stroke-width="3" fill="none"/></g><path d="M145 205q4-24 17-22l20 3q10 10-5 15l-13-1-5 15" fill="#dfc3a2"/>`;
const elifArt = `<path d="M43 215v-44q11-29 51-34h46q47 7 56 34v44" fill="#66756d"/><path d="m94 137 24 62 26-62-24-6Z" fill="#eee7d8"/><path d="m114 151 10 0 3 44-9 16-8-16Z" fill="#354b52"/><path d="m91 139-17 23 18 7-4 12 24 34m35-76 15 23-17 7 3 12-22 34" fill="none"/>
<path d="M105 116v24q15 12 28-1v-24" fill="#d8b692"/><path d="M92 52q-12-3-11 12t13 12m51-24q12-3 11 12t-13 12" fill="#dfc3a2"/><path d="M90 28q27-16 57 1l-4 65q-3 29-25 37-23-8-26-37Z" fill="#e0c7a7"/><path d="m90 51-4-24L99 9l32-3 22 19-6 25-6-22-17-5-25 7-6 21" fill="#4b483f"/>
<path class="brow" d="m95 51 16 3m16 0 16-5" stroke-width="4"/><g fill="#f1eadc" fill-opacity=".25" stroke-width="3"><rect x="90" y="59" width="26" height="19" rx="4"/><rect x="124" y="59" width="26" height="19" rx="4"/><path d="M116 65h8m-40-1h6m60 0h5"/></g><circle class="pupil" cx="106" cy="69" r="2.5" fill="#172c3a"/><circle class="pupil" cx="133" cy="69" r="2.5" fill="#172c3a"/><path d="m119 72-5 20h12" fill="none"/><path class="mouth" d="m106 108 25-3" stroke-width="2.5"/><path d="m99 88 3 8m34-8-3 8" stroke="#b59376"/>
<g><path d="M175 101h61v114h-72V108Z" fill="#d6ccaf"/><path d="m171 111 65 1m-67 9 66 1m-67 9 66 1m-68 9 68 1m-70 9 71 1m-72 9 72 1m-72 9 72 1m-72 9 72 1m-72 9 72 1m-72 9 72 1" stroke="#928d7b"/><path d="M175 100h54l8 8h-62Z" fill="#f3ecdf"/></g><path d="M131 215q-2-24 9-27l29-2q13 5 1 13l-16 3 2 13" fill="#e0c7a7"/>`;
const elseArt = `<path d="M30 215v-46q11-40 71-41h63q53 5 68 41v46" fill="#354653"/><path d="m102 128 27 55 28-55-26-7Z" fill="#eee7d8"/><path d="m124 143 13 0 6 40-12 20-13-20Z" fill="#856e57"/><path d="m97 130-24 22 17 15-5 12 31 35m46-84 21 22-17 15 6 12-27 35" fill="none"/>
<path d="M103 106v29q26 18 52-2v-27" fill="#d8b692"/><path d="M84 55q-14-3-12 13t15 12m83-25q14-3 12 13t-15 12" fill="#dfc3a2"/><path d="M83 51q-1-41 44-43 46 1 45 43l-3 42q-3 36-41 39-38-4-43-39Z" fill="#dfc3a2"/><path d="m84 61-7-18 8-19 8-4-4 27m82 14 6-18-8-19-8-4 4 27" fill="#6c665a"/><path d="M112 24h31m-35 7h40" stroke="#bd9a7e"/>
<path class="brow" d="m94 57 23 4m21 0 24-4" stroke-width="6"/><path d="M98 71h16m29 0h15"/><circle class="pupil" cx="108" cy="72" r="2.5" fill="#172c3a"/><circle class="pupil" cx="147" cy="72" r="2.5" fill="#172c3a"/><path d="m128 72-8 17 16 0" fill="#d0ac8b"/><path d="m127 94-15-2-11 10 24 2 4-3 4 3 24-2-12-10Z" fill="#625447"/><path class="mouth" d="M114 112h29" stroke-width="3"/>
<path d="M13 195h234v20H13Z" fill="#a98d68"/><path d="M16 207h229" stroke="#79674f"/><path d="M68 194q-12-17 2-21l27 9 8 12m53 0 10-12 27-9q14 4 2 21" fill="#dfc3a2"/><path d="M172 167h29v26h-29Zm29 4h8v15h-8" fill="#eee7d8"/><path d="M100 181h59v14h-59Z" fill="#354653"/><text x="129" y="191" text-anchor="middle" fill="#eee7d8" stroke="none" font-size="6" font-family="monospace">НАЧАЛЬНИК</text>`;

export const characters = [
  { id: 'if', name: 'Инспектор IF', position: 'Первичная проверка', quote: 'Условие истинно. Проходите. Следующий.', art: ifArt },
  { id: 'elif', name: 'Заместитель ELIF', position: 'Альтернативные решения', quote: 'Первый вариант не подошёл. Проверим следующий.', art: elifArt },
  { id: 'else', name: 'Начальник ELSE', position: 'Всё, что осталось', quote: 'Если остальные отказались, это теперь моя проблема.', art: elseArt },
];
export const portrait = character => `<svg class="portrait" viewBox="0 0 260 215" role="img" aria-label="${character.name}: суровый сотрудник отдела" xmlns="http://www.w3.org/2000/svg"><g stroke="#283744" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${character.art}</g></svg>`;
