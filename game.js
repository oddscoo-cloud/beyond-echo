'use strict';
const $=id=>document.getElementById(id), E=Echo;
const storageKey='echo-chain-v1', LAST_LEVEL=E.levels.length-1;
let save={level:0,stars:{},record:0,daily:{},sound:false,chanceRecord:0,chanceStreak:0,log:[]};
try {save={...save,...JSON.parse(localStorage.getItem(storageKey)||'{}')};}catch{}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(save));}catch{}}
if(save.campaignVersion!==2){
 const mapped={};const ids=new Map();
 E.levels.forEach((a,i)=>{ids.set(a.join(','),i);ids.set([...a].reverse().join(','),i);});
 for(const [old,stars] of Object.entries(save.stars||{})){const chain=E.legacyLevels[Number(old)];if(!chain)continue;const i=ids.get(chain.join(','));if(i!==undefined)mapped[i]=Math.max(mapped[i]||0,Number(stars)||0);}
 save.stars=mapped;save.level=0;save.campaignVersion=2;persist();
}
let mode='levels',level=Math.min(LAST_LEVEL,Math.max(0,Number(save.level)||0)),streak=0,initial=[],a=[],history=[],selected=-1,hintIndex=-1,hints=0,moves=0,busy=false,ended=false,started=Date.now(),elapsed=0,day='',seed=Date.now()>>>0,modalFocus=null,token=0,chanceSeed=Date.now()>>>0,chancePrevious=[],challengeChain=null,statsOpen=false,statsRange=7;
function isoDay(){return new Date().toISOString().slice(0,10)}
function clock(s){return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function sound(kind){EchoAudio.play(kind);}
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function updateTheme(){
 const isDark=document.documentElement.dataset.theme==='dark';
 $('theme').setAttribute('aria-label',isDark?'Включить светлую тему':'Включить тёмную тему');
 $('theme').title=isDark?'Светлая тема':'Тёмная тема';
 document.querySelector('meta[name="theme-color"]').content=isDark?'#19131d':'#f4eff2';
}
$('theme').onclick=()=>{const theme=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=theme;try{localStorage.setItem('echo-theme',theme);}catch{}updateTheme();};
function updateSound(){const a=EchoAudio.settings,active=(a.effects&&a.effectsVolume>0)||(a.music&&a.musicVolume>0);$('sound').textContent=active?'♪':'♩';$('sound').setAttribute('aria-label','Настройки звука');$('sound').title='Настройки звука';$('sound').classList.toggle('audio-muted',!active);}
function openAudio(){
 modalFocus=document.activeElement;$('modal').classList.add('show');$('dialogtitle').textContent='Настройки звука';
 $('modalbody').innerHTML='<p>Настрой звук игры под себя. Музыка и эффекты регулируются отдельно.</p><div class="audio-card"><div class="audio-row"><div><strong>Звуковые эффекты</strong><span>Клики, ходы и победы</span></div><button class="audio-toggle" id="fxToggle" role="switch" aria-label="Звуковые эффекты"></button></div><label class="audio-volume" for="fxVolume"><span>Громкость</span><output id="fxValue"></output></label><input class="audio-slider" id="fxVolume" type="range" min="0" max="100" step="1" aria-label="Громкость эффектов"></div><div class="audio-card"><div class="audio-row"><div><strong>Музыка</strong><span>Мягкая инструментальная мелодия</span></div><button class="audio-toggle" id="musicToggle" role="switch" aria-label="Музыка"></button></div><label class="audio-volume" for="musicVolume"><span>Громкость</span><output id="musicValue"></output></label><input class="audio-slider" id="musicVolume" type="range" min="0" max="100" step="1" aria-label="Громкость музыки"></div>';
 for(const [prefix,kind] of [['fx','effects'],['music','music']]){
  const toggle=$(prefix+'Toggle'),slider=$(prefix+'Volume'),output=$(prefix+'Value'),volume=kind+'Volume';
  slider.value=EchoAudio.settings[volume];
  const sync=()=>{const a=EchoAudio.settings;toggle.setAttribute('aria-checked',String(a[kind]));output.textContent=a[volume]+'%';slider.classList.toggle('audio-muted',!a[kind]);updateSound();};
  toggle.onclick=()=>{EchoAudio.set(kind,!EchoAudio.settings[kind]);sync();if(kind==='effects'&&EchoAudio.settings.effects)sound('click');};
  slider.oninput=()=>{EchoAudio.set(volume,+slider.value);sync();};
  slider.onchange=()=>{if(kind==='effects')sound('click');};sync();
 }
 $('close').focus();
}
function modeName(m){return {levels:'Уровни',daily:'День',endless:'Бесконечно',chance:'Один шанс',challenge:'Вызов'}[m]||m;}
function recordGame(result){
 const event={win:'level_completed',loss:'level_failed',abandoned:'level_abandoned'}[result];if(event)window.BeyondAnalytics?.capture(event,{mode,level:mode==='levels'?level+1:undefined,moves});
 save.log=Array.isArray(save.log)?save.log:[];
 save.log.push({date:new Date().toISOString(),mode,result,moves,seconds:Math.floor((Date.now()-started)/1000)});
 persist();
}
function recordAbandoned(){if(!ended&&moves>0&&!busy)recordGame('abandoned');}
function start(fresh=true){
 token++;busy=false;ended=false;document.querySelector('.board-area').classList.remove('win','loss');selected=hintIndex=-1;hints=moves=0;history=[];started=Date.now();elapsed=0;
 if(fresh){if(mode==='levels')initial=[...E.levels[level]];
 else if(mode==='daily'){day=isoDay();initial=E.generate(E.dateSeed(day),6,9,.7);}
 else if(mode==='chance'){chanceSeed=(chanceSeed+99991)>>>0;initial=E.oneChance(chanceSeed,chancePrevious);chancePrevious=[...initial];}
 else if(mode==='challenge'){if(!challengeChain)challengeChain=E.generate(Date.now()>>>0,6,9,.65);initial=[...challengeChain];}
 else {const n=Math.min(10,6+Math.floor(streak/3));initial=E.generate((seed+streak*99173)>>>0,n,Math.min(12,6+Math.floor(streak/2)),Math.min(1,.25+streak*.09));}}
 a=[...initial];$('board').replaceChildren();$('outcome').classList.remove('show');$('shareResult').hidden=true;render(mode==='chance'?'Только одна первая пара ведёт к победе.':'Выбери две соседние плитки.');
}
function header(){
 const r=E.solve(initial),ds=E.dailyStreak(save.daily,isoDay());
 const titles={levels:'Уровень '+String(level+1),daily:'Задача дня',endless:'Цепочка '+(streak+(a.length?1:0)),chance:'Один шанс',challenge:'Вызов другу'};
 const kickers={levels:'Кампания · '+Object.keys(save.stars).length.toLocaleString('ru-RU')+'/10 000',daily:day+' · серия '+ds+' дн.',endless:'Рекорд: '+save.record,chance:'Рекорд: '+(save.chanceRecord||0),challenge:'Своя последовательность'};
 $('title').textContent=titles[mode];$('kicker').textContent=kickers[mode];$('levelpicker').hidden=mode!=='levels';
 $('modeAction').hidden=!['challenge','daily'].includes(mode);$('modeAction').textContent=mode==='challenge'?'Создать вызов':'Моя серия';
 $('targetLabel').textContent=['endless','chance'].includes(mode)?'Серия':'Цель';
 $('target').textContent=mode==='endless'?streak:mode==='chance'?(save.chanceStreak||0):r.min;
 $('thirdLabel').textContent=mode==='daily'?'Время':'Осталось';$('third').textContent=mode==='daily'?clock(ended?elapsed:Math.floor((Date.now()-started)/1000)):a.length;
 $('modeNote').hidden=!['chance','daily','challenge'].includes(mode)&&!(mode==='levels'&&a.length>=8);
 $('modeNote').textContent=mode==='chance'?'Без отмены и подсказок. Неразрешимый ход завершает серию.':mode==='daily'?(save.daily[day]?'Сегодня уже решено! Улучши результат или поделись им.':'Решай каждый день и продлевай серию.'):mode==='challenge'?'Создай решаемую цепочку и поделись ссылкой с другом.':'Длинная цепочка: можно прокручивать плитки в стороны.';
}

function render(message,cls=''){
 header();$('moves').textContent=moves;
 const pct=Math.round((initial.length-a.length)*100/initial.length);$('progress').style.width=pct+'%';$('progress').parentElement.setAttribute('aria-valuenow',pct);
 const board=$('board');board.style.setProperty('--tiles',Math.max(2,a.length));board.dataset.count=a.length;
 const same=a.length>0&&board.children.length===a.length&&[...board.children].every((b,i)=>b.classList.contains('tile')&&Number(b.dataset.value)===a[i]);
 if(!same){
  board.replaceChildren();
  if(!a.length){const el=document.createElement('span');el.className='empty';el.textContent='✓';el.setAttribute('aria-label','Цепочка очищена');board.append(el);}
  else a.forEach((v,i)=>{const b=document.createElement('button');b.className='tile';b.textContent=v;b.dataset.idx=i;b.dataset.value=v;b.setAttribute('aria-label','Плитка '+(i+1)+': '+v);b.addEventListener('click',()=>choose(i));board.append(b);});
 }
 if(a.length)[...board.children].forEach((b,i)=>{b.classList.toggle('sel',selected===i);b.classList.toggle('hint',hintIndex>=0&&(hintIndex===i||hintIndex+1===i));b.setAttribute('aria-pressed',String(selected===i));b.disabled=busy||ended;});
 if(message!=null){$('status').textContent=message;$('status').className='status '+cls;}
 $('undo').disabled=mode==='chance'||!history.length||busy||(!a.length);$('reset').disabled=busy||(mode==='chance'&&!ended);$('hint').disabled=mode==='chance'||ended||busy;
}
function choose(i){
 if(busy||ended)return;
 if(selected===i){sound('click');selected=-1;hintIndex=-1;render('Выбери две соседние плитки.');return;}
 if(selected<0||Math.abs(i-selected)!==1){selected=i;hintIndex=-1;sound('select');render('Теперь выбери соседнюю плитку.');return;}
 const j=Math.min(i,selected),x=a[j],y=a[j+1],d=Math.abs(x-y),currentToken=token;
 if(moves===0)window.BeyondAnalytics?.capture('level_attempt',{mode,level:mode==='levels'?level+1:undefined});
 busy=true;history.push({a:[...a],moves});selected=hintIndex=-1;
 const children=$('board').children, oldRects=[...children].map(b=>b.getBoundingClientRect());
 const distance=(oldRects[j+1].left-oldRects[j].left)/2;
 children[j].style.setProperty('--merge-x',distance+'px');children[j+1].style.setProperty('--merge-x',-distance+'px');
 children[j].classList.remove('sel','hint');children[j+1].classList.remove('sel','hint');
 children[j].classList.add('vanish');children[j+1].classList.add('vanish');
 Array.from(children).forEach(b=>b.disabled=true);$('undo').disabled=$('hint').disabled=$('reset').disabled=true;sound(d?'merge':'vanish');
 setTimeout(()=>{if(token!==currentToken)return;a=E.merge(a,j);moves++;busy=false;
  if(a.length===0||a.length===1||(mode==='chance'&&!E.solve(a)))finish();
  else render(d?Math.max(x,y)+' − '+Math.min(x,y)+' = '+d+'.':x+' и '+y+' исчезли.','good');
  if(!reducedMotion()&&a.length){const result=[...$('board').children];result.forEach((b,i)=>{
    const rect=b.getBoundingClientRect();if(d&&i===j){const from=(oldRects[j].left+oldRects[j+1].left)/2-rect.left;b.style.setProperty('--join-x',from+'px');b.classList.add('joined');b.addEventListener('animationend',()=>b.classList.remove('joined'),{once:true});}
    else {const old=i<j?i:i+(d?1:2),delta=oldRects[old].left-rect.left;if(Math.abs(delta)>1&&b.animate)b.animate([{transform:'translateX('+delta+'px)'},{transform:'translateX(0)'}],{duration:310,easing:'cubic-bezier(.2,.75,.25,1)'});}
   });}
 },reducedMotion()?0:290);
}
function finish(){
 ended=true;elapsed=Math.floor((Date.now()-started)/1000);const win=!a.length;document.querySelector('.board-area').classList.toggle('win',win);document.querySelector('.board-area').classList.toggle('loss',!win);recordGame(win?'win':'loss');if(!win)sound('loss');
 $('outcome').classList.add('show');$('stars').textContent='';$('next').textContent=mode==='chance'?'Новая цепочка':win?(mode==='daily'?'Играть уровни':mode==='challenge'?'Новый вызов':mode==='levels'&&level===LAST_LEVEL?'К списку уровней':'Дальше'):'Попробовать снова';$('shareResult').hidden=!(win&&(mode==='daily'||mode==='challenge'));
 if(win){sound('win');const rating=E.stars(initial,moves,hints);$('stars').textContent='★'.repeat(rating)+'☆'.repeat(3-rating);$('outtitle').textContent='Цепочка очищена!';
 if(mode==='levels'){save.stars[level]=Math.max(save.stars[level]||0,rating);save.level=Math.min(level+1,LAST_LEVEL);$('outtext').textContent='Ходов: '+moves+' · цель: '+E.solve(initial).min+(hints?' · подсказок: '+hints:'');}
 else if(mode==='daily'){const old=save.daily[day];if(!old||moves<old.moves||(moves===old.moves&&elapsed<old.time))save.daily[day]={moves,time:elapsed};$('outtext').textContent='Твой результат: '+moves+' ходов за '+clock(elapsed)+'. Лучший на этом устройстве: '+save.daily[day].moves+' / '+clock(save.daily[day].time)+'. Серия: '+E.dailyStreak(save.daily,isoDay())+' дн.';}
 else if(mode==='chance'){save.chanceStreak=(save.chanceStreak||0)+1;save.chanceRecord=Math.max(save.chanceRecord||0,save.chanceStreak);$('outtext').textContent='Серия: '+save.chanceStreak+' · рекорд: '+save.chanceRecord;}else if(mode==='challenge'){$('outtext').textContent='Решено за '+moves+' ходов и '+clock(elapsed)+'. Можешь отправить эту цепочку другу.';}else {streak++;save.record=Math.max(save.record,streak);$('outtext').textContent='Серия: '+streak+' · рекорд: '+save.record;}
 persist();render('Все плитки исчезли.','good');if(statsOpen)renderStats();
 }else if(mode==='chance'){save.chanceStreak=0;persist();$('outtitle').textContent='Шанс упущен';$('outtext').textContent='Этот ход сделал цепочку неразрешимой. Серия обнулилась, но рекорд сохранён. Следующая цепочка будет новой.';render('Неразрешимый ход.','bad');if(statsOpen)renderStats();}else{$('outtitle').textContent='Тупик';$('outtext').textContent='Осталась одна плитка. Отмени последний ход или попробуй другой порядок с начала.';render('Осталась плитка '+a[0]+'.','bad');if(statsOpen)renderStats();}
}
function undo(){if(mode==='chance'||busy||!history.length||!a.length)return;sound('undo');let prev=history.pop();a=prev.a;moves=prev.moves;ended=false;document.querySelector('.board-area').classList.remove('win','loss');selected=hintIndex=-1;$('outcome').classList.remove('show');render('Ход отменён. Попробуй другую пару.');}
function hint(){if(mode==='chance'||ended||busy)return;sound('hint');const r=E.solve(a);if(!r){hints++;render('Эту цепочку уже нельзя очистить. Отмени один или несколько ходов.','hintText');return;}
 if(hintIndex===r.move){const x=a[r.move],y=a[r.move+1];render(x===y?'Равные плитки исчезнут. После этого остаётся путь к победе.':'Разность '+Math.abs(x-y)+' оставляет путь к победе.','hintText');return;}
 hints++;selected=-1;hintIndex=r.move;render('Попробуй выделенную соседнюю пару.','hintText');}
function updateTabs(active){document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.mode===active)));}
function changeMode(m){
 if(m==='stats'){statsOpen=true;$('statsScreen').hidden=false;document.querySelector('.game').hidden=true;document.querySelector('.ruleline').hidden=true;updateTabs('stats');renderStats();return;}
 if(statsOpen){statsOpen=false;$('statsScreen').hidden=true;document.querySelector('.game').hidden=false;document.querySelector('.ruleline').hidden=false;}
 if(m!==mode){if(busy){token++;busy=false;}recordAbandoned();if(mode==='chance'&&!ended){save.chanceStreak=0;persist();}mode=m;if(m==='endless'){streak=0;seed=Date.now()>>>0;}start();}
 updateTabs(mode);
}
function makeShareURL(chain=null){const u=new URL(location.href);u.search='';u.hash='';if(chain)u.searchParams.set('chain',chain.join(','));return u.href;}
function showShare(title,text){
 modalFocus=document.activeElement;$('modal').classList.add('show');$('dialogtitle').textContent=title;$('modalbody').replaceChildren();
 const p=document.createElement('p');p.textContent='Скопируй текст или отправь через меню телефона.';$('modalbody').append(p);
 const area=document.createElement('textarea');area.className='challenge-input share-area';area.value=EchoI18n.translate(text);area.dataset.shareSource=text;area.readOnly=true;area.setAttribute('aria-label','Текст для отправки');$('modalbody').append(area);
 const actions=document.createElement('div');actions.className='dialog-actions';const feedback=document.createElement('p');feedback.className='form-feedback';feedback.setAttribute('role','status');
 const copy=document.createElement('button');copy.className='primary';copy.textContent='Копировать';copy.onclick=async()=>{try{await navigator.clipboard.writeText(area.value);feedback.textContent='Скопировано!';}catch{area.focus();area.select();feedback.textContent='Текст выделен — скопируй его вручную.';}};actions.append(copy);
 if(navigator.share){const share=document.createElement('button');share.className='level-btn';share.textContent='Поделиться';share.onclick=async()=>{try{await navigator.share({text:area.value});}catch(e){if(e.name!=='AbortError')feedback.textContent='Не удалось открыть меню отправки. Скопируй текст.';}};actions.append(share);}
 $('modalbody').append(actions,feedback);$('close').focus();
}
function shareChallenge(chain=initial){showShare('Поделиться вызовом','Сможешь очистить мою цепочку в Beyond Echo? Цель — '+E.solve(chain).min+' ходов. '+makeShareURL(chain));}
function shareDaily(){const r=save.daily[day||isoDay()];if(!r)return;showShare('Результат дня','Beyond Echo · '+(day||isoDay())+'\n'+r.moves+' ходов · '+clock(r.time)+' · серия '+E.dailyStreak(save.daily,isoDay())+' дн.\n'+makeShareURL());}
function challengeModal(){
 modalFocus=document.activeElement;$('modal').classList.add('show');$('dialogtitle').textContent='Создай вызов';$('modalbody').innerHTML='<p>Введи от 4 до 10 чисел от 1 до 12. Решатель проверит, что цепочку можно очистить.</p><label class="form-label" for="chainInput">Цепочка</label><textarea rows="2" class="challenge-input" id="chainInput" placeholder="2 4 2 3 3 2"></textarea><div class="form-feedback" id="chainFeedback" role="status"></div><div class="dialog-actions"><button class="primary" id="chainPlay">Играть</button><button class="level-btn" id="chainShare">Создать ссылку</button><button class="level-btn" id="chainRandom">Случайная</button></div>';
 $('chainInput').value=(challengeChain||initial).join(' ');
 function valid(){const c=E.parseChain($('chainInput').value);if(!c){$('chainFeedback').textContent='Нужно 4–10 целых чисел от 1 до 12.';return null;}if(!E.solve(c)){$('chainFeedback').textContent='Эта цепочка неразрешима. Попробуй заменить число.';return null;}$('chainFeedback').textContent='Есть решение! Цель — '+E.solve(c).min+' ходов.';return c;}
 $('chainInput').addEventListener('input',valid);$('chainRandom').onclick=()=>{$('chainInput').value=E.generate(Date.now()>>>0,6,9,.7).join(' ');valid();};
 $('chainPlay').onclick=()=>{const c=valid();if(!c)return;recordAbandoned();challengeChain=c;closeModal();mode='challenge';start();updateTabs(mode);};
 $('chainShare').onclick=()=>{const c=valid();if(!c)return;shareChallenge(c);};valid();$('chainInput').focus();
}
function dailyModal(){const ds=E.dailyStreak(save.daily,isoDay()), r=save.daily[isoDay()];
 modalFocus=document.activeElement;$('modal').classList.add('show');$('dialogtitle').textContent='Твоя ежедневная серия';$('modalbody').replaceChildren();
 const p=document.createElement('p');p.textContent='Текущая серия: '+ds+' дн. · Всего решено ежедневных задач: '+Object.keys(save.daily).length;$('modalbody').append(p);
 const streak=document.createElement('div');streak.className='daily-calendar';for(let i=6;i>=0;i--){const date=new Date(Date.now()-i*86400000).toISOString().slice(0,10);const cell=document.createElement('div');cell.className=save.daily[date]?'day done':'day';cell.textContent=date.slice(8)+' '+(save.daily[date]?'✓':'·');streak.append(cell);}$('modalbody').append(streak);
 if(r){const b=document.createElement('button');b.className='primary';b.textContent='Поделиться результатом';b.onclick=shareDaily;$('modalbody').append(b);}else{const p2=document.createElement('p');p2.textContent='Реши сегодняшнюю цепочку, чтобы продлить серию.';$('modalbody').append(p2);}$('close').focus();
}

function renderStats(){
 const log=(Array.isArray(save.log)?save.log:[]).filter(x=>x&&typeof x.date==='string'&&Number.isFinite(Date.parse(x.date)));
 const wins=log.filter(x=>x.result==='win'), losses=log.filter(x=>x.result==='loss');
 $('metricWins').textContent=wins.length;$('metricPlays').textContent=log.length;
 $('metricRate').textContent=wins.length+losses.length?Math.round(wins.length*100/(wins.length+losses.length))+'%':'—';
 $('metricMoves').textContent=wins.length?(wins.reduce((sum,x)=>sum+(Number(x.moves)||0),0)/wins.length).toFixed(1):'—';
 $('recLevels').textContent=Object.keys(save.stars).length.toLocaleString('ru-RU')+'/10 000';
 $('recStars').textContent=Object.values(save.stars).reduce((sum,x)=>sum+(Number(x)||0),0);
 $('recDaily').textContent=E.dailyStreak(save.daily,isoDay());$('recEndless').textContent=save.record||0;$('recChance').textContent=save.chanceRecord||0;$('recChallenges').textContent=wins.filter(x=>x.mode==='challenge').length;
 const modes=$('modeStats');modes.replaceChildren();
 ['levels','daily','endless','chance','challenge'].forEach(m=>{let row=document.createElement('div');row.className='mode-row';let label=document.createElement('b');label.textContent=modeName(m);let info=document.createElement('span');info.textContent='Попытки: '+log.filter(x=>x.mode===m).length+' · Победы: '+wins.filter(x=>x.mode===m).length;row.append(label,info);modes.append(row);});
 const history=$('recentGames');history.replaceChildren();
 if(!log.length){let p=document.createElement('p');p.className='empty-log';p.textContent='Сыграй первую партию — здесь появится история.';history.append(p);}
 else log.slice(-12).reverse().forEach(x=>{let row=document.createElement('div');row.className='history-row';let desc=document.createElement('div'), label=document.createElement('b'),detail=document.createElement('small');label.textContent=modeName(x.mode);detail.textContent=x.date.slice(0,10)+' · Ходы: '+x.moves+' · '+clock(x.seconds||0);desc.append(label,detail);let status=document.createElement('span');status.className='result-'+x.result;status.textContent={win:'Победа',loss:'Тупик',abandoned:'Прервано'}[x.result]||'Завершено';row.append(desc,status);history.append(row);});
 renderChart(log);
}
function renderChart(log){
 const dates=Array.from({length:statsRange},(_,i)=>new Date(Date.now()-(statsRange-1-i)*86400000).toISOString().slice(0,10));
 const days=dates.map(d=>{const g=log.filter(x=>x.date.slice(0,10)===d);return {date:d,plays:g.length,wins:g.filter(x=>x.result==='win').length};});
 const max=Math.max(4,...days.map(d=>d.plays)), rounded=Math.ceil(max/4)*4;
 const W=600,H=240,left=34,right=16,top=16,bottom=34,base=H-bottom;
 const x=i=>left+i*(W-left-right)/(days.length-1), y=v=>base-v*(base-top)/rounded;
 const NS='http://www.w3.org/2000/svg', svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('role','img');svg.setAttribute('aria-label','График партий и побед за '+statsRange+' дней');
 function el(tag,attrs={},content){const e=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,String(v)));if(content!==undefined)e.textContent=content;return e;}
 let defs=el('defs'),grad=el('linearGradient',{id:'chartFill',x1:'0',y1:'0',x2:'0',y2:'1'});grad.append(el('stop',{offset:'0%','stop-color':'#b95c83','stop-opacity':'.25'}),el('stop',{offset:'100%','stop-color':'#b95c83','stop-opacity':'0'}));defs.append(grad);svg.append(defs);
 for(let i=0;i<=4;i++){let v=rounded*i/4, yy=y(v);svg.append(el('line',{x1:left,y1:yy,x2:W-right,y2:yy,stroke:'var(--line)','stroke-dasharray':i===0?'0':'4 6'}),el('text',{x:left-8,y:yy+4,'font-size':12,'text-anchor':'end',fill:'var(--muted)'},v));}
 const path=key=>{let d='M '+x(0)+' '+y(days[0][key]);for(let i=1;i<days.length;i++){let x0=x(i-1),x1=x(i),mid=(x0+x1)/2,y0=y(days[i-1][key]),y1=y(days[i][key]);d+=' C '+mid+' '+y0+' '+mid+' '+y1+' '+x1+' '+y1;}return d;};
 svg.append(el('path',{d:path('plays')+' L '+x(days.length-1)+' '+base+' L '+x(0)+' '+base+' Z',fill:'url(#chartFill)'}));
 svg.append(el('path',{d:path('plays'),fill:'none',stroke:'#b95c83','stroke-width':3.6,'stroke-linecap':'round','stroke-linejoin':'round'}),el('path',{d:path('wins'),fill:'none',stroke:'#70c3b2','stroke-width':2.8,'stroke-linecap':'round','stroke-linejoin':'round'}));
 days.forEach((d,i)=>{if(statsRange===7||i%5===0||i===days.length-1){svg.append(el('text',{x:x(i),y:H-10,'font-size':12,'text-anchor':i===0?'start':i===days.length-1?'end':'middle',fill:'var(--muted)'},d.date.slice(8)+'.'+d.date.slice(5,7)));}if(d.plays){const marker=el('circle',{cx:x(i),cy:y(d.plays),r:3.6,fill:'#b95c83',stroke:'var(--paper)','stroke-width':1.2});marker.append(el('title',{},d.date+' — партий '+d.plays+', побед '+d.wins));svg.append(marker);}});
 $('chart').replaceChildren(svg);const p=days.reduce((n,d)=>n+d.plays,0),w=days.reduce((n,d)=>n+d.wins,0);$('chartCaption').textContent=p?'Попытки: '+p+' · Победы: '+w:'Пока нет сыгранных партий за этот период. График заполняется после игры.';
 document.querySelectorAll('[data-range]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.range)===statsRange)));
}
document.querySelectorAll('[data-range]').forEach(b=>b.onclick=()=>{statsRange=Number(b.dataset.range);renderStats();});
function difficultyLabel(i){const f=i/(E.levels.length-1);return f<.1?'Начальный':f<.3?'Лёгкий':f<.55?'Средний':f<.8?'Сложный':f<.95?'Эксперт':'Мастер';}
function pickLevel(i){if(!Number.isInteger(i)||i<0||i>LAST_LEVEL)return;recordAbandoned();level=i;save.level=i;persist();closeModal();changeMode('levels');start();}
function levelModal(){
 $('dialogtitle').textContent='Кампания · 10 000 уровней';
 const body=$('modalbody');body.innerHTML='<p class="level-help">Уровни расположены по вычисленной сложности: больше ходов, больше вариантов и меньше верных путей.</p><div class="jump-row"><label for="levelJump">Перейти к уровню</label><div><input type="number" id="levelJump" min="1" max="10000" inputmode="numeric" class="challenge-input" placeholder="1–10000"><button class="primary" id="jumpGo">Играть</button></div><span id="jumpFeedback" class="form-feedback" role="status"></span></div><div class="pager"><button id="pagePrev" class="level-btn" aria-label="Предыдущие уровни">‹</button><span id="levelPage"></span><button id="pageNext" class="level-btn" aria-label="Следующие уровни">›</button></div><div id="levelGrid" class="grid"></div>';
 const per=40;let page=Math.floor(level/per);
 function paint(){const start=page*per,end=Math.min(start+per,E.levels.length),grid=$('levelGrid');grid.replaceChildren();$('levelPage').textContent=(start+1).toLocaleString('ru-RU')+'–'+end.toLocaleString('ru-RU')+' / 10 000';$('pagePrev').disabled=page===0;$('pageNext').disabled=end>=E.levels.length;
 for(let i=start;i<end;i++){const b=document.createElement('button');if(i===level)b.className='active';b.textContent=(i+1);b.title=difficultyLabel(i)+' · Цель: '+E.campaign.targets[i]+' ходов';const small=document.createElement('small');small.textContent='★'.repeat(save.stars[i]||0)+'☆'.repeat(3-(save.stars[i]||0));b.append(small);b.onclick=()=>pickLevel(i);grid.append(b);} }
 $('levelJump').value=level+1;$('pagePrev').onclick=()=>{page--;paint();};$('pageNext').onclick=()=>{page++;paint();};
 function jump(){const n=Number($('levelJump').value);if(!Number.isInteger(n)||n<1||n>E.levels.length){$('jumpFeedback').textContent='Введи номер от 1 до 10 000.';return;}pickLevel(n-1);}
 $('jumpGo').onclick=jump;$('levelJump').onkeydown=e=>{if(e.key==='Enter')jump();};paint();
}
function openModal(type){modalFocus=document.activeElement;$('modal').classList.add('show');$('modalbody').replaceChildren();if(type==='levels'){levelModal();}
 else{$('dialogtitle').textContent='Как играть';$('modalbody').innerHTML='<p>Цель — убрать с поля абсолютно все числа. Нажми на одну плитку, затем на соседнюю.</p><div class="ruleitem"><b>Одинаковые числа</b><p>4 и 4 исчезают. Остальные плитки сдвигаются.</p></div><div class="ruleitem"><b>Разные числа</b><p>7 и 3 превращаются в 4 — всегда положительная разность.</p></div><div class="ruleitem"><b>Одна плитка — тупик</b><p>Выбери другой порядок ходов. Можно отменить ход или использовать подсказку. Три звезды — минимальное число ходов без подсказок.</p></div><p>Результаты хранятся только в этом браузере. Ежедневная задача меняется в полночь UTC.</p>';}$('close').focus();}
function closeModal(){$('modal').classList.remove('show');modalFocus?.focus();}
$('undo').onclick=undo;$('hint').onclick=hint;$('reset').onclick=()=>{recordAbandoned();start(mode==='chance'||(mode==='endless'&&!a.length));};$('modeAction').onclick=()=>mode==='challenge'?challengeModal():dailyModal();$('shareResult').onclick=()=>mode==='daily'?shareDaily():shareChallenge();$('levelpicker').onclick=()=>openModal('levels');$('help').onclick=()=>openModal('help');$('close').onclick=closeModal;$('sound').onclick=openAudio;$('modal').onclick=e=>{if(e.target===$('modal'))closeModal();};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('modal').classList.contains('show'))closeModal();});
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>changeMode(b.dataset.mode));
$('next').onclick=()=>{if(mode==='chance'){start();return;}if(mode==='challenge'&&!a.length){challengeModal();return;}if(a.length){if(mode==='endless'){streak=0;seed=Date.now()>>>0;start();}else start(false);return;}if(mode==='levels'){if(level===LAST_LEVEL){openModal('levels');return;}level++;start();}else if(mode==='daily')changeMode('levels');else start();};
setInterval(()=>{if(mode==='daily'&&!ended)$('third').textContent=clock(Math.floor((Date.now()-started)/1000));},1000);
document.addEventListener('click',e=>{const b=e.target.closest?.('button');if(b&&!b.disabled&&!b.matches('.tile,#undo,#hint,.audio-toggle'))sound('click');});
updateTheme();updateSound();
const shared=E.parseChain(new URLSearchParams(location.search).get('chain'));
if(shared&&E.solve(shared)){challengeChain=shared;mode='challenge';}
start();updateTabs(mode);
if(new URLSearchParams(location.search).has('chain')&&(!shared||!E.solve(shared)))render('Некорректная ссылка вызова. Открыты обычные уровни.','bad');

