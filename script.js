const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/X4UNQAUKT8';

// Add the label of the published link, never raw visitor parameters.
function withChecklistSource(lead) {
  if (typeof URLSearchParams !== 'function') return lead;
  const params = new URLSearchParams(location.search);
  const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
  if (one('utm_campaign') !== 'start27') return lead;
  const labels = new Map([
    ["max_1/channel", "MAX · Афиша Москва"],
    ["max_2/channel", "MAX · Москвичка · Московская Афиша"],
    ["max_3/channel", "MAX · Куда сходить в Москве Афиша Москвы"],
    ["max_4/channel", "MAX · Выходные в Подмосковье · Куда съездить"],
    ["qr/offline", "QR-код"],
    ["vk/post", "ВКонтакте"],
    ["partner/referral", "Партнёр"],
    ["maps/profile", "Карты"],
    ["message/reply", "Личное сообщение"],
    ["checklist/referral", "Памятка без метки площадки"]
  ]);
  const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
  return channel ? { ...lead, 'Метка источника': channel } : lead;
}
const TG_LINK = 'https://t.me/Zelenka13'; // резерв: если форма недоступна, текст заявки уходит Лене в личку
const BOT_LINK = 'https://t.me/Elena_Bachata_Salsa_Kizomba_bot';

(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===== меню =====
  const burger = $('#burger'), nav = $('#nav');
  burger && burger.addEventListener('click', () => {
    const open = burger.classList.toggle('is-open');
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('a', nav).forEach(a => a.addEventListener('click', () => {
    burger.classList.remove('is-open'); nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false');
  }));

  // ===== появление блоков: метку ставит только JS и только на найденные элементы =====
  if (!reduce && 'IntersectionObserver' in window) {
    const targets = '.hero__text > *, .key h2, .key__big, .key__list li, .sec__head > *, .f, .tbl, .pick, .group__pic, .group__text > *, .st, .reqs__head, .reqs__list li, .faq h2, details, .reviews h2, .reviews__body > *, .form__side > *, .fm';
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
    $$(targets).forEach((el, i) => {
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * .9 && r.bottom > 0) { el.dataset.reveal = ''; el.style.setProperty('--d', (i % 5) * 80 + 'ms'); requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in'))); return; }
      el.dataset.reveal = ''; io.observe(el);
    });
  }

  // ===== медленный сдвиг главной фотографии =====
  const pic = $('.hero__pic img');
  if (pic && !reduce) {
    let ticking = false;
    const upd = () => { const y = Math.min(scrollY, 700); pic.style.transform = 'translate3d(0,' + (y * .04).toFixed(1) + 'px,0) scale(1.08)'; ticking = false; };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  // ===== подбор формата =====
  const pick = $('#pick');
  if (pick) {
    const DATA = {
      msk: { ind: ['Индивидуальное занятие', '2700 ₽ за час', 'Один на один, свой темп и своя задача. Можно сразу идти на вечеринки.'],
             pair: ['Занятие для пары', '3200 ₽ за час', 'Всё занятие вы танцуете друг с другом, я обучаю и направляю.'] },
      dub: { ind: ['Индивидуальное занятие', '2000 ₽ за час', 'Один на один, свой темп и своя задача. Можно сразу идти на вечеринки.'],
             pair: ['Занятие для пары', '2500 ₽ за час', 'Всё занятие вы танцуете друг с другом, я обучаю и направляю.'],
             grp: ['Группа, парные танцы', '750 ₽', 'Студия «Элемент», ул. Попова, 7Б. Партнёров часто меняют по кругу.'],
             solo: ['Группа соло, леди стайл', '750 ₽', 'Женская группа в Дубне, пара не нужна. Студия «Элемент», ул. Попова, 7Б.'] }
    };
    const LABEL = { ind: 'Один на один', pair: 'Вдвоём, как пара', grp: 'В парную группу', solo: 'В группу соло' };
    const FORM_FMT = { ind: 'Индивидуальное занятие', pair: 'Занятие для пары', grp: 'Группа, парные танцы (Дубна)', solo: 'Группа соло, леди стайл (Дубна)' };
    const city = $('#pCity'), who = $('#pWho'), res = $('#pRes'), go = $('#pGo');
    const fill = () => {
      const keep = who.value;
      who.innerHTML = '';
      Object.keys(DATA[city.value]).forEach(k => { const o = document.createElement('option'); o.value = k; o.textContent = LABEL[k]; who.appendChild(o); });
      if (DATA[city.value][keep]) who.value = keep;
      show();
    };
    const show = () => {
      const d = DATA[city.value][who.value];
      res.innerHTML = '';
      const b = document.createElement('b'); b.textContent = d[1];
      const s = document.createElement('span'); s.textContent = d[0] + '. ' + d[2];
      res.append(b, s);
    };
    city.addEventListener('change', fill);
    who.addEventListener('change', show);
    go.addEventListener('click', () => {
      $('#fCity').value = city.value === 'msk' ? 'Москва' : 'Дубна';
      $('#fFormat').value = FORM_FMT[who.value];
    });
    fill();
    pick.hidden = false;
  }

  // ===== форма: Worker lead-relay -> Telegram =====
  const form = $('#leadForm');
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    {
      const fields = e.currentTarget.elements;
      if (fields._gotcha.value || e.currentTarget.querySelector('button[type="submit"]').disabled) return;
      const feedback = document.getElementById('msg');
      const contactField = fields.contact;
      const value = contactField.value.trim();
      const digits = value.replace(/\D/g, '');
      const phone = /^\+?[\d\s().–—-]+$/.test(value) && digits.length >= 8 && digits.length <= 15
        && (!/^\+7/.test(value) || digits.length === 11);
      const handle = /[\p{L}]/u.test(value) && value.length >= 3 && !/^(?:https?:\/\/)?t\.me\/?$/i.test(value);
      if (!fields.name.value.trim()) {
        feedback.textContent = 'Укажите, как к вам обращаться.';
        fields.name.focus();
        return;
      }
      if (!phone && !handle) {
        feedback.textContent = 'Укажите полный номер телефона или ник в Telegram.';
        contactField.focus();
        return;
      }
    }
    const btn = form.querySelector('button[type="submit"]'), orig = btn.textContent, msg = $('#msg');
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    msg.textContent = '';
    if (!payload.name.trim() || !payload.contact.trim()) { msg.textContent = 'Укажите имя и телефон или Telegram.'; return; }
    if (!form.consent.checked) { msg.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
    payload.phone = payload.contact;
    payload.comment = 'Город: ' + payload.city + '. Формат: ' + payload.format + (payload.comment ? '. ' + payload.comment : '');
    delete payload.consent; delete payload.city; delete payload.format;
    const tgText = 'Здравствуйте! Заявка с сайта. Имя: ' + payload.name + '. Контакт: ' + payload.contact + '. ' + payload.comment;
    const tgLink = TG_LINK + '?text=' + encodeURIComponent(tgText);
    btn.disabled = true; btn.textContent = 'Отправляем...';
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(withChecklistSource(payload)), signal: ctrl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      msg.textContent = 'Заявка отправлена. Лена скоро свяжется с вами.'; form.reset();
    } catch (err) {
      msg.textContent = 'Заявка не ушла автоматически. Отправьте её одним касанием в Telegram: ';
      const a = document.createElement('a'); a.href = tgLink; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'отправить Лене';
      msg.append(a, '. Текст уже готов, останется нажать «Отправить». Или напишите в бот: ');
      const b = document.createElement('a'); b.href = BOT_LINK; b.target = '_blank'; b.rel = 'noopener'; b.textContent = '@Elena_Bachata_Salsa_Kizomba_bot'; msg.append(b, '.');
    } finally {
      clearTimeout(timer); btn.disabled = false; btn.textContent = orig;
    }
  });
})();
