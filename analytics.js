/* Optional, consent-based product analytics: only approved events. No SDK, cookies,
   user IDs, full URLs, challenge content, replay or profile enrichment. */
(function(){
'use strict';
const config=window.BeyondAnalyticsConfig||{},token=config.projectToken;
const allowed=new Set(['game_opened','level_attempt','level_completed','level_failed','level_abandoned']);
let consent=null,opened=false;
const session=(globalThis.crypto?.randomUUID?.()||('s-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)));
const key='beyond-echo-analytics-consent';
try{const value=localStorage.getItem(key);if(value==='yes'||value==='no')consent=value;}catch{}
const locale=()=>document.getElementById('language')?.value||'en';
const messages={
en:{title:'Optional analytics',text:'Help improve Beyond Echo with anonymous gameplay events (visits, attempts and results). No gameplay recordings or account information. Analytics provider: PostHog. Your choice does not affect the game.',allow:'Allow analytics',deny:'No thanks',settings:'Analytics settings',on:'Analytics enabled',off:'Analytics disabled'},
ru:{title:'Необязательная аналитика',text:'Помогите улучшить Beyond Echo: анонимные события игры (посещения, попытки и результаты). Без записи экрана и данных аккаунта. Сервис: PostHog. Ваш выбор не влияет на игру.',allow:'Разрешить аналитику',deny:'Нет, спасибо',settings:'Настройки аналитики',on:'Аналитика включена',off:'Аналитика выключена'},
uk:{title:'Необов’язкова аналітика',text:'Допоможіть покращити Beyond Echo: анонімні події гри (відвідування, спроби та результати). Без запису екрана й даних облікового запису. Сервіс: PostHog. Ваш вибір не впливає на гру.',allow:'Дозволити аналітику',deny:'Ні, дякую',settings:'Налаштування аналітики',on:'Аналітика увімкнена',off:'Аналітика вимкнена'}
};
const langs=new Set(['en','ru','uk']),modes=new Set(['levels','daily','endless','chance','challenge']);
function capture(name,info={}){
 if(!token||consent!=='yes'||!allowed.has(name))return;
 const p={$process_person_profile:false,$geoip_disable:true,source:location.hostname||'local'};
 if(modes.has(info.mode))p.mode=info.mode;
 if(langs.has(locale()))p.language=locale();
 if(Number.isInteger(info.level)&&info.level>0&&info.level<=10000)p.level_band=Math.floor((info.level-1)/1000)*1000+1;
 // Send counts rather than the player's exact board, choices, identity, or URL.
 if(Number.isInteger(info.moves)&&info.moves>=0&&info.moves<=100)p.moves=info.moves;
 fetch('https://eu.i.posthog.com/i/v0/e/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({api_key:token,event:name,distinct_id:session,properties:p}),referrerPolicy:'no-referrer',credentials:'omit',keepalive:true}).catch(()=>{});
}
function openedOnce(){if(!opened&&consent==='yes'){opened=true;capture('game_opened');}}
function init(){
 if(!token)return;
 const main=document.querySelector('main.app');if(!main)return;
 const footer=document.createElement('div');footer.className='analytics-control';
 const b=document.createElement('button');b.type='button';footer.append(b);
 const card=document.createElement('section');card.className='analytics-card';card.hidden=consent!==null;
 const title=document.createElement('strong'),desc=document.createElement('p'),actions=document.createElement('div'),yes=document.createElement('button'),no=document.createElement('button');
 actions.className='analytics-actions';yes.type=no.type='button';actions.append(yes,no);card.append(title,desc,actions);main.append(card,footer);
 const style=document.createElement('style');style.textContent='.analytics-control{text-align:center;font-size:12px;color:var(--muted)}.analytics-control button{padding:8px 12px;color:var(--muted);text-decoration:underline;text-underline-offset:3px}.analytics-card{background:var(--paper);border:1px solid var(--line);padding:16px;border-radius:16px;font-size:13px;color:var(--ink);line-height:1.5}.analytics-card[hidden]{display:none!important}.analytics-card p{margin:6px 0 12px;color:var(--muted)}.analytics-actions{display:flex;gap:8px;flex-wrap:wrap}.analytics-actions button{padding:9px 14px;background:var(--accent-soft);color:var(--accent);font-weight:750;border:1px solid var(--line);min-height:44px;flex:1}';document.head.append(style);
 function render(){const t=messages[locale()]||messages.en;b.textContent=t.settings+(consent?' · '+(consent==='yes'?t.on:t.off):'');title.textContent=t.title;desc.textContent=t.text;yes.textContent=t.allow;no.textContent=t.deny;}
 function set(value){consent=value;try{localStorage.setItem(key,value);}catch{}card.hidden=true;render();if(value==='yes')openedOnce();}
 b.onclick=()=>{card.hidden=!card.hidden;};yes.onclick=()=>set('yes');no.onclick=()=>set('no');document.getElementById('language')?.addEventListener('change',render);render();openedOnce();
}
window.BeyondAnalytics={capture,openedOnce};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
