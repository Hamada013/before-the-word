/* «قبل الكلمة»: screens. Home (session map), session player (games + breaks), assessment, free games, report,
 * child accounts. Scores (✓ ◐ ✗) show only while the therapist switch (013) is open; parents and a locked device
 * play without scores and the minutes count as home practice. */
(() => {
    'use strict';
    const P = window.BWProgress, PLAN = window.BWPlan, ART = window.BWArt;
    const $ = s => document.querySelector(s);
    const main = $('#bw-main');
    const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const ar = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
    const therapist = () => document.documentElement.classList.contains('suite-therapist-on');
    const parent = () => document.body.classList.contains('speech-parent') || document.documentElement.classList.contains('suite-parent');
    const scoring = () => therapist() && !parent();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pick = (list, seed) => list[((seed % list.length) + list.length) % list.length];
    let seed = Date.now() % 997;

    // ---- Gentle sounds (Web Audio, no files) ----
    let audio;
    function tone(freqs, length = .14, type = 'sine', gain = .07) {
        try {
            audio ||= new (window.AudioContext || window.webkitAudioContext)();
            freqs.forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * length * .8;
                o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + length);
                o.connect(g).connect(audio.destination); o.start(t); o.stop(t + length + .02); });
        } catch {}
    }
    const sound = { pop: () => tone([660], .12), yes: () => tone([523, 659, 784], .16), soft: () => tone([330], .18, 'triangle', .05), drum: () => tone([110, 90], .12, 'triangle', .12) };

    // ---- Home: the session map ----
    function home() {
        stopMic(); const child = P.active(); document.body.dataset.view = 'home';
        if (!child) { main.innerHTML = `<section class="bw-hero"><img src="icons/icon-192.png" alt="" class="bw-logo"><h1>قبل الكلمة</h1><p>مهارات التواصل قبل الكلام</p><button class="bw-go" id="bw-pick">اختر حساب الطفل</button></section>${contact()}`; $('#bw-pick').onclick = openAccounts; return; }
        const bw = P.bw(), now = PLAN.next(bw), finished = PLAN.done(bw) >= PLAN.TOTAL;
        const dots = Array.from({ length: PLAN.TOTAL }, (_, i) => { const n = i + 1, s = bw.sessions?.[n];
            const cls = s?.date ? 'done' : n === now ? 'now' : ''; const test = PLAN.isAssessment(n) ? ' test' : '';
            return `<button type="button" class="bw-dot ${cls}${test}" data-session="${n}" aria-label="الجلسة ${n}${PLAN.isAssessment(n) ? ' · تقييم' : ''}${s?.date ? ' · تمت' : ''}">${ar(n)}</button>`; }).join('');
        const label = PLAN.isAssessment(now) ? (now === 1 ? 'ابدأ التقييم' : 'ابدأ إعادة التقييم') : `ابدأ الجلسة ${ar(now)}`;
        main.innerHTML = `<section class="bw-home">
            <div class="bw-who">${avatar(child)}<div><b>${esc(child.name)}</b><span>${finished ? 'انتهى البرنامج' : `الجلسة ${ar(now)} من ${ar(PLAN.TOTAL)}`}</span></div></div>
            <div class="bw-map" role="group" aria-label="خريطة الجلسات">${dots}</div>
            <p class="bw-legend"><span class="l-done">تمت</span><span class="l-now">التالية</span><span class="l-test">تقييم</span></p>
            ${parent() || !therapist()
                ? `<button class="bw-go" id="bw-home-practice">تدريب البيت</button><p class="bw-note">تدريب قصير من آخر جلسة، نحو ١٠ دقائق.</p>`
                : `<button class="bw-go" id="bw-start">${finished ? 'عرض التقرير' : label}</button>
                   <div class="bw-tools"><button type="button" data-act="repeat">تكرار آخر جلسة</button><button type="button" data-act="skip">الجلسة التالية</button></div>`}
        </section>${contact()}`;
        $('#bw-start') && ($('#bw-start').onclick = () => finished ? report() : open(now));
        $('#bw-home-practice') && ($('#bw-home-practice').onclick = () => runSession(Math.max(2, Math.min(PLAN.TOTAL - 1, now - 1)), { home: true }));
        main.querySelectorAll('[data-session]').forEach(b => b.onclick = () => { if (scoring()) open(Number(b.dataset.session)); else toast(parent() ? 'تُفتح الجلسات بالترتيب، واحدة بعد الأخرى.' : 'اختيار الجلسات للمعالج فقط.'); });
        main.querySelector('[data-act=repeat]')?.addEventListener('click', () => { const last = Math.max(1, now - (bw.sessions?.[now]?.date ? 0 : 1)); open(last); });
        main.querySelector('[data-act=skip]')?.addEventListener('click', () => { if (now < PLAN.TOTAL) { P.saveSession({ n: now, date: new Date().toISOString(), skipped: true, blocks: [], minutes: 0 }); home(); } });
    }
    const contact = () => `<p class="bw-contact"><a href="mailto:slp.ahmadghanem@gmail.com" dir="ltr">slp.ahmadghanem@gmail.com</a></p>`;
    const avatar = child => { const a = window.SuiteAccounts?.avatarFor?.(child); return a ? `<span class="bw-avatar">${a.outerHTML}</span>` : ''; };
    function open(n) { if (PLAN.isAssessment(n)) assess(n); else if (PLAN.CHECK_AT.includes(n) && scoring() && !P.bw().checks?.[n]) quickCheck(n); else runSession(n, {}); }
    // 2026-12-01: the therapist's quick check (✓ ◐ ✗) on the skills of the last 4 sessions, then the session starts.
    function quickCheck(n) {
        document.body.dataset.view = 'assess';
        const list = PLAN.checkProbes(n), probes = {}; let i = 0;
        const draw = () => {
            const [id, skill, text] = list[i], info = PLAN.SKILL[skill];
            main.innerHTML = `<section class="bw-stage">
                ${bar(i, list.length, 'فحص سريع')}
                <div class="bw-probe"><div class="bw-probe-art">${probeArt(skill)}</div><p class="bw-skill">${info.name}</p><h2>${text}</h2></div>
                ${scoreRow(probes[id])}
                <div class="bw-nav"><button type="button" data-back ${i ? '' : 'disabled'}>السابق</button><button type="button" data-quit>إنهاء</button></div></section>`;
            main.querySelectorAll('[data-score]').forEach(b => b.onclick = () => { probes[id] = Number(b.dataset.score); sound.soft(); if (++i < list.length) draw(); else { P.saveCheck(n, { probes, date: new Date().toISOString() }); runSession(n, {}); } });
            main.querySelector('[data-back]').onclick = () => { i--; draw(); };
            main.querySelector('[data-quit]').onclick = () => home();
        };
        draw();
    }

    // ---- Assessment (sessions 1 and 16): 14 probes, therapist only ----
    function assess(n) {
        if (!scoring()) { toast('التقييم للمعالج فقط. افتح القفل 013.'); return; }
        document.body.dataset.view = 'assess';
        const probes = { ...(P.bw().sessions?.[n]?.probes || {}) }; let i = 0; const started = Date.now();
        const draw = () => {
            const [id, skill, text] = PLAN.PROBES[i], info = PLAN.SKILL[skill];
            main.innerHTML = `<section class="bw-stage">
                ${bar(i, PLAN.PROBES.length, n === 1 ? 'التقييم' : 'إعادة التقييم')}
                <div class="bw-probe"><div class="bw-probe-art">${probeArt(skill)}</div><p class="bw-skill">${info.name}</p><h2>${text}</h2></div>
                ${scoreRow(probes[id])}
                <div class="bw-nav"><button type="button" data-back ${i ? '' : 'disabled'}>السابق</button><button type="button" data-quit>إنهاء</button></div></section>`;
            main.querySelectorAll('[data-score]').forEach(b => b.onclick = () => { probes[id] = Number(b.dataset.score); sound.soft(); if (++i < PLAN.PROBES.length) draw(); else finish(); });
            main.querySelector('[data-back]').onclick = () => { i--; draw(); };
            main.querySelector('[data-quit]').onclick = () => { save(false); home(); };
        };
        const save = full => P.saveSession({ n, probes, date: full ? new Date().toISOString() : null, minutes: Math.round((Date.now() - started) / 6e4), blocks: [] });
        const finish = () => { save(true); celebrate(n === 1 ? 'انتهى التقييم' : 'انتهت إعادة التقييم', n === PLAN.TOTAL ? report : home); };
        draw();
    }
    const probeArt = skill => ({ A: ART.card('cat'), B: ART.HAND, C: ART.BOX, D: ART.CLAP, E: ART.card('drum'), F: ART.WAVE, G: ART.card('balloon') })[skill];

    // ---- A practice session: blocks run one after another ----
    function runSession(n, { home: atHome = false } = {}) {
        const bw = P.bw(), blocks = PLAN.build(n, bw, atHome), started = Date.now(), results = [];
        let k = 0; seed = n * 7 + Date.now() % 5;
        const finishAll = early => {
            stopMic(); const minutes = Math.max(1, Math.round((Date.now() - started) / 6e4));
            if (atHome || !scoring()) P.logHome({ minutes, from: n });
            else P.saveSession({ n, date: new Date().toISOString(), minutes, blocks: results, early: !!early, by: parent() ? 'parents' : 'therapist' });
            celebrate(atHome || !scoring() ? 'أحسنت! انتهى التدريب' : `انتهت الجلسة ${ar(n)}`, home);
        };
        const nextBlock = () => {
            if (k >= blocks.length) { finishAll(false); return; }
            const b = blocks[k], done = trials => { if (b.skill && trials?.length) results.push({ skill: b.skill, game: b.game, trials }); k++; nextBlock(); };
            const head = { title: b.label, index: k, total: blocks.length, n, atHome, quit: () => finishAll(true) };
            if (b.kind === 'break') pause(b, head, done);
            else if (b.kind === 'bye') bye(head, done);
            else play(b.skill, b.trials, head, done);
        };
        nextBlock();
    }
    const bar = (i, total, title, quit) => `<header class="bw-bar"><b>${esc(title)}</b><div class="bw-steps" aria-label="الخطوة ${i + 1} من ${total}">${Array.from({ length: total }, (_, j) => `<i class="${j < i ? 'd' : j === i ? 'c' : ''}"></i>`).join('')}</div>${quit ? '<button type="button" class="bw-quit" data-end aria-label="إنهاء">إنهاء</button>' : ''}</header>`;
    const scoreRow = current => `<div class="bw-score" role="group" aria-label="تقييم المحاولة">
        <button type="button" data-score="2" class="s2${current === 2 ? ' sel' : ''}"><span>✓</span>يستطيع</button>
        <button type="button" data-score="1" class="s1${current === 1 ? ' sel' : ''}"><span>◐</span>بمساعدة</button>
        <button type="button" data-score="0" class="s0${current === 0 ? ' sel' : ''}"><span>✗</span>لم يستجب</button></div>`;
    function pause(b, head, done) {
        let left = b.mins * 60; main.innerHTML = `<section class="bw-stage">${bar(head.index, head.total, b.label, true)}
            <div class="bw-break"><div class="bw-break-art">${b.label.includes('حركة') ? ART.CLAP : ART.card('ball')}</div><h2>${b.label}</h2><p>${b.label.includes('حركة') ? 'قفز، تصفيق، ركض قصير.' : 'لعب حر مع الطفل بدون شاشة. لاحظ الإشارات والأصوات.'}</p><p class="bw-time" aria-live="off"></p></div>
            <div class="bw-nav"><button type="button" class="bw-go" data-next>متابعة</button></div></section>`;
        const t = main.querySelector('.bw-time'), tick = () => { t.textContent = `${ar(Math.floor(left / 60))}:${ar(String(left % 60).padStart(2, '0'))}`; if (left-- <= 0) { clearInterval(timer); sound.yes(); } };
        const timer = setInterval(tick, 1000); tick();
        main.querySelector('[data-next]').onclick = () => { clearInterval(timer); done(); };
        main.querySelector('[data-end]').onclick = () => { clearInterval(timer); head.quit(); };
    }
    function bye(head, done) {
        main.innerHTML = `<section class="bw-stage">${bar(head.index, head.total, 'أحسنت')}<div class="bw-bye">${ART.card('star')}<h2>أحسنت!</h2></div><div class="bw-nav"><button type="button" class="bw-go" data-next>إنهاء</button></div></section>`;
        sound.yes(); main.querySelector('[data-next]').onclick = () => done();
    }

    // ---- Games: each runs `count` trials and returns the trial scores (0/1/2) ----
    function play(skill, count, head, done) {
        const info = PLAN.SKILL[skill], scores = []; let t = 0;
        const trial = () => {
            if (t >= count) { stopMic(); done(scores); return; }
            seed++;
            main.innerHTML = `<section class="bw-stage">${bar(head.index, head.total, head.title || info.title, true)}
                <p class="bw-hint">${info.hint}</p><div class="bw-game" data-game="${info.game}"></div>
                <div class="bw-after"></div><p class="bw-count">${ar(t + 1)} / ${ar(count)}</p></section>`;
            main.querySelector('[data-end]').onclick = () => { stopMic(); if (scores.length) done(scores); else head.quit(); };
            const area = main.querySelector('.bw-game'), after = main.querySelector('.bw-after');
            // auto: the game scores itself; the adult can still change it while scoring is on.
            const ask = auto => {
                if (scoring()) { after.innerHTML = scoreRow(auto); after.querySelectorAll('[data-score]').forEach(b => b.onclick = () => { scores.push(Number(b.dataset.score)); t++; trial(); }); }
                else { after.innerHTML = '<button type="button" class="bw-go" data-next>التالي</button>'; after.querySelector('[data-next]').onclick = () => { t++; trial(); }; }
            };
            GAMES[info.game](area, ask);
        };
        trial();
    }
    const cheer = el => { sound.yes(); el.classList.add('bw-yes'); };
    const GAMES = {
        // Attention: an animal peeks out from one of three bushes; tapping it counts.
        peek(area, ask) {
            const animal = pick(ART.ANIMALS, seed), spot = pick([0, 1, 2], seed * 3);
            area.innerHTML = `<div class="bw-bushes">${[0, 1, 2].map(i => `<button type="button" class="bw-bush" data-i="${i}" aria-label="${i === spot ? ART.name(animal) : 'شجيرة'}"><span class="bw-peeker">${i === spot ? ART.card(animal) : ''}</span>${ART.BUSH}</button>`).join('')}</div>`;
            let answered = false;
            setTimeout(() => { area.querySelector(`[data-i="${spot}"]`)?.classList.add('up'); sound.pop(); }, reduce ? 0 : 700);
            area.querySelectorAll('.bw-bush').forEach(b => b.onclick = () => { if (answered) return; const ok = Number(b.dataset.i) === spot; if (ok) { answered = true; cheer(b); ask(2); } else sound.soft(); });
            ask(null);
        },
        // Responding to joint attention: the hand points at one of two pictures.
        follow(area, ask) {
            const [a, b] = [pick(ART.OBJECTS, seed), pick(ART.OBJECTS, seed + 5)], side = seed % 2;
            area.innerHTML = `<div class="bw-pair"><button type="button" class="bw-card" data-i="0" aria-label="${ART.name(a)}">${ART.card(a)}</button><div class="bw-pointer s${side}">${ART.HAND}</div><button type="button" class="bw-card" data-i="1" aria-label="${ART.name(b)}">${ART.card(b)}</button></div>`;
            let tries = 0;
            area.querySelectorAll('.bw-card').forEach(c => c.onclick = () => { if (area.dataset.done) return; tries++; if (Number(c.dataset.i) === side) { area.dataset.done = 1; cheer(c); ask(tries === 1 ? 2 : 1); } else { sound.soft(); c.classList.add('bw-no'); setTimeout(() => c.classList.remove('bw-no'), 400); } });
            ask(null);
        },
        // Starting joint attention: a surprise box opens; the adult watches for showing, pointing or looking.
        box(area, ask) {
            const toy = pick(ART.OBJECTS, seed);
            area.innerHTML = `<button type="button" class="bw-box" aria-label="افتح الصندوق"><span class="bw-box-toy">${ART.card(toy)}</span><span class="bw-box-lid">${ART.BOX}</span></button>`;
            const box = area.querySelector('.bw-box'); box.onclick = () => { if (box.classList.contains('open')) return; box.classList.add('open'); sound.pop(); };
            ask(null);
        },
        // Imitation: the card shows an action or a sound to copy.
        copy(area, ask) {
            const models = [['صفّق', ART.CLAP], ['اضرب الطبل', ART.card('drum')], ['لوّح باي', ART.WAVE], ['قل «با با»', ART.card('ball')], ['قل «آآآ»', ART.card('balloon')], ['قل «موو»', ART.card('bear')]];
            const [label, art] = pick(models, seed);
            area.innerHTML = `<div class="bw-model">${art}<p>${label}</p></div>`; area.querySelector('.bw-model').onclick = () => sound.pop();
            ask(null);
        },
        // Turn-taking: the frog plays the drum, then it is the child's turn. Tapping on the frog's turn is too early.
        turns(area, ask) {
            area.innerHTML = `<div class="bw-turns"><div class="bw-frog">${ART.card('frog')}</div><button type="button" class="bw-drum" aria-label="الطبل">${ART.card('drum')}</button><p class="bw-turn-label">دوري</p></div>`;
            const drum = area.querySelector('.bw-drum'), label = area.querySelector('.bw-turn-label'), frog = area.querySelector('.bw-frog');
            let mine = false, early = false, timer;
            frog.classList.add('hit'); sound.drum(); setTimeout(() => sound.drum(), 350);
            timer = setTimeout(() => { mine = true; frog.classList.remove('hit'); label.textContent = 'دورك'; area.classList.add('your-turn'); }, reduce ? 300 : 1500);
            drum.onclick = () => { sound.drum(); if (!mine) { early = true; return; } if (area.dataset.done) return; area.dataset.done = 1; clearTimeout(timer); cheer(drum); ask(early ? 1 : 2); };
            ask(null);
        },
        // Gestures: the card shows the gesture as a model (bye, give me, no).
        gesture(area, ask) {
            const [label, art] = pick([['باي', ART.WAVE], ['أعطني', ART.GIVE], ['لا', ART.NO], ['صفّق', ART.CLAP]], seed);
            area.innerHTML = `<div class="bw-model g">${art}<p>${label}</p></div>`;
            ask(null);
        },
        // Sounds: the microphone makes the balloon grow with any voice; holding the balloon works without a microphone.
        voice(area, ask) {
            area.innerHTML = `<button type="button" class="bw-balloon" aria-label="البالون"><span>${ART.card('balloon')}</span></button><p class="bw-mic">اسمح بالميكروفون، أو اضغط مطولاً على البالون.</p>`;
            const balloon = area.querySelector('.bw-balloon span'); let size = 1, holding = false, peaked = false;
            const grow = level => { size = Math.min(2.1, Math.max(1, size * .96 + level * .12)); balloon.style.transform = `scale(${size.toFixed(2)})`; if (size > 1.8 && !peaked) { peaked = true; cheer(area); } };
            const b = area.querySelector('.bw-balloon'); b.onpointerdown = () => { holding = true; }; b.onpointerup = b.onpointerleave = () => { holding = false; };
            startMic(level => grow(holding ? 1 : level)).then(ok => { area.querySelector('.bw-mic').textContent = ok ? 'أي صوت يكبّر البالون.' : 'اضغط مطولاً على البالون.'; });
            const hold = setInterval(() => { if (!area.isConnected) { clearInterval(hold); return; } if (holding && !mic) grow(1); }, 80);
            ask(null);
        }
    };
    // ---- Microphone level (no recording is kept) ----
    let mic = null;
    async function startMic(onLevel) {
        stopMic();
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            audio ||= new (window.AudioContext || window.webkitAudioContext)(); await audio.resume();
            const src = audio.createMediaStreamSource(stream), an = audio.createAnalyser(); an.fftSize = 512; src.connect(an);
            const data = new Uint8Array(an.fftSize); mic = { stream, raf: 0 };
            const loop = () => { an.getByteTimeDomainData(data); let sum = 0; for (const v of data) sum += (v - 128) ** 2; const rms = Math.sqrt(sum / data.length) / 128; onLevel(Math.min(1, Math.max(0, (rms - .02) * 8))); mic.raf = requestAnimationFrame(loop); };
            loop(); return true;
        } catch { mic = null; return false; }
    }
    function stopMic() { if (!mic) return; cancelAnimationFrame(mic.raf); mic.stream.getTracks().forEach(t => t.stop()); mic = null; }

    // ---- Free games (footer «الألعاب»): any skill's game, five turns ----
    function games() {
        if (!P.active()) { openAccounts(); return; }
        stopMic(); document.body.dataset.view = 'games'; const started = Date.now();
        main.innerHTML = `<section class="bw-games"><h1>الألعاب</h1><div class="bw-tiles">${PLAN.ORDER.map(s => `<button type="button" data-skill="${s}"><span>${probeArt(s)}</span><b>${PLAN.SKILL[s].title}</b></button>`).join('')}</div></section>`;
        main.querySelectorAll('[data-skill]').forEach(b => b.onclick = () => play(b.dataset.skill, 5, { title: PLAN.SKILL[b.dataset.skill].title, index: 0, total: 1, quit: games }, trials => {
            const minutes = Math.max(1, Math.round((Date.now() - started) / 6e4));
            if (scoring() && trials.length) P.saveSession({ n: 'free-' + Date.now(), home: true, date: new Date().toISOString(), minutes, blocks: [{ skill: b.dataset.skill, game: PLAN.SKILL[b.dataset.skill].game, trials }] });
            else P.logHome({ minutes, from: 'games' });
            celebrate('أحسنت!', games);
        }));
    }

    // ---- Report (therapist): before/after per skill, sessions, home practice ----
    function report() {
        if (!P.active()) return;
        const bw = P.bw(), child = P.active(), first = bw.sessions?.[1]?.probes, last = bw.sessions?.[PLAN.TOTAL]?.probes, now = PLAN.skillScores(bw);
        const homeMin = (bw.home || []).reduce((a, h) => a + (h.minutes || 0), 0);
        const rows = PLAN.ORDER.map(s => { const before = PLAN.probeScore(first, s), after = last ? PLAN.probeScore(last, s) : now[s] ?? null;
            const ok = (after ?? 0) >= 80, tag = after == null ? 'لم يُقيّم' : ok ? (last ? 'تحقق' : 'فوق ٨٠٪') : 'قيد العمل';
            return `<div class="bw-row"><div class="bw-row-head"><span>${PLAN.SKILL[s].name}</span><span class="tag ${after == null ? '' : ok ? 'g' : 'r'}">${tag}</span></div>
                <div class="bw-bars"><i class="b" style="width:${before ?? 0}%"></i><i class="a" style="width:${after ?? 0}%"></i></div>
                <small>الجلسة ١: <b>${before == null ? '—' : ar(before) + '٪'}</b> · ${last ? 'الجلسة ١٦' : 'الآن'}: <b>${after == null ? '—' : ar(after) + '٪'}</b></small></div>`; }).join('');
        const d = document.createElement('dialog'); d.className = 'bw-report'; d.dir = 'rtl';
        d.innerHTML = `<header><h2>${esc(child.name)}</h2><button type="button" data-close aria-label="إغلاق">×</button></header>
            <p class="bw-sum">الجلسات: <b>${ar(PLAN.done(bw))} من ${ar(PLAN.TOTAL)}</b> · تدريب البيت: <b>${ar(homeMin)} د</b></p>
            <p class="bw-legend2"><span class="b">الجلسة ١</span><span class="a">${last ? 'الجلسة ١٦' : 'الآن'}</span></p>${rows}
            <p class="bw-rule">التحقق: ٨٠٪ أو أكثر.</p><button type="button" class="bw-go" data-plan>خطة التدخل</button>`;
        d.querySelector('[data-close]').onclick = () => d.close();
        d.querySelector('[data-plan]').onclick = () => { d.close(); window.InterventionPlan?.open(); };
        // 2026-12-01: goals achieved, day-by-day chart and day log with who ran each session (report-extras.js).
        if (window.ReportExtras) { const sessions = Object.values(bw.sessions || {}).filter(x => x?.date && !x.skipped).map(x => ({ date: x.date, source: 'session', kind: 'assessment', by: x.by, records: (x.blocks || []).flatMap(b => (b.trials || []).map((t, i) => ({ key: b.skill + i, domain: 'skills', correct: Number(t) || 0, total: 2 }))) }));
            const box = document.createElement('div'); box.className = 'rx-wrap'; box.append(...window.ReportExtras.sections({ sessions, names: { session: 'جلسة' }, unit: ['محاولة', 'محاولات'], goals: scoring() ? window.InterventionGoals : null, progress: scoring() ? window.InterventionGoals?.APP?.progress?.() : null, domains: { skills: { label: 'المهارات', color: '#0ea5e9' } } }));
            d.querySelector('.bw-rule').before(box); }
        d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
    }

    // ---- Small shared screens ----
    function celebrate(text, then) {
        main.innerHTML = `<section class="bw-stage"><div class="bw-bye">${ART.card('star')}<h2>${esc(text)}</h2></div><div class="bw-nav"><button type="button" class="bw-go" data-next>متابعة</button></div></section>`;
        sound.yes(); main.querySelector('[data-next]').onclick = then;
    }
    function toast(text) { const t = $('#bw-toast'); t.textContent = text; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2600); }

    // ---- Child accounts window (shared accounts.js) ----
    const dialog = $('#bw-child-dialog'), nameInput = $('#bw-child-name');
    async function openAccounts() {
        if (dialog.open) return;
        if ((P.active() || P.children().length) && window.ChildAccountGate && !await window.ChildAccountGate.request()) return;
        nameInput.value = ''; dialog.querySelector('[data-close]').hidden = !P.active();
        const host = $('#bw-saved-children');
        const draw = () => window.SuiteAccounts.render(host, P.children(), child => { const b = document.createElement('button'); b.type = 'button'; b.textContent = child.name; b.onclick = () => enter(child.name); return window.SuiteAccounts.row(child, b, []); });
        draw(); dialog.showModal();
    }
    function enter(name) { if (!String(name).trim() || !P.signIn(name)) return; dialog.close(); header(); home(); }
    dialog.querySelector('form').onsubmit = e => { e.preventDefault(); enter(nameInput.value); };
    dialog.querySelector('[data-close]').onclick = () => dialog.close();
    function header() { const c = P.active(); $('#bw-head-child').innerHTML = c ? `${avatar(c)}<span>${esc(c.name)}</span>` : ''; }

    $('#bw-accounts').onclick = openAccounts;
    $('#bw-report').onclick = report;
    $('#bw-games').onclick = games;
    $('#bw-home').onclick = home;
    window.addEventListener('voc-therapist-change', () => { if (document.body.dataset.view === 'home') home(); });
    window.addEventListener('bw-storage-error', () => toast('تعذّر الحفظ على الجهاز. تحقق من مساحة التخزين.'));
    window.BWApp = { home, games, report, openAccounts };
    const start = () => { header(); home(); if (!P.active() && !parent() && document.querySelector('.speech-entry') == null) openAccounts(); };
    if (window.SuiteAccounts) start(); else window.addEventListener('DOMContentLoaded', start, { once: true });
})();
