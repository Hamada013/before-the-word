/* Goal bank for «قبل الكلمة» (prelinguistic skills). Seven long-term goals, one per skill the app practises;
 * each has short, plain short-term goals. Percentages come from the session scores (✓ = 2, ◐ = 1, ✗ = 0, or the
 * game's own automatic score). 80% is the user's achievement criterion, not a published norm. */
((root) => {
    'use strict';
    const APP = { id: 'bw', name: 'قبل الكلمة', therapistKey: 'before-word-therapist', unlocksLevels: false, progress: () => root.BWProgress };
    const SOURCES = {
        'asha-lle': {
            label: 'ASHA Practice Portal: Late Language Emergence',
            url: 'https://www.asha.org/practice-portal/clinical-topics/late-language-emergence/',
            note: 'Prelinguistic communication (gestures, joint attention, babbling) is part of assessing and treating late talkers.'
        },
        'asha-asd': {
            label: 'ASHA Practice Portal: Autism',
            url: 'https://www.asha.org/practice-portal/clinical-topics/autism/',
            note: 'Joint attention, imitation and social communication are core intervention targets for young children.'
        },
        'yoder-warren-2002': {
            label: 'Yoder, P. J., & Warren, S. F. (2002). Effects of prelinguistic milieu teaching and parent responsivity education on dyads involving children with intellectual disabilities. Journal of Speech, Language, and Hearing Research, 45, 1297–1310.',
            url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Yoder+Warren+2002+prelinguistic+milieu+teaching+parent+responsivity',
            note: 'Prelinguistic Milieu Teaching targets gestures, vocalisations and eye gaze used to communicate.'
        },
        'kasari-2006': {
            label: 'Kasari, C., Freeman, S., & Paparella, T. (2006). Joint attention and symbolic play in young children with autism: a randomized controlled intervention study. Journal of Child Psychology and Psychiatry, 47(6), 611–620.',
            url: 'https://doi.org/10.1111/j.1469-7610.2005.01567.x',
            note: 'Targeted joint attention practice increased responding to and starting joint attention.'
        },
        'ingersoll-2006': {
            label: 'Ingersoll, B., & Schreibman, L. (2006). Teaching reciprocal imitation skills to young children with autism using a naturalistic behavioral approach. Journal of Autism and Developmental Disorders, 36(4), 487–505.',
            url: 'https://doi.org/10.1007/s10803-006-0089-y',
            note: 'Imitation of actions with objects and gestures can be taught in play and carries over to new settings.'
        }
    };
    // Each skill: .1 with help (◐ or ✓ counts), .2 alone (only ✓ counts), .3 in daily life (therapist rating).
    const SKILLS = [
        ['A', 'الانتباه والتواصل البصري', 'ينظر الطفل إلى الوجه أو اللعبة ويبقى منتبهاً.', 'ينظر إلى الوجه أو اللعبة', ['asha-lle', 'asha-asd']],
        ['B', 'الاستجابة للانتباه المشترك', 'يتبع الطفل إشارة الكبير أو نظرته.', 'يتبع الإشارة إلى الصورة', ['kasari-2006', 'asha-asd']],
        ['C', 'المبادرة بالانتباه المشترك', 'يُري الطفل الكبيرَ شيئاً أو يشير إليه ليشاركه.', 'يُري أو يشير ليشارك', ['kasari-2006', 'asha-asd']],
        ['D', 'التقليد', 'يقلّد الطفل حركة أو صوتاً.', 'يقلّد الحركة أو الصوت', ['ingersoll-2006', 'asha-asd']],
        ['E', 'تبادل الأدوار', 'ينتظر الطفل دوره ثم يأخذه.', 'ينتظر دوره ويأخذه', ['asha-lle', 'yoder-warren-2002']],
        ['F', 'الإشارات والإيماءات', 'يستعمل الطفل الإشارة: باي، أعطني، لا.', 'يستعمل الإشارة', ['yoder-warren-2002', 'asha-lle']],
        ['G', 'الأصوات والقصد', 'يُصدر الطفل صوتاً ليطلب أو ليشارك.', 'يُصدر صوتاً بقصد', ['yoder-warren-2002', 'asha-lle']]
    ];
    const GOALS = SKILLS.map(([id, title, text, act, sources], i) => ({
        id: 'L' + (i + 1), skill: id, title, text, sources,
        short: [
            { id: `S${i + 1}.1`, text: `${act} بمساعدة.`, where: 'الجلسات · ✓ أو ◐' },
            { id: `S${i + 1}.2`, text: `${act} وحده.`, where: 'الجلسات · ✓ فقط' },
            { id: `S${i + 1}.3`, text: `${act} في البيت ومع أشخاص مختلفين.`, where: 'تقييم المعالج' }
        ]
    }));
    const PLANS = [
        { id: 'P1', title: 'بداية', text: 'الانتباه والتقليد بمساعدة', goals: ['S1.1', 'S2.1', 'S4.1', 'S5.1'] },
        { id: 'P2', title: 'متوسط', text: 'كل المهارات بمساعدة، والانتباه وحده', goals: ['S1.2', 'S2.2', 'S3.1', 'S4.1', 'S5.1', 'S6.1', 'S7.1'] },
        { id: 'P3', title: 'متقدم', text: 'كل المهارات وحده وفي البيت', goals: ['S2.2', 'S3.2', 'S4.2', 'S5.2', 'S6.2', 'S7.2', 'S3.3', 'S7.3'] }
    ];
    const LEVELS = [20, 40, 60, 80];
    const ACHIEVED = 80;
    const byId = new Map(GOALS.flatMap(goal => goal.short.map(item => [item.id, { ...item, long: goal }])));
    const skillOf = id => GOALS[Number(id.slice(1).split('.')[0]) - 1].skill;
    const MEASURES = Object.fromEntries(GOALS.flatMap(goal => goal.short.slice(0, 2).map((item, k) => [item.id, score => k === 0 ? score >= 1 : score === 2])));

    /** Per short-term goal: each finished session moves the estimate halfway toward that session's score.
     *  Achieved after 3 sessions in a row at 80% or more (the same rule as the other apps). */
    function estimate(child) {
        const sessions = Object.values(child?.bw?.sessions || {}).filter(s => s.date && s.blocks?.length && !s.home).sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
        const out = {};
        for (const session of sessions) {
            for (const [id, counts] of Object.entries(MEASURES)) {
                const scores = session.blocks.filter(b => b.skill === skillOf(id)).flatMap(b => b.trials || []);
                if (!scores.length) continue;
                const value = Math.round(scores.filter(counts).length / scores.length * 100);
                const goal = out[id] ||= { percent: null, sessions: 0, streak: 0, achieved: null, history: [] };
                goal.percent = goal.percent == null ? value : Math.round((goal.percent + value) / 2);
                goal.sessions++; goal.streak = value >= ACHIEVED ? goal.streak + 1 : 0;
                goal.last = session.date; goal.history.push({ date: session.date, score: value, percent: goal.percent });
                if (goal.streak >= 3 && !goal.achieved) goal.achieved = session.date;
            }
        }
        return out;
    }
    function suggest(planIds, achievedIds, limit = 4) {
        const inPlan = new Set(planIds), done = new Set(achievedIds), out = [];
        for (const goal of GOALS) { const ids = goal.short.map(item => item.id); if (!ids.some(id => done.has(id))) continue; const next = ids.find(id => !inPlan.has(id)); if (next) out.push(next); }
        return out.slice(0, limit);
    }
    const api = { MEASURES, estimate, suggest, APP, SOURCES, GOALS, PLANS, LEVELS, ACHIEVED, SKILLS, short: id => byId.get(id) || null };
    if (typeof module !== 'undefined') module.exports = api;
    root.InterventionGoals = api;
})(globalThis);
