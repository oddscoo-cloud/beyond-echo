(function(){
'use strict';
const dictionary={
'Настройки звука':['Audio settings','Налаштування звуку'],
'Настрой звук игры под себя. Музыка и эффекты регулируются отдельно.':['Make the game sound your way. Music and effects have separate controls.','Налаштуй звук гри під себе. Музика й ефекти регулюються окремо.'],
'Звуковые эффекты':['Sound effects','Звукові ефекти'],
'Клики, ходы и победы':['Clicks, moves and wins','Кліки, ходи й перемоги'],
'Музыка':['Music','Музика'],
'Мягкая инструментальная мелодия':['Gentle instrumental ambience','М’яка інструментальна мелодія'],
'Громкость':['Volume','Гучність'],
'Громкость эффектов':['Sound effects volume','Гучність ефектів'],
'Громкость музыки':['Music volume','Гучність музики'],
'Beyond Echo — головоломка о порядке решений. Очисти цепочку чисел.':['Beyond Echo — a puzzle about the order of choices. Clear the number chain.','Beyond Echo — головоломка про порядок рішень. Очисть ланцюжок чисел.'],
'Цепочка решений':['A chain of choices','Ланцюжок рішень'],
'Язык':['Language','Мова'],'Сменить тему':['Change theme','Змінити тему'],'Светлая тема':['Light theme','Світла тема'],'Тёмная тема':['Dark theme','Темна тема'],
'Включить светлую тему':['Switch to light theme','Увімкнути світлу тему'],'Включить тёмную тему':['Switch to dark theme','Увімкнути темну тему'],
'Звук':['Sound','Звук'],'Выключить звук':['Mute sound','Вимкнути звук'],'Включить звук':['Enable sound','Увімкнути звук'],
'Правила':['How to play','Правила'],'Как играть':['How to play','Як грати'],'Режим игры':['Game mode','Режим гри'],'Уровни':['Levels','Рівні'],'День':['Daily','День'],'Бесконечно':['Endless','Безкінечно'],'Один шанс':['One chance','Один шанс'],'Вызов':['Challenge','Виклик'],'Статистика':['Stats','Статистика'],
'Игровое поле':['Game board','Ігрове поле'],'Головоломка':['Puzzle','Головоломка'],'Все уровни':['All levels','Усі рівні'],'Очистка цепочки':['Chain progress','Очищення ланцюжка'],'Ходы':['Moves','Ходи'],'Цель':['Target','Ціль'],'Осталось':['Remaining','Залишилося'],'Цепочка чисел':['Number chain','Ланцюжок чисел'],
'Выбери две соседние плитки.':['Choose two adjacent tiles.','Обери дві сусідні плитки.'],'Теперь выбери соседнюю плитку.':['Now choose an adjacent tile.','Тепер обери сусідню плитку.'],
'Дальше':['Next','Далі'],'Поделиться результатом':['Share result','Поділитися результатом'],'Отменить':['Undo','Скасувати'],'Заново':['Restart','Заново'],'Подсказка':['Hint','Підказка'],'Личная статистика':['Personal stats','Особиста статистика'],'ТВОЙ ПРОГРЕСС':['YOUR PROGRESS','ТВІЙ ПРОГРЕС'],'Личная':['Personal','Особиста'],'Победы':['Wins','Перемоги'],'Попытки':['Attempts','Спроби'],'Успех':['Win rate','Успіх'],'Среднее ходов':['Avg. moves','Середні ходи'],'Активность':['Activity','Активність'],'Твои партии по дням':['Your games by day','Твої партії за днями'],'Период':['Period','Період'],'7 дней':['7 days','7 днів'],'30 дней':['30 days','30 днів'],'Партии':['Games','Партії'],'Рекорды':['Records','Рекорди'],'Звёзды':['Stars','Зірки'],'Серия дней':['Daily streak','Серія днів'],'Вызовы':['Challenges','Виклики'],'По режимам':['By mode','За режимами'],'Последние партии':['Recent games','Останні партії'],
'Данные хранятся в этом браузере. Новый журнал считает партии после обновления; старые звёзды и рекорды сохранены.':['Data is stored in this browser. The game log records activity from the update onward; earlier stars and records are preserved.','Дані зберігаються в цьому браузері. Журнал рахує партії після оновлення; попередні зірки й рекорди збережено.'],
'Быстрые правила':['Quick rules','Короткі правила'],'→ исчезают':['→ disappear','→ зникають'],'Очисти всю цепочку. У каждого уровня есть решение.':['Clear the entire chain. Every level has a solution.','Очисть увесь ланцюжок. Кожен рівень має розв’язок.'],'Закрыть':['Close','Закрити'],'Игра от':['A game by','Гра від'],
'Только одна первая пара ведёт к победе.':['Only one opening pair leads to victory.','Лише одна перша пара веде до перемоги.'],'Задача дня':['Daily puzzle','Завдання дня'],'Своя последовательность':['Custom chain','Власний ланцюжок'],'Вызов другу':['Challenge a friend','Виклик другу'],'Создать вызов':['Create challenge','Створити виклик'],'Моя серия':['My streak','Моя серія'],'Серия':['Streak','Серія'],'Время':['Time','Час'],
'Без отмены и подсказок. Неразрешимый ход завершает серию.':['No undo or hints. An unsolvable move ends the streak.','Без скасування та підказок. Нерозв’язний хід завершує серію.'],
'Сегодня уже решено! Улучши результат или поделись им.':['Today’s puzzle is solved! Improve your result or share it.','Сьогодні вже розв’язано! Покращ результат або поділися ним.'],
'Решай каждый день и продлевай серию.':['Solve a puzzle every day to keep your streak.','Розв’язуй щодня й продовжуй серію.'],
'Создай решаемую цепочку и поделись ссылкой с другом.':['Create a solvable chain and share the link with a friend.','Створи розв’язний ланцюжок і поділися посиланням із другом.'],
'Длинная цепочка: можно прокручивать плитки в стороны.':['Long chain: scroll the tiles sideways.','Довгий ланцюжок: гортай плитки вбік.'],
'Цепочка очищена':['Chain cleared','Ланцюжок очищено'],'Цепочка очищена!':['Chain cleared!','Ланцюжок очищено!'],'Новая цепочка':['New chain','Новий ланцюжок'],'Играть уровни':['Play levels','Грати рівні'],'Новый вызов':['New challenge','Новий виклик'],'К списку уровней':['Level list','До списку рівнів'],'Попробовать снова':['Try again','Спробувати знову'],'Все плитки исчезли.':['All tiles disappeared.','Усі плитки зникли.'],
'Шанс упущен':['Chance lost','Шанс втрачено'],'Этот ход сделал цепочку неразрешимой. Серия обнулилась, но рекорд сохранён. Следующая цепочка будет новой.':['This move made the chain unsolvable. Your streak reset, but your record is saved. The next chain will be new.','Цей хід зробив ланцюжок нерозв’язним. Серія обнулилася, але рекорд збережено. Наступний ланцюжок буде новим.'],
'Неразрешимый ход.':['Unsolvable move.','Нерозв’язний хід.'],'Тупик':['Dead end','Глухий кут'],'Осталась одна плитка. Отмени последний ход или попробуй другой порядок с начала.':['One tile remains. Undo the last move or restart with a different order.','Залишилася одна плитка. Скасуй останній хід або спробуй інший порядок спочатку.'],
'Ход отменён. Попробуй другую пару.':['Move undone. Try another pair.','Хід скасовано. Спробуй іншу пару.'],'Эту цепочку уже нельзя очистить. Отмени один или несколько ходов.':['This chain can no longer be cleared. Undo one or more moves.','Цей ланцюжок уже не можна очистити. Скасуй один або кілька ходів.'],
'Равные плитки исчезнут. После этого остаётся путь к победе.':['Matching tiles will disappear, leaving a path to victory.','Однакові плитки зникнуть, і залишиться шлях до перемоги.'],
'Попробуй выделенную соседнюю пару.':['Try the highlighted adjacent pair.','Спробуй виділену сусідню пару.'],'Скопируй текст или отправь через меню телефона.':['Copy the text or share it from your phone.','Скопіюй текст або надішли через меню телефону.'],'Текст для отправки':['Text to share','Текст для надсилання'],'Копировать':['Copy','Копіювати'],'Скопировано!':['Copied!','Скопійовано!'],'Текст выделен — скопируй его вручную.':['Text selected — copy it manually.','Текст виділено — скопіюй його вручну.'],'Поделиться':['Share','Поділитися'],'Не удалось открыть меню отправки. Скопируй текст.':['Could not open sharing. Copy the text instead.','Не вдалося відкрити меню надсилання. Скопіюй текст.'],'Поделиться вызовом':['Share challenge','Поділитися викликом'],'Результат дня':['Daily result','Результат дня'],'Создай вызов':['Create a challenge','Створи виклик'],
'Введи от 4 до 10 чисел от 1 до 12. Решатель проверит, что цепочку можно очистить.':['Enter 4–10 numbers from 1 to 12. The solver will check whether the chain can be cleared.','Введи від 4 до 10 чисел від 1 до 12. Розв’язувач перевірить, чи можна очистити ланцюжок.'],'Цепочка':['Chain','Ланцюжок'],'Играть':['Play','Грати'],'Создать ссылку':['Create link','Створити посилання'],'Случайная':['Random','Випадкова'],
'Нужно 4–10 целых чисел от 1 до 12.':['Enter 4–10 integers from 1 to 12.','Потрібно 4–10 цілих чисел від 1 до 12.'],'Эта цепочка неразрешима. Попробуй заменить число.':['This chain is unsolvable. Try changing a number.','Цей ланцюжок нерозв’язний. Спробуй замінити число.'],
'Твоя ежедневная серия':['Your daily streak','Твоя щоденна серія'],'Реши сегодняшнюю цепочку, чтобы продлить серию.':['Solve today’s chain to extend your streak.','Розв’яжи сьогоднішній ланцюжок, щоб продовжити серію.'],'Сыграй первую партию — здесь появится история.':['Play your first game to see your history here.','Зіграй першу партію — тут з’явиться історія.'],'Победа':['Win','Перемога'],'Прервано':['Abandoned','Перервано'],'Завершено':['Finished','Завершено'],
'Пока нет сыгранных партий за этот период. График заполняется после игры.':['No games in this period yet. The chart updates after each game.','Поки немає зіграних партій за цей період. Графік заповнюється після гри.'],'Начальный':['Beginner','Початковий'],'Лёгкий':['Easy','Легкий'],'Средний':['Medium','Середній'],'Сложный':['Hard','Складний'],'Эксперт':['Expert','Експерт'],'Мастер':['Master','Майстер'],
'Кампания · 10 000 уровней':['Campaign · 10,000 levels','Кампанія · 10 000 рівнів'],'Уровни расположены по вычисленной сложности: больше ходов, больше вариантов и меньше верных путей.':['Levels are ranked by computed difficulty: more moves, more possibilities and fewer winning paths.','Рівні впорядковані за обчисленою складністю: більше ходів, більше варіантів і менше правильних шляхів.'],'Перейти к уровню':['Jump to level','Перейти до рівня'],'Предыдущие уровни':['Previous levels','Попередні рівні'],'Следующие уровни':['Next levels','Наступні рівні'],'Введи номер от 1 до 10 000.':['Enter a number from 1 to 10,000.','Введи номер від 1 до 10 000.'],
'Цель — убрать с поля абсолютно все числа. Нажми на одну плитку, затем на соседнюю.':['The goal is to clear every number. Tap one tile, then an adjacent tile.','Мета — прибрати з поля всі числа. Натисни одну плитку, потім сусідню.'],'Одинаковые числа':['Equal numbers','Однакові числа'],'4 и 4 исчезают. Остальные плитки сдвигаются.':['4 and 4 disappear. The remaining tiles slide together.','4 і 4 зникають. Решта плиток зсувається.'],'Разные числа':['Different numbers','Різні числа'],'7 и 3 превращаются в 4 — всегда положительная разность.':['7 and 3 become 4 — always the positive difference.','7 і 3 перетворюються на 4 — завжди додатна різниця.'],'Одна плитка — тупик':['One tile means a dead end','Одна плитка — глухий кут'],'Выбери другой порядок ходов. Можно отменить ход или использовать подсказку. Три звезды — минимальное число ходов без подсказок.':['Try a different order. Undo or use a hint. Three stars means solving in the minimum number of moves without hints.','Обери інший порядок ходів. Можна скасувати хід або використати підказку. Три зірки — мінімальна кількість ходів без підказок.'],'Результаты хранятся только в этом браузере. Ежедневная задача меняется в полночь UTC.':['Results are stored in this browser. The daily puzzle changes at midnight UTC.','Результати зберігаються лише в цьому браузері. Щоденне завдання змінюється опівночі UTC.'],'Некорректная ссылка вызова. Открыты обычные уровни.':['Invalid challenge link. Regular levels are open.','Некоректне посилання виклику. Відкрито звичайні рівні.']
};
let lang='en';try{const v=localStorage.getItem('echo-language');if(['en','ru','uk'].includes(v))lang=v;}catch{}
const patterns=[
[/^Уровень (\d+)$/,'Level $1','Рівень $1'],
[/^Цепочка (\d+)$/,'Chain $1','Ланцюжок $1'],
[/^Плитка (\d+): (\d+)$/,'Tile $1: $2','Плитка $1: $2'],
[/^Кампания · (.+)$/,'Campaign · $1','Кампанія · $1'],
[/^(\d{4}-\d{2}-\d{2}) · серия (\d+) дн\.$/,'$1 · streak: $2 days','$1 · серія: $2 дн.'],
[/^Рекорд: (\d+)$/,'Record: $1','Рекорд: $1'],
[/^(\d+) и (\d+) исчезли\.$/,'$1 and $2 disappeared.','$1 і $2 зникли.'],
[/^Ходов: (\d+) · цель: (\d+) · подсказок: (\d+)$/,'Moves: $1 · target: $2 · hints: $3','Ходи: $1 · ціль: $2 · підказки: $3'],
[/^Ходов: (\d+) · цель: (\d+)$/,'Moves: $1 · target: $2','Ходи: $1 · ціль: $2'],
[/^Твой результат: (\d+) ходов за ([\d:]+)\. Лучший на этом устройстве: (\d+) \/ ([\d:]+)\. Серия: (\d+) дн\.$/,'Your result: $1 moves in $2. Best on this device: $3 / $4. Streak: $5 days.','Твій результат: $1 ходів за $2. Найкращий на цьому пристрої: $3 / $4. Серія: $5 дн.'],
[/^Серия: (\d+) · рекорд: (\d+)$/,'Streak: $1 · record: $2','Серія: $1 · рекорд: $2'],
[/^Решено за (\d+) ходов и ([\d:]+)\. Можешь отправить эту цепочку другу\.$/,'Solved in $1 moves and $2. Send this chain to a friend.','Розв’язано за $1 ходів і $2. Можеш надіслати цей ланцюжок другові.'],
[/^Осталась плитка (\d+)\.$/,'Tile $1 remains.','Залишилася плитка $1.'],
[/^Разность (\d+) оставляет путь к победе\.$/,'The difference $1 leaves a path to victory.','Різниця $1 залишає шлях до перемоги.'],
[/^Сможешь очистить мою цепочку в Beyond Echo\? Цель — (\d+) ходов\. (.+)$/,'Can you clear my Beyond Echo chain? Target: $1 moves. $2','Зможеш очистити мій ланцюжок у Beyond Echo? Ціль — $1 ходів. $2'],
[/^Beyond Echo · (\d{4}-\d{2}-\d{2})\n(\d+) ходов · ([\d:]+) · серия (\d+) дн\.\n(.+)$/,'Beyond Echo · $1\n$2 moves · $3 · streak: $4 days\n$5','Beyond Echo · $1\n$2 ходів · $3 · серія $4 дн.\n$5'],
[/^Есть решение! Цель — (\d+) ходов\.$/,'Solvable! Target: $1 moves.','Є розв’язок! Ціль — $1 ходів.'],
[/^Текущая серия: (\d+) дн\. · Всего решено ежедневных задач: (\d+)$/,'Current streak: $1 days · Daily puzzles solved: $2','Поточна серія: $1 дн. · Розв’язано щоденних завдань: $2'],
[/^Попытки: (\d+) · Победы: (\d+)$/,'Attempts: $1 · Wins: $2','Спроби: $1 · Перемоги: $2'],
[/^(\d{4}-\d{2}-\d{2}) · Ходы: (\d+) · ([\d:]+)$/,'$1 · Moves: $2 · $3','$1 · Ходи: $2 · $3'],
[/^График партий и побед за (\d+) дней$/,'Games and wins over $1 days','Графік партій і перемог за $1 днів'],
[/^(\d{4}-\d{2}-\d{2}) — партий (\d+), побед (\d+)$/,'$1 — games: $2, wins: $3','$1 — партій $2, перемог $3'],
];
function translate(input){
 if(lang==='ru'||typeof input!=='string')return input;
 const leading=input.match(/^\s*/)[0],trailing=input.match(/\s*$/)[0],s=input.trim(),i=lang==='en'?0:1;
 if(!s)return input;
 if(dictionary[s])return leading+dictionary[s][i]+trailing;
 const difficulty=s.match(/^(Начальный|Лёгкий|Средний|Сложный|Эксперт|Мастер) · Цель: (\d+) ходов$/);
 if(difficulty)return leading+dictionary[difficulty[1]][i]+(lang==='en'?' · Target: '+difficulty[2]+' moves':' · Ціль: '+difficulty[2]+' ходів')+trailing;
 for(const [re,en,uk] of patterns){if(re.test(s)){let value=s.replace(re,lang==='en'?en:uk);if(lang==='en')value=value.replace(/(?<!\d)1 moves\b/g,'1 move').replace(/(?<!\d)1 days\b/g,'1 day');return leading+value+trailing;}}
 return input;
}
const texts=new WeakMap(),attributes=new WeakMap(),attrNames=['title','aria-label','placeholder','content'];
function updateText(n){let e=texts.get(n);if(!e||n.nodeValue!==e.last){e={raw:n.nodeValue,last:n.nodeValue};texts.set(n,e);}const next=translate(e.raw);e.last=next;if(n.nodeValue!==next)n.nodeValue=next;}
function updateAttr(el,name){if(!el.hasAttribute(name))return;let map=attributes.get(el);if(!map){map={};attributes.set(el,map);}let value=el.getAttribute(name),e=map[name];if(!e||value!==e.last)e=map[name]={raw:value,last:value};let next=translate(e.raw);e.last=next;if(value!==next)el.setAttribute(name,next);}
function walk(node){
 if(node.nodeType===3){if(!node.parentElement?.closest('script,style,textarea,option'))updateText(node);return;}
 if(node.nodeType!==1&&node.nodeType!==9)return;
 if(node.nodeType===1){if(node.matches('script,style,option'))return;for(const n of attrNames)updateAttr(node,n);if(node.dataset?.shareSource)node.value=translate(node.dataset.shareSource);}
 for(const ch of [...node.childNodes])walk(ch);
}
const select=document.getElementById('language');
function setLanguage(next){if(!['en','ru','uk'].includes(next))return;lang=next;document.documentElement.lang=lang;select.value=lang;try{localStorage.setItem('echo-language',lang);}catch{}walk(document.documentElement);}
select.addEventListener('change',()=>setLanguage(select.value));
setLanguage(lang);
const observer=new MutationObserver(changes=>{for(const m of changes){if(m.type==='characterData')walk(m.target);else if(m.type==='attributes')updateAttr(m.target,m.attributeName);else for(const n of m.addedNodes)walk(n);}});
observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrNames});
window.EchoI18n={translate,setLanguage,get language(){return lang;}};
})();
