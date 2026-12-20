(function(){
  'use strict';
  if(document.getElementById('lenashya-chat')) return;
  var API_URL = window.LENASHYA_CHAT_API || '';
  var root=document.createElement('section');
  root.id='lenashya-chat';
  root.setAttribute('aria-label','Чат-помощник LENASHYA');
  root.innerHTML='<button class="lc-launch" type="button" aria-label="Открыть чат с помощником LENASHYA" aria-expanded="false"><img src="assets/img/bunny.jpg" alt=""></button>'+
    '<div class="lc-panel" role="dialog" aria-label="Помощник LENASHYA" aria-modal="false">'+
    '<header class="lc-head"><div class="lc-avatar"><img src="assets/img/bunny.jpg" alt=""></div><div class="lc-head-copy"><strong>Помощник LENASHYA</strong><span>Помогу сориентироваться по услугам</span></div><button class="lc-close" type="button" aria-label="Закрыть чат">×</button></header>'+
    '<div class="lc-messages" aria-live="polite"></div>'+
    '<div class="lc-quick"><button type="button" data-q="Сколько стоит дизайн визитки?">Стоимость визитки</button><button type="button" data-q="Какие услуги доступны?">Услуги</button><button type="button" data-q="Хочу оставить заявку">Оставить заявку</button></div>'+
    '<form class="lc-compose"><textarea rows="1" aria-label="Ваше сообщение" placeholder="Напишите сообщение…"></textarea><button class="lc-send" type="submit" aria-label="Отправить">➤</button></form>'+
    '<div class="lc-note">Предварительная информация. Точную стоимость и сроки Лена подтвердит после обсуждения задачи.</div></div>';
  document.body.appendChild(root);
  var launch=root.querySelector('.lc-launch'),panel=root.querySelector('.lc-panel'),close=root.querySelector('.lc-close'),messages=root.querySelector('.lc-messages'),form=root.querySelector('.lc-compose'),field=form.querySelector('textarea'),quick=root.querySelector('.lc-quick');
  function add(text,who){var el=document.createElement('div');el.className='lc-msg '+who;el.textContent=text;messages.appendChild(el);messages.scrollTop=messages.scrollHeight;return el;}
  function welcome(){if(!messages.children.length)add('Привет! Я помощник LENASHYA 🐰\n\nПодскажу по услугам и помогу подготовить заявку для Лены. Что хотите узнать?','bot');}
  function open(){root.classList.add('is-open');launch.setAttribute('aria-expanded','true');welcome();field.focus();}
  function shut(){root.classList.remove('is-open');launch.setAttribute('aria-expanded','false');launch.focus();}
  launch.addEventListener('click',open);close.addEventListener('click',shut);
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&root.classList.contains('is-open'))shut();});
  function localReply(text){
    var t=text.toLowerCase();
    if(/заявк|связ|заказать|хочу/.test(t))return 'Конечно! Напишите, пожалуйста, что нужно разработать, для какого проекта и как с вами связаться. Я передам запрос Лене. 🤍';
    if(/услуг|дела|разработ/.test(t))return 'Лена занимается бренд-стратегией, айдентикой и брендингом, презентациями, полиграфией, визуалом для соцсетей, а также дизайном мероприятий и наружной рекламы. Расскажите, что вам нужно — помогу сориентироваться.';
    if(/визитк|цен|стоим|сколько|прайс/.test(t))return 'Предварительная стоимость зависит от задачи: количества сторон, наличия фирменного стиля и объёма подготовки макета. Не хочу называть неподтверждённую цену — опишите задачу, и Лена уточнит расчёт.';
    if(/срок|быстро|когда/.test(t))return 'Срок зависит от объёма и сложности проекта. Напишите, к какой дате нужен результат, — Лена сможет оценить возможность выполнения.';
    return 'Понял! Чтобы не вводить вас в заблуждение, передам этот вопрос Лене. Можете добавить детали и оставить контакт — она свяжется с вами.';
  }
  async function send(text){
    text=(text||'').trim();if(!text)return;
    add(text,'user');field.value='';
    var waiting=add('Секунду, пожалуйста…','bot');
    if(API_URL){
      try{var res=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:text,history:Array.from(messages.children).slice(-8).map(function(x){return {role:x.classList.contains('user')?'user':'assistant',content:x.textContent};})})});if(!res.ok)throw new Error('HTTP '+res.status);var data=await res.json();waiting.textContent=data.reply||'Не удалось получить ответ. Оставьте заявку, и Лена свяжется с вами.';return;}
      catch(e){waiting.textContent='Сейчас не получилось получить ответ. Напишите, пожалуйста, заявку — Лена свяжется с вами.';return;}
    }
    waiting.textContent=localReply(text);
  }
  form.addEventListener('submit',function(e){e.preventDefault();send(field.value);});
  field.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit();}});
  quick.addEventListener('click',function(e){var b=e.target.closest('button[data-q]');if(!b)return;send(b.getAttribute('data-q'));});
})();