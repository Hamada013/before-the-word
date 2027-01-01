/* Children, their level and sessions, saved in this browser under before-word-children-v1 (the shape assets/accounts.js and
 * assets/speech-sync.js read). This app owns only child.bw:
 *   sessions, checks, home   what the app before 2027 saved ({ "<n>": { blocks, probes } }); only read, never changed
 *   intervention             the Arabic plan (the same place as before)
 *   app: { sessions: [], hold, en: { intervention } }   everything since 2027; English sessions carry lang: 'en'
 * A session is saved after every answer, and only when a child's account is open. */
((root) => {
    'use strict';
    const KEY = 'before-word-children-v1', LEVELS = ['easy', 'moderate', 'advanced'], HOLDS = [5, 10, 15], EN = root.AppLang?.lang === 'en';
    const PLAN = { easy: { items: 3 }, moderate: { items: 4 }, advanced: { items: 6 } }; // tries in a game: the level decides, never the child's age
    const normalize = name => String(name || '').normalize('NFKC').replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLocaleLowerCase();
    function read() { try { const data = JSON.parse(localStorage.getItem(KEY)); if (data?.schema === 1 && Array.isArray(data.children)) return data; } catch { /* nothing saved */ } return { schema: 1, children: [], active: null, deletedChildren: {} }; }
    function write(data) { try { localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch { return false; } }
    const children = () => { const data = read(); return data.children.filter(child => !data.deletedChildren?.[child.id]); }, active = () => { const id = read().active; return children().find(child => child.id === id) || null; };
    function change(fn, id) { const data = read(), child = data.children.find(entry => entry.id === (id || data.active)); if (!child) return false; const own = child.bw ||= { sessions: {}, home: [] }; fn(child, own, own.app ||= { sessions: [] }); return write(data); }
    function select(id) { const data = read(); if (!data.children.some(child => child.id === id)) return false; data.active = id; return write(data); }
    function signIn(name) {
        name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 60); if (!name) return null;
        const data = read(); let child = data.children.find(entry => !data.deletedChildren?.[entry.id] && normalize(entry.name) === normalize(name));
        if (!child) { child = { id: crypto.randomUUID?.() || `c${Date.now()}${Math.random().toString(36).slice(2, 8)}`, name, created: new Date().toISOString(), level: 'easy', role: 'child', bw: { sessions: {}, home: [] } }; data.children.push(child); }
        data.active = child.id; return write(data) ? child : null;
    }
    const saveSession = session => change((child, own, app) => { const list = app.sessions ||= [], at = list.findIndex(entry => entry.id === session.id); if (at < 0) list.push(session); else list[at] = session; while (list.length > 400 || JSON.stringify(list).length > 5e5) list.shift(); }); // the clinic takes up to a million letters a child
    const level = () => { const own = active()?.level; return LEVELS.includes(own) ? own : 'easy'; }, setLevel = (id, value) => LEVELS.includes(value) && change(child => { child.level = value; }, id);
    const hold = () => { const own = active()?.bw?.app?.hold; return HOLDS.includes(own) ? own : 10; }, setHold = value => HOLDS.includes(value) && change((child, own, app) => { app.hold = value; }); // how long the app waits for the child, in seconds
    const intervention = () => { const own = active()?.bw; return (EN ? own?.app?.en?.intervention : own?.intervention) || null; }, saveIntervention = plan => change((child, own, app) => { if (EN) (app.en ||= {}).intervention = plan; else own.intervention = plan; });
    root.BeforeProgress = { KEY, PLAN, HOLDS, children, active, select, signIn, saveSession, level, setLevel, hold, setHold, plan: () => PLAN[level()], intervention, saveIntervention };
})(globalThis);
