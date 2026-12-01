/* «قبل الكلمة»: the 16-session program, the seven skills, their games and the assessment probes. No interface code. */
((root) => {
    'use strict';
    const TOTAL = 16;
    const SKILL = {
        A: { name: 'الانتباه', game: 'peek', title: 'أين الحيوان؟', hint: 'اضغط على الحيوان عندما يظهر.' },
        B: { name: 'اتباع الإشارة', game: 'follow', title: 'انظر إلى هنا', hint: 'اليد تشير إلى صورة. اضغط على الصورة نفسها.' },
        C: { name: 'المشاركة', game: 'box', title: 'صندوق المفاجأة', hint: 'افتح الصندوق. هل يُريك الطفل اللعبة أو يشير إليها أو ينظر إليك؟' },
        D: { name: 'التقليد', game: 'copy', title: 'قلّدني', hint: 'قم بالحركة أمام الطفل، وانتظر أن يقلّدها.' },
        E: { name: 'تبادل الأدوار', game: 'turns', title: 'دوري ودورك', hint: 'الضفدع يضرب الطبل، ثم دور الطفل.' },
        F: { name: 'الإشارات', game: 'gesture', title: 'باي، أعطني، لا', hint: 'أظهر الإشارة وشجّع الطفل عليها.' },
        G: { name: 'الأصوات', game: 'voice', title: 'نفخ البالون', hint: 'أي صوت من الطفل يكبّر البالون.' }
    };
    const ORDER = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
    // Two probes per skill, rated ✓ (2) ◐ (1) ✗ (0) by the therapist in sessions 1 and 16.
    const PROBES = [
        ['A1', 'A', 'ينظر إلى وجهك عندما تناديه باسمه.'], ['A2', 'A', 'يتابع بعينيه لعبة تتحرك أمامه.'],
        ['B1', 'B', 'ينظر إلى ما تشير إليه.'], ['B2', 'B', 'ينظر إلى ما تنظر إليه.'],
        ['C1', 'C', 'يُريك لعبة ليشاركك بها.'], ['C2', 'C', 'يشير إلى شيء ثم ينظر إليك.'],
        ['D1', 'D', 'يقلّد حركة: تصفيق أو ضرب على الطاولة.'], ['D2', 'D', 'يقلّد صوتاً: «با» أو «آآ».'],
        ['E1', 'E', 'ينتظر دوره في لعبة الكرة.'], ['E2', 'E', 'يأخذ ثلاثة أدوار متتالية.'],
        ['F1', 'F', 'يلوّح «باي».'], ['F2', 'F', 'يمدّ يده أو يشير ليطلب.'],
        ['G1', 'G', 'يناغي أو يُصدر أصواتاً في اللعب.'], ['G2', 'G', 'يُصدر صوتاً ليطلب شيئاً.']
    ];
    // Weekly focus: sessions 2–4, 5–8, 9–12, 13–15 (the plan the therapist approved).
    const FOCUS = n => n <= 4 ? ['A', 'B'] : n <= 8 ? ['D', 'F'] : n <= 12 ? ['E', 'C'] : ['G', null];
    const isAssessment = n => n === 1 || n === TOTAL;
    // 2026-12-01 (suite model): after every 4 practice sessions the therapist rates the probes of the skills of those
    // weeks (before sessions 6, 10, 14). A skill rated ◐ or ✗ there comes back as the focus of the next session («نعيد»).
    const CHECK_AT = [6, 10, 14];
    const checkSkills = n => [...new Set([n - 4, n - 3, n - 2, n - 1].flatMap(FOCUS).filter(Boolean))];
    const checkProbes = n => PROBES.filter(p => checkSkills(n).includes(p[1]));
    const repeatSkills = (bw, n) => { const probes = bw.checks?.[n]?.probes || {}; return ORDER.filter(sk => PROBES.some(p => p[1] === sk && probes[p[0]] != null && probes[p[0]] < 2)); };

    /** Average score (0–100) per skill across finished practice sessions, or the probes when no practice yet. */
    function skillScores(bw) {
        const out = {};
        for (const s of Object.values(bw.sessions || {})) for (const b of s.blocks || []) {
            if (!b.skill || !b.trials?.length) continue;
            (out[b.skill] ||= []).push(...b.trials);
        }
        const probes = { ...(bw.sessions?.[1]?.probes || {}), ...Object.assign({}, ...Object.values(bw.checks || {}).map(c => c.probes || {})) };
        for (const [id, skill] of PROBES) if (!out[skill] && probes[id] != null) (out[skill] ||= []).push(probes[id]);
        return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, Math.round(v.reduce((a, x) => a + x, 0) / (v.length * 2) * 100)]));
    }
    const probeScore = (probes, skill) => { const v = PROBES.filter(p => p[1] === skill && probes?.[p[0]] != null).map(p => probes[p[0]]); return v.length ? Math.round(v.reduce((a, x) => a + x, 0) / (v.length * 2) * 100) : null; };
    const mastered = (scores, skill) => (scores[skill] ?? 0) >= 80;
    const weakest = (scores, not = []) => ORDER.filter(s => !not.includes(s)).sort((a, b) => (scores[a] ?? 0) - (scores[b] ?? 0))[0];

    /** The blocks of one 30-minute practice session. Mastered focus skills give way to the weakest skill. */
    function build(n, bw, short = false) {
        const scores = skillScores(bw);
        let [f1, f2] = FOCUS(n);
        if (mastered(scores, f1)) f1 = weakest(scores, [f2]);
        if (!f2 || mastered(scores, f2)) f2 = weakest(scores, [f1]);
        const again = repeatSkills(bw, n); if (again.length) { f1 = again[0]; if (again[1]) f2 = again[1]; }
        const review = weakest(scores, [f1, f2, 'E']);
        const block = (kind, skill, trials, mins, label) => ({ kind, skill, game: skill ? SKILL[skill].game : kind, trials, mins, label: label || (skill ? SKILL[skill].title : '') });
        if (short) return [block('game', 'A', 2, 2), block('game', f1, 4, 4), block('game', 'E', 3, 3), block('bye', null, 0, 1, 'أحسنت')];
        return [
            block('game', 'A', 3, 3, 'تحية وانتباه'),
            block('game', f1, 5, 5, again.includes(f1) ? `نعيد · ${SKILL[f1].title}` : ''),
            block('break', null, 0, 3, 'استراحة لعب'),
            block('game', f2, 5, 5),
            block('game', 'E', 4, 4),
            block('break', null, 0, 3, 'استراحة حركة'),
            block('game', review, 3, 4, 'مراجعة'),
            block('bye', null, 0, 3, 'أحسنت')
        ];
    }
    /** The next session to open: the first one not finished. */
    function next(bw) { for (let n = 1; n <= TOTAL; n++) if (!bw.sessions?.[n]?.date) return n; return TOTAL; }
    const done = bw => Array.from({ length: TOTAL }, (_, i) => bw.sessions?.[i + 1]?.date).filter(Boolean).length;

    root.BWPlan = { TOTAL, SKILL, ORDER, PROBES, FOCUS, CHECK_AT, checkProbes, repeatSkills, isAssessment, build, next, done, skillScores, probeScore };
    if (typeof module !== 'undefined') module.exports = root.BWPlan;
})(globalThis);
