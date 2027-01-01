/* «رسالة الأهل»: after today's practice. It says the goal of today and what to do at home without the app.
 * The therapist can edit it and send it by WhatsApp, the share sheet or copy; what is sent also shows on the parents' board
 * (SuiteChild.sentHome). On a family's device the same window is only read. No percentages and no test results. */
(() => {
    'use strict';
    const L = window.L, EN = window.AppLang.lang === 'en', C = window.COURSES[window.AppLang.lang], P = window.BeforeProgress, family = () => !!window.SuiteChild?.family, allowed = () => family() || !!window.InterventionPlan?.isActive(), girl = () => window.SuiteChild?.active?.()?.gender === 'female';
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), day = v => new Date(v).toDateString();
    const LAST = EN ? ['Say nothing while you wait, and count slowly to ten.', 'A look, a hand or a sound: any kind of asking counts. Answer at once.', 'Five minutes a few times a day are better than half an hour once.'] : ['اسكتوا وأنتم تنتظرون، وعدّوا ببطء حتى العشرة.', 'نظرة أو يد أو صوت: كل طريقة تُحسب. أجيبوا فوراً.', 'خمس دقائق عدة مرات في اليوم أفضل من نصف ساعة مرة واحدة.'];
    const today = child => (child?.bw?.app?.sessions || []).filter(s => (s.lang === 'en') === EN && s.records?.length && ['road', 'practice'].includes(s.mode) && day(s.date) === day(Date.now()));
    function compose(child) {
        const list = today(child); if (!list.length) return ''; const she = girl(), records = list.flatMap(s => s.records), kind = [...list].reverse().find(s => s.day)?.day.replace(/-\d+$/, '') || records.at(-1).s, s = C.stations.find(x => x.id === kind), goal = she && s.goalF || s.goal, tip = she && s.homeF || s.home;
        const rooms = [...new Set(records.map(r => r.g))].filter(g => C.room[g]).slice(-3).map(g => C.room[g]), date = (d => `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`)(new Date()), last = LAST[new Date().getDate() % 3];
        return EN ? ['Hello,', `Today (${date}) we played communication games with ${child.name}.`, '', 'The goal:', `• ${goal}`, '', 'At home, without the app:', `1. ${tip}`, ...rooms.map((g, i) => `${i + 2}. Play again: "${g.name}". You need: ${g.need.toLowerCase()}.`), '', `Tip: ${last}`].join('\n')
            : ['مرحباً،', `لعبنا اليوم (${date}) ألعاب التواصل مع ${child.name}.`, '', 'الهدف:', `• ${goal}`, '', 'في البيت، من دون التطبيق:', `1. ${tip}`, ...rooms.map((g, i) => `${i + 2}. العبوا مرة ثانية: «${g.name}». تحتاجون: ${g.need}.`), '', `نصيحة: ${last}`].join('\n');
    }
    let box; const OWN = () => L('رسالة الأهل', 'Message to the family'), READ = () => L('تدريبنا اليوم', 'Our practice today');
    function open() {
        const child = P.active(), words = child && compose(child); if (!words || !allowed() || box?.open) return; const read = family();
        if (!box) { box = document.createElement('dialog'); box.id = 'home-message'; box.setAttribute('aria-labelledby', 'hm-title'); document.body.append(box); box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-x]')) box.close(); }); }
        box.innerHTML = `<div class="hm-head"><h2 id="hm-title">${read ? READ() : OWN()}</h2><button type="button" data-x aria-label="${L('إغلاق', 'Close')}">${window.ICON('close')}</button></div>` + (read ? `<div class="hm-read">${esc(words)}</div>` : `<textarea aria-label="${L('رسالة الأهل، يمكنك تعديلها قبل الإرسال', 'Message to the family, you can change it before you send it')}">${esc(words)}</textarea>
            <div class="hm-actions"><button type="button" class="hm-main" data-wa>${L('واتساب', 'WhatsApp')}</button>${navigator.share ? `<button type="button" data-share>${L('مشاركة', 'Share')}</button>` : ''}<button type="button" data-copy>${L('نسخ', 'Copy')}</button></div><p class="hm-note" role="status">${L('ما ترسله يظهر أيضاً في لوحة الأهل.', 'What you send also shows on the parents\u2019 board.')}</p>`);
        if (!read) {
            const area = box.querySelector('textarea'), note = box.querySelector('.hm-note'), sent = () => window.SuiteChild?.sentHome?.('bw', child.id, area.value), share = box.querySelector('[data-share]');
            box.querySelector('[data-wa]').onclick = () => { sent(); window.open(`https://wa.me/?text=${encodeURIComponent(area.value)}`, '_blank', 'noopener'); };
            if (share) share.onclick = async () => { try { await navigator.share({ text: area.value }); sent(); } catch (error) { if (error.name !== 'AbortError') note.textContent = L('تعذّرت المشاركة. انسخ الرسالة.', 'Sharing did not work. Copy the message.'); } };
            box.querySelector('[data-copy]').onclick = async () => { try { await navigator.clipboard.writeText(area.value); sent(); note.textContent = L('تم نسخ الرسالة.', 'Copied.'); } catch { area.focus(); area.select(); note.textContent = L('حُدّد النص، يمكنك نسخه الآن.', 'The text is selected, you can copy it now.'); } };
        }
        box.showModal();
    }
    /** The button on the home page, only on a day with practice. */
    function mount(host) { if (!host || !P.active() || !allowed() || !today(P.active()).length) return; const b = document.createElement('button'); b.type = 'button'; b.id = 'home-message-open'; b.className = 'quiet'; b.textContent = family() ? READ() : OWN(); b.onclick = open; host.append(b); }
    window.HomeMessage = { compose, open, mount };
})();
