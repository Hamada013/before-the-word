/* Goal bank for «قبل الكلمة» / Before Words, in the same shape as the other apps. The clinic boards load this file on its own, so
 * it needs no other script. Eight stations of communication before words; one short-term goal for each station. Arabic and English
 * keep their own plan and progress (the English ids start with «en-»): inside the app only the goals of the chosen language are in
 * the bank, on the clinic boards both are.
 * Evidence, said plainly: waiting for the child, following their lead and answering at once help early communication, with a small
 * to medium effect that is strongest in the practised situations (McDaniel and others, 2022). One official review found no clear
 * effect of milieu teaching for preschool children with disabilities (What Works Clearinghouse, 2012). No source gives an exact
 * number of waiting seconds or a rate that means «ready for words». 80% is the user's own criterion, and the order of the stations
 * is a clinical decision. */
((root) => {
    'use strict';
    const LANG = root.AppLang?.lang || null, both = !LANG, L = (ar, en) => LANG === 'en' ? en : ar;
    const APP = { id: 'bw', name: 'قبل الكلمة', therapistKey: 'before-word-therapist', suggested: ['#f1f8fc', '#bcd8ea', '#0b6fae'], rule: 'كل أيام المحطة فوق 80%', progress: () => root.BeforeProgress, font: '"Baloo Bhaijaan 2"', pdfLibrary: 'assets/vendor/jspdf.umd.min.js' };
    const SOURCES = {
        'mcdaniel-2022': { label: 'McDaniel, J., Brady, N. C., & Warren, S. F. (2022). Effectiveness of responsivity intervention strategies on prelinguistic and language outcomes for children with autism spectrum disorder: a systematic review and meta-analysis. Journal of Autism and Developmental Disorders.', url: 'https://link.springer.com/article/10.1007/s10803-021-05331-y', note: '33 controlled trials, small to medium effect (g = 0.36), stronger in the practised situations. Read as an abstract.' },
        'fey-2013': { label: 'Fey, M. E., et al. (2013). Effects of dose frequency of milieu communication teaching.', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3733661/', note: 'How much teaching of early communication a child needs. Read as an extract.' },
        'wwc-2012': { label: 'What Works Clearinghouse (2012). Milieu teaching: intervention report.', url: 'https://ies.ed.gov/ncee/wwc/Docs/InterventionReports/wwc_milieu_042412.pdf', note: 'No clear effect found for preschool children with disabilities: the evidence is not one-sided.' },
        'first-words': { label: 'FIRST WORDS Project: 16 gestures by 16 months.', url: 'https://www.readingrockets.org/article/baby-and-toddler-milestones-16-gestures-16-months', note: 'Give, show, wave, point and other gestures month by month; they may differ by culture.' },
        'cdc': { label: 'CDC: Learn the Signs. Act Early. Milestones.', url: 'https://www.cdc.gov/act-early/milestones', note: 'Waves bye-bye at 12 months, claps at 15 months, points to show at 18 months.' },
        'asha-lle': { label: 'ASHA Practice Portal: Late Language Emergence', url: 'https://www.asha.org/practice-portal/clinical-topics/late-language-emergence/', note: 'Communication before words is part of assessing and treating late talkers.' },
        'kasari-2006': { label: 'Kasari, C., Freeman, S., & Paparella, T. (2006). Joint attention and symbolic play in young children with autism. Journal of Child Psychology and Psychiatry, 47(6), 611–620.', url: 'https://doi.org/10.1111/j.1469-7610.2005.01567.x', note: 'Practice of joint attention increased answering it and starting it.' },
        'ingersoll-2006': { label: 'Ingersoll, B., & Schreibman, L. (2006). Teaching reciprocal imitation skills to young children with autism. Journal of Autism and Developmental Disorders, 36(4), 487–505.', url: 'https://doi.org/10.1007/s10803-006-0089-y', note: 'Imitation can be taught in play; it begins with the adult copying the child.' }
    };
    // [id, Arabic name, English name, days]
    const ROWS = [['look', 'ننظر لبعض', 'Look at me', 3], ['ask', 'أطلب', 'I ask', 3], ['copy', 'أقلّد', 'I copy', 3], ['turns', 'دوري ودورك', 'My turn, your turn', 3], ['point', 'أتبع الإشارة', 'I follow your finger', 3], ['sign', 'إشاراتي', 'My gestures', 3], ['show', 'شوفوا معي', 'Look with me', 3], ['say', 'صوتي', 'My voice', 3]];
    const STATIONS = ROWS.map(r => [r[0], L(r[1], r[2])]), daysOf = id => ROWS.find(r => r[0] === id)[3];
    const TEXT = {
        look: ['ينظر إلى وجه من يناديه أو يلعب معه.', 'Looks at the face of the person who calls or plays.'], ask: ['يطلب شيئاً بنظرة أو بيده أو بصوته.', 'Asks for something with a look, a hand or a sound.'], copy: ['يقلّد حركة يراها.', 'Copies an action.'], turns: ['ينتظر دوره ثم يأخذه.', 'Waits for a turn, then takes it.'],
        point: ['ينظر إلى ما يشير إليه الكبير.', 'Looks where the grown-up points.'], sign: ['يستعمل إشارات: باي، هات، لا، تعال.', 'Uses gestures: bye, give me, no, come.'], show: ['يُري شيئاً أعجبه، فقط ليشارك.', 'Shows something nice, only to share it.'], say: ['يُصدر صوتاً ليلعب أو يطلب.', 'Uses the voice to play or to ask.']
    };
    const bank = lang => {
        const en = lang === 'en', pre = en ? 'en-' : '', w = (a, b) => en ? b : a, st = id => { const r = ROWS.find(x => x[0] === id); return { id: pre + id, text: TEXT[id][en ? 1 : 0], where: en ? 'Stop: ' + r[2] : 'محطة ' + r[1] }; }, out = (id, a, b) => ({ id: pre + id, text: w(a, b), where: w('خارج التطبيق · يقيّمه المعالج', 'Outside the app · the therapist rates it') }), tag = both && en ? 'English: ' : '';
        return [
            { id: pre + 'together', title: tag + w('اللعب معاً', 'Playing together'), text: w('ينتبه الطفل إلى من يلعب معه، ويأخذ دوره ويقلّد.', 'The child notices the person who plays, takes turns and copies.'), sources: ['mcdaniel-2022', 'ingersoll-2006', 'asha-lle'], short: ['look', 'copy', 'turns'].map(st) },
            { id: pre + 'request', title: tag + w('الطلب', 'Asking'), text: w('يطلب الطفل ما يريد بنظرة أو إشارة أو صوت.', 'The child asks with a look, a gesture or a sound.'), sources: ['mcdaniel-2022', 'fey-2013', 'wwc-2012', 'first-words', 'cdc'], short: ['ask', 'sign', 'say'].map(st) },
            { id: pre + 'share', title: tag + w('المشاركة', 'Sharing'), text: w('ينظر الطفل مع الكبير إلى الشيء نفسه، ويُريه ما أعجبه.', 'The child looks at the same thing with the grown-up, and shows what is nice.'), sources: ['kasari-2006', 'first-words', 'cdc'], short: ['point', 'show'].map(st) },
            { id: pre + 'daily', title: tag + w('الحياة اليومية', 'Every day'), text: w('يتواصل الطفل في البيت ومع الناس كما يتواصل في اللعبة.', 'The child communicates at home and with others as in the games.'), sources: ['mcdaniel-2022', 'asha-lle'], short: [
                out('daily-home', 'يستعمل المهارة في البيت ومع أشخاص مختلفين (حسب الأهل).', 'Uses the skill at home and with different people (reported by the family).'), out('daily-mix', 'يجمع نظرة مع إشارة أو صوت.', 'Puts a look together with a gesture or a sound.'), out('daily-keep', 'يحتفظ بالمهارة بعد أسبوعين بدون تدريب.', 'Keeps the skill after two weeks without practice.')] }
        ];
    };
    const GOALS = both ? [...bank('ar'), ...bank('en')] : bank(LANG), P0 = LANG === 'en' ? 'en-' : '';
    const PLANS = [
        { id: 'P1', title: L('بداية', 'Beginning'), text: L('النظر والطلب والتقليد', 'Looking, asking, copying'), goals: ['look', 'ask', 'copy'] },
        { id: 'P2', title: L('متوسط', 'Intermediate'), text: L('الدور واتباع الإشارة والإشارات', 'Turns, following a point, gestures'), goals: ['turns', 'point', 'sign'] },
        { id: 'P3', title: L('متقدم', 'Advanced'), text: L('المشاركة والصوت', 'Sharing and the voice'), goals: ['show', 'say'] }
    ].map(p => ({ ...p, goals: p.goals.map(id => P0 + id) }));
    const LEVELS = [20, 40, 60, 80], ACHIEVED = 80, byId = new Map(GOALS.flatMap(goal => goal.short.map(item => [item.id, { ...item, long: goal }])));

    // ---- Before 2027 the app had 16 sessions, seven skills (A to G) and goals S1.1 to S7.3: its goals and answers live on ----
    const SKILL = { A: 'look', B: 'point', C: 'show', D: 'copy', E: 'turns', F: 'sign', G: 'say' }, OLD = Object.fromEntries('ABCDEFG'.split('').flatMap((k, i) => [[`S${i + 1}.1`, SKILL[k]], [`S${i + 1}.2`, SKILL[k]], [`S${i + 1}.3`, 'daily-home']])), NEW = new Set([1, 2, 3, 4, 5, 6, 7].map(i => `S${i}.1`)); // NEW: «with help» is a near goal, not the same one, so its mark starts again
    /** Old goal ids become the new ones. Two old goals that are one now: it is achieved only when both were. */
    function migrate(goals) {
        if (!Array.isArray(goals)) return { goals: [], changed: false }; const out = []; let changed = false;
        for (const goal of goals) {
            if (!goal?.id) { out.push(goal); continue; } if (NEW.has(goal.id)) { changed = true; if (!goals.some(g => g?.id !== goal.id && !NEW.has(g?.id) && (OLD[g?.id] || g?.id) === OLD[goal.id]) && !out.some(g => g?.id === OLD[goal.id])) out.push({ id: OLD[goal.id], rating: null, history: [], added: goal.added }); continue; } const id = OLD[goal.id] || goal.id, same = out.find(g => g?.id === id); if (id !== goal.id || same) changed = true; if (!same) { out.push(id === goal.id ? goal : { ...goal, id }); continue; }
            if (!goal.achieved || !same.achieved) delete same.achieved; else if (String(goal.achieved) > String(same.achieved)) same.achieved = goal.achieved;
            same.rating = same.rating == null || goal.rating == null ? null : Math.min(same.rating, goal.rating); same.history = [...(same.history || []), ...(goal.history || [])].sort((a, b) => String(a.date).localeCompare(String(b.date)));
        }
        return { goals: out, changed };
    }
    /** Every session of the child, oldest first, in one shape; inside the app only those of its language.
     *  Session: { id, date, mode: road | practice | test | count | old, by, lang, day, done, records }; count: { eye, hand, voice, mix }, sec.
     *  Record: { s: station, g: game, k: how the child did it (eye, hand, voice…), v: 2 alone | 1 with help | 0 not yet, late: 1 after the model }. */
    function sessions(child) {
        const own = child?.bw || {}, old = [];
        for (const [n, s] of Object.entries(own.sessions || {})) {
            if (!s?.date || s.skipped) continue; const test = !!s.probes, records = test ? Object.entries(s.probes).map(([id, v]) => ({ s: id === 'F2' ? 'ask' : SKILL[id[0]], g: 'test', q: id, v })) : (s.blocks || []).flatMap(b => b.skill ? (b.trials || []).map(v => ({ s: SKILL[b.skill], g: 'old', v })) : []);
            if (records.length) old.push({ id: 'old-' + n, date: s.date, mode: test ? 'test' : 'old', by: s.by || (s.home ? 'parents' : 'therapist'), old: true, free: !!s.home, records });
        }
        for (const [n, c] of Object.entries(own.checks || {})) if (c?.date && c.probes) old.push({ id: 'check-' + n, date: c.date, mode: 'test', by: 'therapist', old: true, records: Object.entries(c.probes).map(([id, v]) => ({ s: id === 'F2' ? 'ask' : SKILL[id[0]], g: 'test', q: id, v })) });
        return [...old, ...(own.app?.sessions || []).filter(s => s?.date && (s.records?.length || s.count))].filter(s => both || (s.lang === 'en') === (LANG === 'en')).sort((a, b) => String(a.date).localeCompare(String(b.date)));
    }

    // ---- Estimates: alone is a whole point, with help a half. One session gives each station it practised 0-100, or nothing with fewer than three answers ----
    const FEWEST = 3, points = list => Math.round(list.reduce((sum, r) => sum + r.v, 0) / (list.length * 2) * 100), rate = list => list.length >= FEWEST ? points(list) : null, marked = s => (s.records || []).filter(r => r.v != null);
    const MEASURES = Object.fromEntries((both ? ['ar', 'en'] : [LANG]).flatMap(lang => ROWS.map(([id]) => [(lang === 'en' ? 'en-' : '') + id, s => !s.free && (s.lang === 'en') === (lang === 'en') ? rate(marked(s).filter(r => r.s === id)) : null])));
    /** The days of the course the child passed: a finished day with 80% or more. day id -> date (English days: en-<id>). */
    function passed(list) { const out = {}; for (const s of list) if (s.day && s.done && !s.old && rate(marked(s)) >= ACHIEVED) out[(s.lang === 'en' ? 'en-' : '') + s.day] ||= s.date; return out; }
    /** Each session moves the estimate halfway toward that session's score. A goal is achieved when every day of its station is passed. */
    function estimate(child) {
        const out = {}, list = sessions(child), days = passed(list);
        for (const session of list) for (const [id, measure] of Object.entries(MEASURES)) {
            const score = measure(session); if (score == null) continue; const goal = out[id] ||= { percent: null, sessions: 0, achieved: null, history: [] };
            goal.percent = goal.percent == null ? score : Math.round((goal.percent + score) / 2); goal.sessions++; goal.last = session.date; goal.history.push({ date: session.date, score, percent: goal.percent });
        }
        for (const id in out) { const mine = Object.keys(days).filter(d => d.replace(/-\d+$/, '') === id); if (mine.length >= daysOf(id.replace(/^en-/, ''))) out[id].achieved = mine.map(d => days[d]).sort().at(-1); }
        return out;
    }
    /** After an achieved goal, the next one of the same long-term goal that is not in the plan yet. */
    function suggest(planIds, achievedIds, limit = 4) {
        const inPlan = new Set(planIds), done = new Set(achievedIds);
        return GOALS.flatMap(goal => { const ids = goal.short.map(item => item.id), next = ids.some(id => done.has(id)) && ids.find(id => !inPlan.has(id)); return next ? [next] : []; }).slice(0, limit);
    }
    const api = { APP, SOURCES, STATIONS, ROWS, GOALS, PLANS, FEWEST, LEVELS, ACHIEVED, MEASURES, points, migrate, sessions, passed, estimate, suggest, short: id => byId.get(id) || null };
    if (typeof module !== 'undefined') module.exports = api;
    root.InterventionGoals = api;
})(globalThis);
