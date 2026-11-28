/* Simple drawn pictures for «قبل الكلمة»: one bold object per card, clear for a child under six. No emoji. */
((root) => {
    'use strict';
    const S = 'stroke="#2b3a4a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
    const wrap = (body, vb = '0 0 120 120') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
    const eyes = (x1, x2, y, r = 4.5) => `<circle cx="${x1}" cy="${y}" r="${r}" fill="#2b3a4a"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#2b3a4a"/><circle cx="${x1 + 1.5}" cy="${y - 1.5}" r="1.5" fill="#fff"/><circle cx="${x2 + 1.5}" cy="${y - 1.5}" r="1.5" fill="#fff"/>`;
    const smile = (x, y, w = 10) => `<path d="M${x - w} ${y}q${w} ${w * .8} ${w * 2} 0" fill="none" ${S}/>`;
    const OBJECTS = {
        ball: ['كرة', `<circle cx="60" cy="60" r="44" fill="#e4574a" ${S}/><path d="M18 52q42 18 84 0M60 16q-18 44 0 88" fill="none" stroke="#fff" stroke-width="7"/>`],
        car: ['سيارة', `<path d="M14 74V58l14-4 12-18h36l16 18 14 4v16z" fill="#3f8fd2" ${S}/><path d="M44 40h12v14H34zM62 40h12l10 14H62z" fill="#d9eefc" ${S}/><circle cx="36" cy="78" r="12" fill="#2b3a4a"/><circle cx="86" cy="78" r="12" fill="#2b3a4a"/><circle cx="36" cy="78" r="4" fill="#fff"/><circle cx="86" cy="78" r="4" fill="#fff"/>`],
        duck: ['بطة', `<path d="M24 70q0 26 34 26h22q24 0 24-24 0-10-12-8-14 4-26-4" fill="#f7c948" ${S}/><circle cx="46" cy="46" r="20" fill="#f7c948" ${S}/><path d="M24 46l-14 4 14 6z" fill="#f08c2e" ${S}/>${eyes(42, 42, 42, 4)}`],
        apple: ['تفاحة', `<path d="M60 36c-10-8-40-8-40 22 0 26 18 44 30 44 6 0 8-3 10-3s4 3 10 3c12 0 30-18 30-44 0-30-30-30-40-22z" fill="#e4574a" ${S}/><path d="M60 36v-14" ${S}/><path d="M62 26q14-12 24-4-10 12-24 4z" fill="#4caf6a" ${S}/>`],
        star: ['نجمة', `<path d="m60 12 14 30 32 4-24 22 6 32-28-16-28 16 6-32-24-22 32-4z" fill="#f7c948" ${S}/>${eyes(50, 70, 58, 3.5)}${smile(60, 70, 7)}`],
        cup: ['كوب', `<path d="M26 34h56l-6 60H32z" fill="#7cc4a4" ${S}/><path d="M82 46h8q10 0 10 12t-12 12h-8" fill="none" ${S}/><path d="M28 34h52" ${S}/>`],
        balloon: ['بالون', `<ellipse cx="60" cy="48" rx="32" ry="38" fill="#9b6fd0" ${S}/><path d="M56 86h8l-4 6z" fill="#9b6fd0" ${S}/><path d="M60 92q-8 10 0 20" fill="none" ${S}/><ellipse cx="48" cy="34" rx="7" ry="11" fill="#fff" opacity=".45"/>`],
        drum: ['طبل', `<path d="M20 44v40q40 18 80 0V44" fill="#e4574a" ${S}/><ellipse cx="60" cy="44" rx="40" ry="14" fill="#fbe7c6" ${S}/><path d="M20 84 40 56l20 30 20-30 20 28" fill="none" stroke="#f7c948" stroke-width="5"/><path d="M84 12 64 38M100 20 72 40" ${S}/><circle cx="84" cy="12" r="5" fill="#2b3a4a"/><circle cx="100" cy="20" r="5" fill="#2b3a4a"/>`],
        fish: ['سمكة', `<path d="M16 60q30-34 66-10l20-14v48L82 70Q46 94 16 60z" fill="#f08c2e" ${S}/>${eyes(36, 36, 56, 4)}<path d="M54 50v20" fill="none" ${S}/>`],
        flower: ['وردة', `<path d="M60 70v42" stroke="#3f9a5b" stroke-width="5"/><path d="M60 96q-18-2-22-16 16 0 22 16z" fill="#4caf6a" ${S}/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="60" cy="30" rx="13" ry="20" fill="#f48fb1" ${S} transform="rotate(${a} 60 50)"/>`).join('')}<circle cx="60" cy="50" r="13" fill="#f7c948" ${S}/>`],
        bus: ['باص', `<rect x="12" y="26" width="96" height="58" rx="10" fill="#f7c948" ${S}/><path d="M20 36h20v18H20zM46 36h20v18H46zM72 36h28v18H72z" fill="#d9eefc" ${S}/><circle cx="34" cy="86" r="11" fill="#2b3a4a"/><circle cx="86" cy="86" r="11" fill="#2b3a4a"/>`],
        banana: ['موزة', `<path d="M22 34q6 58 74 54 8-1 6-8-50 2-66-50-2-8-8-6-6 2-6 10z" fill="#f7d548" ${S}/><path d="M22 34l-4-10" ${S}/>`]
    };
    const ANIMALS = {
        cat: ['قطة', `<path d="M24 50 20 14l26 20M96 50l4-36-26 20" fill="#f4a259" ${S}/><circle cx="60" cy="64" r="40" fill="#f4a259" ${S}/>${eyes(46, 74, 58)}<path d="M56 72h8l-4 5z" fill="#e4574a"/>${smile(60, 80, 8)}<path d="M28 70h-14M28 78h-12M92 70h14M92 78h12" ${S}/>`],
        bear: ['دب', `<circle cx="28" cy="30" r="14" fill="#a0703e" ${S}/><circle cx="92" cy="30" r="14" fill="#a0703e" ${S}/><circle cx="60" cy="64" r="42" fill="#a0703e" ${S}/><ellipse cx="60" cy="78" rx="18" ry="14" fill="#e8c9a0"/>${eyes(44, 76, 56)}<ellipse cx="60" cy="72" rx="6" ry="4.5" fill="#2b3a4a"/>${smile(60, 82, 7)}`],
        rabbit: ['أرنب', `<ellipse cx="44" cy="26" rx="10" ry="26" fill="#eef1f5" ${S}/><ellipse cx="76" cy="26" rx="10" ry="26" fill="#eef1f5" ${S}/><ellipse cx="44" cy="28" rx="4" ry="16" fill="#f7b6c8"/><ellipse cx="76" cy="28" rx="4" ry="16" fill="#f7b6c8"/><circle cx="60" cy="74" r="36" fill="#eef1f5" ${S}/>${eyes(48, 72, 68)}<path d="M56 80h8l-4 5z" fill="#f48fb1"/>${smile(60, 88, 6)}`],
        frog: ['ضفدع', `<circle cx="38" cy="38" r="16" fill="#6cc070" ${S}/><circle cx="82" cy="38" r="16" fill="#6cc070" ${S}/><ellipse cx="60" cy="72" rx="46" ry="34" fill="#6cc070" ${S}/>${eyes(38, 82, 38, 6)}<path d="M34 80q26 18 52 0" fill="none" ${S}/>`]
    };
    const card = id => { const item = OBJECTS[id] || ANIMALS[id]; return item ? wrap(item[1]) : ''; };
    const name = id => (OBJECTS[id] || ANIMALS[id])?.[0] || '';
    // A friendly hand that points (rotated by the caller) and a child for the "your turn" prompt.
    const HAND = wrap(`<path d="M20 70V52q0-8 8-8h10V20q0-8 8-8t8 8v34h30q10 0 10 10v6q0 22-24 26H44q-24 0-24-26z" fill="#f6cfa8" ${S}/><path d="M54 54v-8M68 54v-8M82 56v-8" ${S}/>`, '0 0 110 110');
    const BUSH = wrap(`<path d="M6 104q-4-30 22-32 0-26 28-24 8-22 34-12 26-6 30 22 26 4 18 46z" fill="#5fb36a" ${S}/><circle cx="38" cy="82" r="4" fill="#e4574a"/><circle cx="84" cy="70" r="4" fill="#e4574a"/>`, '0 0 140 110');
    const WAVE = wrap(`<path d="M30 96V60q-10-6-6-16l14 10V20q0-8 8-8t8 8v26V14q0-8 8-8t8 8v34V22q0-8 8-8t8 8v40q0 34-30 34z" fill="#f6cfa8" ${S}/>`, '0 0 110 110');
    const NO = wrap(`<circle cx="55" cy="55" r="40" fill="#f6cfa8" ${S}/>${eyes(42, 68, 48, 4)}<path d="M44 72h22" ${S}/><path d="M6 40q-6 15 0 30M104 40q6 15 0 30" fill="none" stroke="#7cc4a4" stroke-width="5" stroke-linecap="round"/>`, '0 0 110 110');
    const GIVE = wrap(`<path d="M10 70h40q10 0 10-8V44q0-6 6-6t6 6v14h20q10 0 10 10v4q0 18-20 18H10z" fill="#f6cfa8" ${S}/><path d="M60 58q14 4 30 0" fill="none" ${S}/>`, '0 0 110 110');
    const CLAP = wrap(`<g transform="translate(30 96) rotate(-14)"><path d="M0 0q-6-30 4-46 4-6 9-2l2 14 2-22q1-7 8-6t7 7l-1 22 4-18q2-7 8-5t5 8l-6 30q-4 22-26 22z" fill="#f6cfa8" ${S}/></g><g transform="translate(80 96) scale(-1 1) rotate(-14)"><path d="M0 0q-6-30 4-46 4-6 9-2l2 14 2-22q1-7 8-6t7 7l-1 22 4-18q2-7 8-5t5 8l-6 30q-4 22-26 22z" fill="#f6cfa8" ${S}/></g><path d="M55 8v14M38 14l6 10M72 14l-6 10" stroke="#f7c948" stroke-width="5" stroke-linecap="round"/>`, '0 0 110 110');
    const BOX = wrap(`<path d="M16 50h88v54H16z" fill="#e4a23c" ${S}/><path d="M10 34h100v18H10z" fill="#f2bd5c" ${S}/><path d="M60 34v70" stroke="#e4574a" stroke-width="10"/><path d="M60 34q-24-26-30-8 0 8 30 8 30 0 30-8-6-18-30 8z" fill="#e4574a" ${S}/>`, '0 0 120 110');
    root.BWArt = { OBJECTS: Object.keys(OBJECTS), ANIMALS: Object.keys(ANIMALS), card, name, HAND, BUSH, WAVE, NO, GIVE, CLAP, BOX, wrap };
})(globalThis);
