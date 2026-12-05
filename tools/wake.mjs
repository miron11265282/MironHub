// Усыпляет SLEEP и будит WAKE (бесплатно активны только 2 проекта), ждёт, пока WAKE поднимется.
const TOK = process.env.TOK, API = 'https://api.supabase.com/v1/projects/';
const h = { Authorization: 'Bearer ' + TOK, 'Content-Type': 'application/json' };
const st = async ref => (await (await fetch(API + ref, { headers: h })).json()).status;
const post = async (ref, act) => { const r = await fetch(API + ref + '/' + act, { method: 'POST', headers: h, body: '{}' }); console.log(ref, act, r.status, (await r.text()).slice(0, 300)); };
const wait = async (ref, want, min) => { for (let i = 0; i < min * 4; i++) { const s = await st(ref); console.log(ref, s); if (want.includes(s)) return s; await new Promise(r => setTimeout(r, 15000)); } throw new Error(ref + ' не дошёл до ' + want); };
const { SLEEP, WAKE } = process.env;
if (SLEEP && (await st(SLEEP)) !== 'INACTIVE') { await post(SLEEP, 'pause'); await wait(SLEEP, ['INACTIVE'], 15); }
if (WAKE && (await st(WAKE)) !== 'ACTIVE_HEALTHY') { await post(WAKE, 'restore'); await wait(WAKE, ['ACTIVE_HEALTHY'], 25); }
