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
const TG_LINK = 'https://t.me/Zelenka13'; // прямой чат Лены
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
  // Keep the draft in the page. Only the visitor can copy it into a chat.
  function clearContactDraft() {
    const draft = form.querySelector('[data-contact-draft]');
    if (draft) {
      draft.remove();
      form.querySelector('[role="status"]').textContent = '';
    }
  }

  function showContactDraft(feedback, text, destination) {
    clearContactDraft();
    feedback.textContent = 'Не удалось подтвердить отправку. Данные остались в форме. Можно написать в Telegram.';
    const add = (tag, content, parent) => {
      const node = document.createElement(tag);
      node.textContent = content;
      parent.append(node);
      return node;
    };
    const panel = document.createElement('div');
    panel.dataset.contactDraft = '';
    panel.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr);gap:10px;min-width:0;max-width:100%;font-size:16px;line-height:1.45;overflow-wrap:anywhere';
    const caption = add('label', 'Сообщение для Лены', panel);
    caption.htmlFor = 'contactDraftText';
    const editor = add('textarea', '', panel);
    editor.id = caption.htmlFor;
    editor.rows = 5;
    editor.autocomplete = 'off';
    editor.style.cssText = 'display:block;width:100%;min-width:0;max-width:100%;box-sizing:border-box;resize:vertical;font:inherit;line-height:1.45;min-height:8em;text-transform:none';
    editor.value = text;
    const actions = add('div', '', panel);
    actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center';
    const copy = add('button', 'Скопировать текст', actions);
    copy.type = 'button';
    copy.style.cssText = 'font:inherit;font-weight:600;background:transparent;color:inherit;border:1px solid currentColor;border-radius:8px;min-height:44px;min-width:0;max-width:100%;padding:8px 14px;cursor:pointer;white-space:normal';
    const chat = (address, title) => {
      const link = add('a', title, actions);
      link.href = address;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.style.cssText = 'display:inline-flex;align-items:center;min-height:44px;max-width:100%;color:inherit;text-decoration:underline;text-underline-offset:3px;white-space:normal';
    };
    chat(destination, 'Открыть Telegram');
    chat(BOT_LINK, 'Открыть бот Лены');
    const hint = add('span', '', panel);
    hint.setAttribute('role', 'status');
    const beforeCopy = 'Проверьте текст, скопируйте его и вставьте в чат. Сообщение отправляете вы.';
    hint.textContent = beforeCopy;
    editor.addEventListener('input', () => { hint.textContent = beforeCopy; });
    copy.addEventListener('click', async () => {
      const current = editor.value.trim();
      if (!current) {
        hint.textContent = 'Введите сообщение для копирования.';
        editor.focus();
        return;
      }
      try {
        await navigator.clipboard.writeText(current);
        if (editor.value.trim() === current) hint.textContent = 'Текст скопирован. Откройте Telegram и вставьте его в чат.';
      } catch {
        editor.focus();
        editor.select();
        hint.textContent = 'Текст выделен. Выберите «Копировать» и вставьте его в чат.';
      }
    });
    feedback.after(panel);
  }

  if (form) {
    form.addEventListener('reset', clearContactDraft);
    form.addEventListener('input', e => {
      if (!e.target.closest('[data-contact-draft]')) clearContactDraft();
    });
  }


  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    clearContactDraft();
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
    const chatDraft = ['Лена, здравствуйте! Интересуют занятия танцами.', payload.city + ' · ' + payload.format].concat(payload.comment).filter(Boolean).join('\n');
    payload.phone = payload.contact;
    payload.comment = 'Город: ' + payload.city + '. Формат: ' + payload.format + (payload.comment ? '. ' + payload.comment : '');
    delete payload.consent; delete payload.city; delete payload.format;
    btn.disabled = true; btn.textContent = 'Отправляем...';
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(withChecklistSource(payload)), signal: ctrl.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const receipt = await r.json();
      if (!receipt || receipt.ok !== true) throw new Error('No delivery confirmation');
      msg.textContent = 'Заявка отправлена. Лена скоро свяжется с вами.'; form.reset();
    } catch (err) {
      showContactDraft(msg, chatDraft, TG_LINK);
    } finally {
      clearTimeout(timer); btn.disabled = false; btn.textContent = orig;
    }
  });
})();
