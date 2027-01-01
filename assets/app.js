/* «قبل الكلمة» / Before Words: communication before the first words. It happens between two people, so the phone never answers for
 * the child: a game stops and waits, the grown-up taps how the child asked, and only then it goes on. Most of a day is played in the
 * room with real things; the phone only waits, listens to the grown-up and keeps the marks.
 * Course: course.js. Children, plan and road: store.js, intervention-goals.js, road.js. Report: report.js. */
(() => {
    'use strict';
    const L = window.L, EN = window.AppLang.lang === 'en', C = window.COURSES[window.AppLang.lang], P = window.BeforeProgress, Road = window.BeforeRoad, S = window.Sound, I = window.ICON, STAR = window.STAR;
    const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], app = $('#app'), tools = $('#tools'), ask = $('#ask'), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const family = () => !!window.SuiteChild?.family, therapist = () => !family() && !!window.InterventionPlan?.isActive(), gender = () => window.SuiteChild?.active?.()?.gender || '', girl = () => gender() === 'female', HOME = s => girl() && s.homeF || s.home;
    const stationOf = id => C.stations.find(s => s.id === id), isPhone = g => g[0] === '*', gameOf = g => isPhone(g) ? C.phone[g.slice(1)] : C.room[g], dayOf = id => Road.day(id), img = p => `assets/img/${p}.webp`, face = (p, c = '') => `<span class="face ${c}"><img src="${img(p)}" alt=""></span>`, faces = d => d.games.map((g, i) => face(gameOf(g).pic, 'ABC'[i])).join(''), title = d => d.games.map(g => gameOf(g).name).join(L('، ', ', '));

    // ---- Flow: a new screen or a new tap stops what was playing (every step checks that it is still its turn) ----
    let turn = 0, quietAt = 0, talking = 0; const STOP = Symbol('stop'), quick = () => window.SOUND_TEST ? 40 : 1, src = id => 'assets/snd/' + (EN ? 'en/' : 'ar/') + id + '.m4a', live = r => { if (r !== turn) throw STOP; }, quiet = p => p.catch(e => { if (e !== STOP) throw e; });
    const wait = (r, ms) => new Promise((ok, no) => setTimeout(() => r === turn ? ok() : no(STOP), ms / quick())), say = async (r, ...list) => { if (window.SOUND_TEST) { (window.SOUND_LOG ||= []).push(...list); await wait(r, 400); return; } talking++; try { await S.play(...list.map(src)); } finally { talking--; quietAt = Date.now() + 350; } live(r); }, line = (r, id) => say(r, 'line-' + id);
    const tapOf = (r, map) => new Promise(ok => { for (const [el, v] of map) el.onclick = () => { if (r !== turn) return; for (const [e] of map) e.onclick = null; ok(v); }; }), hush = () => { S.hush(); micOff(); };
    const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)], shuffle = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let last = ''; const praise = () => { const list = (EN ? [1, 2, 3, 4, 5, 6, 7].map(i => 'praise-' + i) : ['praise-1', 'praise-4', 'praise-5', 'praise-7', 'praise-8', ...(gender() ? ['praise-2', 'praise-6', 'praise-10'].map(x => `${x}-${girl() ? 'girl' : 'boy'}`) : [])]).filter(x => x !== last); return last = pick(list); };

    // ---- The microphone (one game): it only measures how loud it is; nothing is recorded, kept or sent ----
    let mic = null, asked = 0; async function micOn() { micOff(); const mine = ++asked; if (window.SOUND_TEST) return; try { const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true } }); if (mine !== asked) { stream.getTracks().forEach(t => t.stop()); return; } const x = new (window.AudioContext || window.webkitAudioContext)(), a = x.createAnalyser(); mic = { stream, x, a, d: new Uint8Array(512) }; await x.resume(); a.fftSize = 512; x.createMediaStreamSource(stream).connect(a); } catch { /* no microphone: the grown-up taps */ } }
    function micOff() { asked++; if (!mic) return; mic.stream.getTracks().forEach(t => t.stop()); mic.x.close().catch(() => {}); mic = null; }
    const loud = () => { if (!mic || talking || Date.now() < quietAt) return 0; mic.a.getByteTimeDomainData(mic.d); let q = 0; for (const v of mic.d) q += (v - 128) ** 2; return Math.min(1, Math.max(0, (Math.sqrt(q / 512) / 128 - .03) * 9)); }; // never the app's own voice
    document.addEventListener('visibilitychange', () => { if (document.hidden) micOff(); });

    // ---- Pages ----
    let view = 'home', R = null; const OWN = ['tools', 'report', 'test', 'result', 'count'], N = () => P.plan().items, HOMEWORD = L('الرئيسية', 'Home');
    const bar = (t, back = 'home', end = '') => `<header class="bar"><button class="round" data-go="${back}" aria-label="${back === 'home' ? HOMEWORD : L('رجوع', 'Back')}">${I(back === 'home' ? 'home' : 'next')}</button><h1>${t}</h1>${end || '<span class="gap"></span>'}</header>`;
    function go(next, more) {
        if (OWN.includes(next) && !therapist()) next = 'home';
        turn++; hush(); if (ask.open) ask.close(); view = next; document.body.dataset.view = next; if (location.hash.slice(1) !== next) history.replaceState(null, '', '#' + next);
        tools.hidden = next !== 'tools'; app.hidden = next === 'tools'; if (next === 'tools') { app.replaceChildren(); paintTools(); } else (PAGES[next] || PAGES.home)(more); scrollTo(0, 0);
    }
    const PAGES = {
        home() {
            const list = Road.stations(), now = list.find(s => s.now), d = dayOf(now.next), on = therapist(), kin = family(), kid = P.active(); R = null;
            const tab = (attr, icon, name, more = '') => `<button ${attr} ${more}>${I(icon)}<span>${name}</span></button>`;
            app.innerHTML = `<div class="page home"><header class="bar"><div class="brand"><img src="assets/icons/logo.webp" alt="" width="48" height="48">${L('قبل الكلمة', 'Before Words')}</div><p class="contact"><span>${L('اختصاصي الكلام واللغة أحمد\u00a0غانم', 'SLP. Ahmad Ghanem')}</span><a href="https://wa.me/963988451245" target="_blank" rel="noopener" aria-label="WhatsApp +963 988 451 245">${I('chat')}</a><a href="https://ahmadghanem-slp.pages.dev" target="_blank" rel="noopener" aria-label="ahmadghanem-slp.pages.dev">${I('globe')}</a></p>${window.AppLang.offered ? '<span id="lang"></span>' : ''}${kin ? '' : `<button class="round" data-family-hide data-lock aria-pressed="${on}" aria-label="${L('المعالج', 'Therapist')}">${I(on ? 'open' : 'lock')}</button>`}</header>
                <main><button class="today" data-today><span class="two">${faces(d)}</span><span class="txt">${kid ? `<small><bdi>${esc(kid.name)}</bdi></small>` : ''}<strong>${now.today ? L('تدرّبنا اليوم', 'Done for today') : L('تدريب اليوم', 'Today')}</strong><span>${now.name}</span></span><span class="start">${I('play')}</span></button><div id="note-home"></div>
                <div class="road eight"><svg aria-hidden="true"></svg>${list.map((s, i) => `<button class="stop${s.star ? ' done' : s.now ? ' now' : ''}${s.open || on || !kid ? '' : ' later'}" data-station="${s.id}" ${kin && !s.open ? 'disabled' : ''} aria-label="${i + 1}: ${s.name}${s.star ? L(' · نجمة', ' · star') : s.now ? L(' · تدريب اليوم', ' · today') : ''}"><span class="face"><img src="${img(C.stations[i].pic)}" alt=""><span class="num">${i + 1}</span>${s.star ? `<span class="star">${STAR}</span>` : ''}</span><b>${s.name}</b><span class="pips" aria-hidden="true">${s.days.map(x => `<i class="${x.passed ? 'got' : ''}"></i>`).join('')}</span></button>`).join('')}</div></main>
                <nav class="foot" aria-label="${L('أقسام التطبيق', 'Parts of the app')}">${tab('aria-current="page"', 'home', HOMEWORD)}${tab('data-today', 'today', L('تدريب اليوم', 'Today'), now.today ? 'class="ok"' : '')}${tab('data-go="games"', 'games', L('ألعاب', 'Games'))}${on ? tab('data-family-hide data-accounts', 'child', L('الطفل', 'Child')) : ''}${kin ? '' : tab('data-family-hide data-tools', on ? 'open' : 'lock', L('المعالج', 'Therapist'), `aria-pressed="${on}"`)}</nav></div>`;
            $('#lang')?.replaceWith(window.AppLang.button()); lay(); window.HomeMessage?.mount($('#note-home'));
        },
        games() { const tile = g => `<button class="tile" data-game="${g}"><span class="art"><img src="${img(gameOf(g).pic)}" alt="" loading="lazy"></span><b>${gameOf(g).name}</b></button>`; app.innerHTML = `<div class="page">${bar(L('ألعاب', 'Games'))}<main class="wide"><h2 class="h">${L('ألعاب الهاتف، معاً', 'Phone games, together')}</h2><div class="tiles">${Object.keys(C.phone).map(g => tile('*' + g)).join('')}</div><h2 class="h">${L('ألعاب في الغرفة', 'Games in the room')}</h2><div class="tiles">${Object.keys(C.room).map(tile).join('')}</div></main></div>`; },
        play() { go('home'); }, test, count,
        result() { if (R?.session?.mode !== 'test' || !R.session.records.length) { go('tools'); return; } S.win(); app.innerHTML = `<div class="page">${bar(L('نتيجة الاختبار', 'Test result'), 'tools')}<main class="wide" id="result"></main><div class="dock"><button class="quiet" data-go="report">${L('التقرير', 'Report')}</button></div></div>`; window.BeforeReport.result($('#result'), R.session, info); },
        report() { app.innerHTML = `<div class="page">${bar(L('تقرير الطفل', 'Child report'), 'tools', `<button class="round" data-pdf aria-label="${L('تنزيل التقرير PDF', 'Download the report as PDF')}">${I('pdf')}</button>`)}<main class="wide" id="report"></main></div>`; window.BeforeReport.render($('#report'), info); }
    };
    const info = { name: id => stationOf(id)?.name || '', day: id => dayOf(id) ? title(dayOf(id)) : '' };
    function lay() { // the road: rows of 4 (tablet) or 2 (phone), turning at the ends, starting where the reading starts
        const box = $('.road'); if (!box) return; const w = box.clientWidth, h = box.clientHeight, per = w > 640 ? 4 : 2, rows = Math.ceil(C.stations.length / per), stops = $$('.stop', box), X = x => EN ? w - x : x;
        const p = stops.map((_, i) => { const row = Math.floor(i / per), k = i % per, c = row % 2 ? per - 1 - k : k; return [X(w * (1 - (c + .5) / per)), h * (row + .46) / rows - 6 + (k % 2 ? 14 : -8)]; }); stops.forEach((b, i) => { b.style.left = p[i][0] + 'px'; b.style.top = p[i][1] + 'px'; });
        let d = `M${p[0]}`; for (let i = 1; i < p.length; i++) { const [x, y] = p[i], [a, b] = p[i - 1]; if (Math.floor(i / per) === Math.floor((i - 1) / per)) d += `C${(a + x) / 2} ${b} ${(a + x) / 2} ${y} ${x} ${y}`; else { const q = (x < w / 2 ? -1 : 1) * Math.min(130, w * .24); d += `C${x + q} ${b} ${x + q} ${y} ${x} ${y}`; } }
        const sv = $('svg', box); sv.setAttribute('viewBox', `0 0 ${w} ${h}`); sv.innerHTML = `<path d="${d}" fill="none" stroke="#dbe8f1" stroke-width="26" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="2 18" stroke-linecap="round"/>`;
    }

    // ---- A day: room, phone, room. Every answer is saved at once ----
    const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`, keep = () => { if (R?.session && P.active() && (R.session.records.length || R.session.count)) P.saveSession(R.session); };
    const session = (mode, d) => ({ id: uid(), date: new Date().toISOString(), mode, level: P.level(), by: family() ? 'parents' : 'therapist', ...(EN ? { lang: 'en' } : {}), ...(d?.id ? { day: d.id } : {}), records: [] });
    const SKIP = () => `<button class="round" data-skip aria-label="${L('اللعبة التالية', 'Next game')}">${I('skip')}</button>`, TOHOME = `<button class="round" data-go="home" aria-label="${HOMEWORD}">${I('home')}</button>`;
    const play = (n, inner, top = '') => { app.innerHTML = `<div class="page play"><header class="bar">${TOHOME}<div class="dots" role="img" aria-label="${n} ${L('محاولات', 'tries')}">${'<i></i>'.repeat(n)}</div>${SKIP()}</header>${top ? `<p class="tell" aria-live="polite">${top}</p>` : ''}<main><div class="work">${inner}</div></main></div>`; }, dot = (i, ok) => { const d = $$('.dots i'); d.forEach((x, k) => x.classList.toggle('on', k === i)); if (ok && d[i]) { d[i].className = 'got'; d[i].innerHTML = STAR; } };
    const answers = s => `<div class="how" data-n="${s.keys.length}">${[...s.keys, 'help', 'none'].map(k => `<button data-k="${k}" class="k-${k}" aria-pressed="false" disabled>${C.keys[k]}</button>`).join('')}</div>`, CLOCK = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48"/><circle class="run" cx="50" cy="50" r="48" pathLength="100"/></svg>', RING = p => `<div class="ring">${CLOCK}<img src="${p ? img(p) : ''}" alt="" draggable="false"></div>`;
    const ring = on => { const c = $('.ring'); if (!c) return; c.style.setProperty('--hold', P.hold() / quick() + 's'); c.classList.remove('wait'); if (on) { void c.offsetWidth; c.classList.add('wait'); } };
    /** One answer: the game waits and the grown-up taps how the child did it. nudge: nobody asked in time, so the voice shows how.
     *  reward: what the child asked for; while it plays, a second tap can still be added (a look and a sound together). */
    async function answer(r, s, g, nudge, reward) {
        const b = $$('.how button'), none = $('.k-none'), got = new Set(), rec = { s: s.id, g, k: [], v: 0 }, mine = R; let first, late = false;
        const mark = () => { if (mine !== R) return; for (const x of b) { const on = got.has(x.dataset.k); x.classList.toggle('sel', on); x.setAttribute('aria-pressed', on); } rec.k = [...got].filter(k => s.keys.includes(k)); rec.v = got.has('none') ? 0 : got.has('help') ? 1 : 2; if (late) rec.late = 1; if (!R.session.records.includes(rec)) R.session.records.push(rec); keep(); };
        const tap = new Promise(ok => { first = ok; }); ring(true); b.forEach(x => { x.disabled = false; x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); x.onclick = () => { if (r !== turn) return; const k = x.dataset.k; if (k === 'none' && got.size) return; if (got.has(k)) { if (got.size > 1) got.delete(k); } else { got.delete('none'); got.add(k); } mark(); first(); }; }); R.keys = b;
        quiet((async () => { await wait(r, P.hold() * 1000); if (!got.size) { late = true; ring(false); await nudge?.(); } })());
        while (!got.size) { await Promise.race([tap, wait(r, 200)]); live(r); } ring(false); none.disabled = true; if (!got.has('none')) S.good(); await reward(!got.has('none')); live(r); b.forEach(x => { x.disabled = true; x.onclick = null; }); R.keys = null; return !got.has('none');
    }
    async function run(d, only, mode = 'road') {
        if (!d) return; const list = only || d.games, before = Road.stations().find(s => s.id === d.station)?.star; R = { d, only, mode, session: session(mode, only ? null : d), stars: 0, before };
        hush(); view = 'play'; document.body.dataset.view = 'play'; tools.hidden = true; app.hidden = false; if (ask.open) ask.close(); history.replaceState(null, '', '#play'); const mine = R; let whole = true;
        for (const [i, g] of list.entries()) {
            const r = ++turn; let skipped = false, how; R.game = g; R.skip = () => { skipped = true; whole = false; turn++; hush(); };
            const job = (isPhone(g) ? PHONE[g.slice(1)](r) : room(g, r, !i && !only)).then(() => 'done', e => { if (e !== STOP) throw e; return 'stop'; });
            do how = await Promise.race([job, new Promise(ok => setTimeout(ok, window.SOUND_TEST ? 10 : 80, ''))]); while (!how && !skipped && r === turn); micOff();
            if (R !== mine || view !== 'play' || !skipped && how !== 'done') return; if (!skipped) R.stars++;
        }
        if (whole && !only && d.id) { R.session.done = true; keep(); window.PlanAuto?.run(); } end(d);
    }
    /** A game in the room: first the card with its three steps, then the phone only waits. */
    async function room(k, r, hello) {
        const g = C.room[k], s = stationOf(g.s), n = N();
        app.innerHTML = `<div class="page"><header class="bar">${TOHOME}<h1>${g.name}</h1>${SKIP()}</header><main class="guide"><div class="shot"><img src="${img(g.pic)}" alt=""></div><div class="steps"><p class="need">${L('تحتاجون: ', 'You need: ')}<b>${g.need}</b></p><ol>${g.steps.map(x => `<li>${x}</li>`).join('')}</ol><button class="words" aria-label="${L('اسمع: ', 'Listen: ')}${esc(g.said)}"><span>${I('sound')}</span><b>${g.said}</b></button><button class="main" data-start>${L('نبدأ', 'Start')}</button></div></main></div>`; scrollTo(0, 0);
        const listen = $('.words'), start = $('[data-start]'); if (hello) quiet(line(r, 'hello')); R.start = start; for (;;) { const x = await tapOf(r, [[listen, 0], [start, 1]]); live(r); if (x) break; listen.classList.add('on'); await say(r, 'room-' + k); listen.classList.remove('on'); } R.start = null; S.hush();
        play(n, `${RING(g.pic)}<p class="now">${g.steps.at(-1)}</p>${answers(s)}`); const c = $('.ring');
        for (let i = 0; i < n; i++) { dot(i); const ok = await answer(r, s, k, () => say(r, 'room-' + k), async ok => { c.classList.add('yay'); await say(r, ok ? praise() : 'room-' + k); await wait(r, 1700); c.classList.remove('yay'); }); if (ok) dot(i, 1); await wait(r, 400); }
    }
    const PHONE = {
        async peek(r) {
            const s = stationOf('look'), n = N(), toys = shuffle(C.toys); play(n, `<div class="ring hide">${CLOCK}<img class="toy" alt=""><img class="cloth" src="${img(C.pics.cloth)}" alt=""></div>${answers(s)}`, C.phone.peek.tell); const box = $('.ring');
            for (let i = 0; i < n; i++) { dot(i); box.classList.remove('open'); $('.toy', box).src = img(toys[i % toys.length]); await line(r, 'who'); const ok = await answer(r, s, '*peek', () => line(r, 'look'), async ok => { box.classList.add('open'); await line(r, 'boo'); if (ok) await say(r, praise()); await wait(r, 1100); }); if (ok) dot(i, 1); }
        },
        async bubbles(r) {
            const s = stationOf('ask'), n = N(); play(n, `<div class="sky"><div class="ring small">${CLOCK}<img src="${img(C.pics.bottle)}" alt=""></div></div>${answers(s)}`, C.phone.bubbles.tell); const sky = $('.sky');
            const blow = async () => { for (let i = 0; i < 16; i++) { const b = document.createElement('button'), z = 54 + Math.random() * 74; b.className = 'bub'; b.setAttribute('aria-label', L('فقاعة', 'Bubble')); b.style.cssText = `width:${z}px;height:${z}px;left:${4 + Math.random() * 82}%;--up:${3 + Math.random() * 2}s;--x:${Math.random() * 90 - 45}px`; b.innerHTML = `<img src="${img(C.pics.bubble)}" alt="">`; b.onpointerdown = () => { if (!b.classList.contains('pop')) { b.classList.add('pop'); S.step(i % 6); setTimeout(() => b.remove(), 200); } }; b.onanimationend = e => { if (e.animationName === 'rise') b.remove(); }; sky.append(b); await wait(r, 210); } await wait(r, 2600); $$('.bub').forEach(b => b.remove()); };
            await line(r, 'go'); await blow(); for (let i = 0; i < n; i++) { dot(i); await line(r, 'stop'); const ok = await answer(r, s, '*bubbles', () => line(r, 'more'), async () => { await line(r, 'more'); await blow(); }); if (ok) dot(i, 1); }
        },
        copy: r => model(r, stationOf('copy'), C.copy, 'copy'), sign: r => model(r, stationOf('sign'), C.sign, 'sign'),
        async ball(r) { // the phone lies between the two: one side each. The side of the child only answers on its turn
            const n = N() + 2; play(n, `<div class="court" dir="ltr"><button class="side me" aria-label="${L('الكبير', 'Grown-up')}"><img src="${img(C.pics.mum)}" alt=""></button><button class="side kid" aria-label="${L('الطفل', 'Child')}"><img src="${img(C.pics.baby)}" alt=""></button><img class="roll" src="${img(C.pics.ball)}" alt=""></div>`, C.phone.ball.tell); const court = $('.court'), [me, kid] = $$('.side');
            for (let i = 0; i < n; i++) {
                dot(i); court.dataset.at = 'me'; me.classList.add('call'); R.right = me; await tapOf(r, [[me, 1]]); live(r); me.classList.remove('call'); S.tap(); let early = 0, mine = false, late = false; kid.onclick = () => { if (!mine) { early++; S.soft(); } }; court.dataset.at = 'kid'; await line(r, 'go'); await wait(r, 500);
                mine = true; kid.classList.add('call'); R.right = kid; const tapped = tapOf(r, [[kid, 1]]); let done = false; quiet((async () => { await wait(r, P.hold() * 1000); if (!done) { late = true; await line(r, 'turn'); } })()); await tapped; done = true; live(r); R.right = null; kid.classList.remove('call'); S.good(); court.dataset.at = 'me';
                R.session.records.push({ s: 'turns', g: '*ball', k: ['turn'], v: late ? 1 : 2, ...(late ? { late: 1 } : {}), ...(early ? { early } : {}) }); keep(); dot(i, 1); await wait(r, 800);
            } await say(r, praise());
        },
        async point(r) {
            const s = stationOf('point'), n = N(); play(n, `<div class="spots">${`<button class="spot" aria-label="${L('صورة', 'Picture')}"><img alt=""></button>`.repeat(P.level() === 'easy' ? 2 : 4)}</div>${answers(s)}`, C.phone.point.tell); const spots = $$('.spot'); let bag = [];
            for (let i = 0; i < n; i++) { dot(i); if (bag.length < spots.length) bag = shuffle(C.toys); spots.forEach(x => { x.className = 'spot'; $('img', x).src = img(bag.pop()); x.onclick = () => { spots.forEach(q => q.classList.toggle('glow', q === x)); }; }); await line(r, 'look'); const ok = await answer(r, s, '*point', () => line(r, 'look'), async () => { (spots.find(q => q.classList.contains('glow')) || pick(spots)).classList.add('dance'); await line(r, 'wow'); await wait(r, 1700); }); if (ok) dot(i, 1); }
        },
        async box(r) {
            const s = stationOf('show'), n = N(), toys = shuffle(C.toys); play(n, `<button class="ring gift" aria-label="${L('افتحوا العلبة', 'Open the box')}">${CLOCK}<img class="shut" src="${img(C.pics.box)}" alt=""><img class="wide" src="${img(C.pics.open)}" alt=""><img class="toy" alt=""></button>${answers(s)}`, C.phone.box.tell); const box = $('.gift');
            for (let i = 0; i < n; i++) { dot(i); box.classList.remove('open', 'yay'); $('.toy', box).src = img(toys[i % toys.length]); await line(r, 'what'); R.right = box; box.classList.add('call'); await tapOf(r, [[box, 1]]); live(r); R.right = null; box.classList.remove('call'); S.step(3); box.classList.add('open'); await wait(r, 500); const ok = await answer(r, s, '*box', null, async () => { box.classList.add('yay'); await line(r, 'wow'); await wait(r, 1700); }); if (ok) dot(i, 1); }
        },
        async car(r) {
            const s = stationOf('say'), n = Math.max(3, N() - 1); play(n, `<div class="lane"><img src="${img(C.pics.car)}" alt="${L('سيارة', 'Car')}"></div>${answers(s)}`, C.phone.car.tell); const lane = $('.lane'); lane.style.setProperty('--at', 0); await micOn(); live(r); await line(r, 'voice');
            for (let i = 0; i < n; i++) { dot(i); const ears = setInterval(() => { if (r !== turn) { clearInterval(ears); return; } if (loud() > .5) { $('.k-voice:not(.sel):not(:disabled)')?.click(); clearInterval(ears); } }, 60); const ok = await answer(r, s, '*car', () => line(r, 'voice'), async () => { clearInterval(ears); lane.classList.add('run'); lane.style.setProperty('--at', (i + 1) / n); await line(r, 'drive'); await wait(r, 1500); lane.classList.remove('run'); }); if (ok) dot(i, 1); } await say(r, praise());
        }
    };
    async function model(r, s, bank, g) { const ks = shuffle(Object.keys(bank)).slice(0, N()); play(ks.length, `${RING('')}<p class="now big"></p>${answers(s)}`, C.phone[g].tell); const box = $('.ring'); for (const [i, k] of ks.entries()) { dot(i); $('img', box).src = img(bank[k][1]); $('.now').textContent = bank[k][0]; await say(r, `${g}-${k}`); const ok = await answer(r, s, '*' + g, () => say(r, `${g}-${k}`), async ok => { box.classList.add('yay'); await say(r, ok ? praise() : `${g}-${k}`); await wait(r, 900); box.classList.remove('yay'); }); if (ok) dot(i, 1); await wait(r, 300); } }

    function end(d) {
        const r = ++turn, s = stationOf(d.station), now = Road.stations().find(x => x.id === d.station), star = !R.only && now?.star && !R.before; view = 'end'; document.body.dataset.view = 'end'; S.win();
        app.innerHTML = `<div class="page"><header class="bar">${TOHOME}</header><main class="end">${star ? `<span class="new-star" aria-hidden="true">${STAR}</span>` : ''}<h1>${star ? L('نجمة جديدة!', 'A new star!') : L('أحسنتم!', 'Well done!')}</h1><div class="stars" aria-hidden="true">${Array.from({ length: Math.max(1, R.stars) }, (_, i) => `<i style="animation-delay:${.3 + i * .15}s">${STAR}</i>`).join('')}</div>${R.only ? '' : `<section class="home-tip"><h2>${L('اليوم في البيت', 'At home today')}</h2><p>${HOME(s)}</p></section>`}<div class="keys"><button class="round" data-again aria-label="${L('مرة أخرى', 'Again')}">${I('again')}</button><button class="main" data-go="${R.only ? 'games' : 'home'}">${R.only ? L('إلى الألعاب', 'Back to games') : L('إلى الطريق', 'Back to the road')}</button></div></main></div>`;
        quiet((async () => { await wait(r, 900); await say(r, star ? 'station' : R.only ? praise() : 'line-end'); })());
    }

    // ---- Therapist: the skills test (16 questions, from what was seen today or told by the family) and the five-minute count ----
    function test() {
        const T = C.test, got = []; let i = 0; R = { session: session('test') }; const MARKS = [[2, L('وحده', 'Alone')], [1, L('بمساعدة', 'With help')], [0, L('ليس بعد', 'Not yet')]];
        const save = done => { R.session.records = T.flatMap(([s, old], k) => got[k] == null ? [] : [{ s, g: 'test', q: old || 'n' + k, v: got[k] }]); if (done) R.session.done = true; keep(); };
        const draw = () => { const [sid, , text] = T[i], s = stationOf(sid); app.innerHTML = `<div class="page"><header class="bar"><button class="round" data-go="tools" aria-label="${L('رجوع', 'Back')}">${I('next')}</button><h1 dir="ltr">${i + 1} / ${T.length}</h1><button class="round" data-prev ${i ? '' : 'disabled style="opacity:.3"'} aria-label="${L('السؤال السابق', 'The question before')}">${I('again')}</button></header><main><div class="work"><div class="ring"><img src="${img(s.pic)}" alt=""></div><p class="lead">${s.name}</p><p class="now big">${text}</p><div class="how" data-n="3">${MARKS.map(([v, t]) => `<button data-mark="${v}" aria-pressed="${got[i] === v}" class="${got[i] === v ? 'sel' : ''}">${t}</button>`).join('')}</div></div></main></div>`;
            $('[data-prev]').onclick = () => { if (i) { i--; draw(); } }; $$('[data-mark]').forEach(b => { b.onclick = () => { got[i] = +b.dataset.mark; S.tap(); i++; save(i === T.length); if (i < T.length) draw(); else go('result'); }; }); }; draw();
    }
    const KINDS = [['eye', L('نظرة', 'Look'), '#2f7fd0'], ['hand', L('يد', 'Hand'), '#1f7a55'], ['voice', L('صوت', 'Sound'), '#c94676'], ['mix', L('اثنان معاً', 'Two together'), '#6b4fc0']]; window.BeforeKinds = KINDS;
    function count() {
        const r = turn, n = { eye: 0, hand: 0, voice: 0, mix: 0 }, ALL = 300; let left = ALL, on = false, from = 0; R = { session: session('count') };
        app.innerHTML = `<div class="page">${bar(L('عدّ التواصل', 'Count'), 'tools')}<main class="wide"><p class="lead">${L('العبوا كالمعتاد. كلما تواصل الطفل معكم اضغطوا مرة واحدة.', 'Play as usual. Tap once every time the child communicates with you.')}</p><p class="clock" dir="ltr" role="timer">5:00</p><div class="tally">${KINDS.map(([k, name, c]) => `<button data-t="${k}" style="--c:${c}" disabled><b>0</b><span>${name}</span></button>`).join('')}</div><div class="keys"><button class="main" data-run>${L('نبدأ', 'Start')}</button></div><div id="sum"></div></main></div>`;
        const clock = $('.clock'), b = $$('.tally button'), save = () => { R.session.count = { ...n }; R.session.sec = Math.max(1, Math.round(ALL - left)); keep(); }, done = () => { on = false; b.forEach(x => { x.disabled = true; }); save(); S.win(); $('.keys').innerHTML = `<button class="quiet" data-go="report">${L('التقرير', 'Report')}</button>`; window.BeforeReport.counted($('#sum'), R.session); }; b.forEach(x => { x.onclick = () => { $('b', x).textContent = ++n[x.dataset.t]; S.tap(); save(); }; });
        $('[data-run]').onclick = e => { if (on) { done(); return; } on = true; from = Date.now(); e.target.textContent = L('إنهاء', 'Finish'); b.forEach(x => { x.disabled = false; }); const tick = setInterval(() => { if (r !== turn || !on) { clearInterval(tick); return; } left = Math.max(0, ALL - (Date.now() - from) / 1000); const s = Math.ceil(left); clock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (!left) done(); }, 250); };
    }

    // ---- The therapist's tools, the children, the days of a station ----
    function paintTools() {
        const kid = P.active(); $('#current').innerHTML = kid ? `${L('الحساب المفتوح', 'Open account')}: <bdi>${esc(kid.name)}</bdi>` : L('لا يوجد حساب مفتوح. افتح حساب طفل ليُحفظ تقدّمه.', 'No account is open. Open a child\u2019s account to keep the progress.'); for (const id of ['#open-report', '#open-test', '#open-count']) $(id).disabled = !kid;
        $('#hold').innerHTML = kid ? `<h2>${L('كم ينتظر التطبيق الطفل؟', 'How long does the app wait for the child?')}</h2><div class="chips">${P.HOLDS.map(h => `<button type="button" data-seconds="${h}" aria-pressed="${h === P.hold()}">${h} ${L(h > 10 ? 'ثانية' : 'ثوانٍ', 'seconds')}</button>`).join('')}</div>` : ''; $('#hold').hidden = !kid;
    }
    async function accounts() {
        if (family()) return; if (!therapist() && P.children().length && !await window.ChildAccountGate.request()) return; const box = $('#accounts');
        const row = kid => { const open = document.createElement('button'); open.type = 'button'; open.onclick = () => { P.select(kid.id); box.close(); changed(); }; return window.SuiteAccounts.row(kid, open, [window.ChildLevel.menu(kid.level, level => { P.setLevel(kid.id, level); if (view === 'home') PAGES.home(); }, `مستوى ${kid.name}`)]); };
        window.SuiteAccounts.render($('#account-list'), P.children(), row); const empty = $('#account-list .suite-account-empty'); if (empty) empty.textContent = L('لا يوجد أطفال بعد. أضف الطفل من لوحة العيادة (+).', 'No children yet. Add the child on the clinic board (+).'); if (!box.open) box.showModal();
    }
    function changed() { window.PlanAuto?.run(); R = null; go(view === 'tools' ? 'tools' : 'home'); } // everything on the screen belongs to the child who is open now
    const switchLock = () => $('[data-therapist]').click();
    function station(id) { // the therapist chooses the day; a child starts where the road is
        const s = Road.stations().find(x => x.id === id); if (!therapist()) { run(dayOf(s.next)); return; } const c = stationOf(id);
        ask.className = 'parts'; ask.innerHTML = `<header>${face(c.pic)}<div><h2 id="ask-title">${c.name}</h2><p>${c.goal}</p></div><button class="round" data-closeask aria-label="${L('إغلاق', 'Close')}">${I('close')}</button></header><div class="rows">${s.days.map(x => { const d = dayOf(x.id); return `<button class="day${x.id === s.next ? ' next' : ''}" data-day="${x.id}">${faces(d)}<span class="txt"><b>${title(d)}</b></span>${x.passed ? `<i class="star">${STAR}</i>` : ''}</button>`; }).join('')}</div>`; ask.showModal();
    }

    // ---- Taps ----
    document.addEventListener('click', event => {
        if (event.target === ask) { ask.close(); return; } const el = event.target.closest('#app button,#ask button,#tools button,#accounts [data-close]'); if (!el || el.disabled) return; const d = el.dataset;
        if (d.go) go(d.go); else if ('lock' in d) switchLock(); else if ('tools' in d) { therapist() ? go('tools') : switchLock(); } else if ('accounts' in d) accounts(); else if (el.id === 'open-report') go('report'); else if (el.id === 'open-test') go('test'); else if (el.id === 'open-count') go('count');
        else if (d.seconds) { P.setHold(+d.seconds); paintTools(); } else if ('close' in d) $('#accounts').close(); else if ('closeask' in d) ask.close(); else if ('pdf' in d) window.BeforeReport.pdf(el); else if ('today' in d) run(dayOf(Road.now().next)); else if (d.station) station(d.station); else if (d.day) run(dayOf(d.day));
        else if (d.game) run({ station: gameOf(d.game).s, games: [d.game] }, [d.game], 'practice'); else if ('again' in d) run(R.d, R.only, R.mode); else if ('skip' in d) R?.skip?.();
    });

    // ---- Start ----
    for (const [id, icon, name] of [['#open-accounts', 'child', L('حسابات الأطفال', 'Children\u2019s accounts')], ['#open-report', 'chart', L('تقرير الطفل', 'Child report')], ['#open-test', 'test', L('اختبار المهارات', 'Skills test')], ['#open-count', 'clock', L('عدّ التواصل، 5 دقائق', 'Count for 5 minutes')], ['#tools [data-open-plan]', 'plan', L('خطة التدخل', 'Intervention plan')], ['#tools-lock', 'open', L('قفل وضع المعالج', 'Lock the therapist mode')], ['#tools-home', 'home', '']]) $(id).innerHTML = I(icon) + (name && `<span>${name}</span>`); $('#accounts [data-close]').innerHTML = I('close'); $('#tools h1').textContent = L('أدوات المعالج', 'Therapist tools');
    window.addEventListener('voc-therapist-change', event => { if (event.detail.active && view === 'home') PAGES.home(); else if (!event.detail.active && [...OWN, 'home'].includes(view)) go('home'); });
    window.addEventListener('suite-child', () => view === 'home' && PAGES.home());
    let was = family(), kid = P.active()?.id; new MutationObserver(() => { if (family() === was) return; was = family(); changed(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); // a family signed in
    setInterval(() => { const id = P.active()?.id; if (id === kid) return; kid = id; if (['home', 'tools'].includes(view)) changed(); }, 2000); // an account opened by «عيادتي»
    let resized = 0; addEventListener('resize', () => { lay(); clearTimeout(resized); resized = setTimeout(() => view === 'report' && PAGES.report(), 300); }); document.fonts?.ready.then(lay);
    const LINKS = ['games', 'tools', 'report']; window.PlanAuto?.run(); const first = location.hash.slice(1); go(LINKS.includes(first) ? first : 'home');
    addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h !== view && ['home', ...LINKS, ''].includes(h)) go(h || 'home'); });
    window.BeforeApp = { run, go, state: () => ({ view, game: R?.game, right: R?.right, start: R?.start, keys: R?.keys, records: R?.session?.records, session: R?.session }) };
})();
