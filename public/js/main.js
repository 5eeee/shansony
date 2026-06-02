(function () {
  'use strict';

  var config = window.SHANSONY_CONFIG || {};
  var waPhone = (config.whatsappPhone || '').replace(/\D/g, '');
  var tgUser = (config.telegramUsername || 'shansony').replace(/^@/, '');

  function buildWaUrl(text) {
    if (!waPhone) return 'https://wa.me/';
    var u = new URL('/' + waPhone, 'https://wa.me/');
    if (text) u.searchParams.set('text', text);
    return u.toString();
  }

  function setWaLinks() {
    var prefilled = 'Здравствуйте! Хочу получить расчёт по поставке (Shansony).';
    document.querySelectorAll('[data-wa-prefill]').forEach(function (a) {
      a.setAttribute('href', waPhone ? buildWaUrl(prefilled) : '#contact');
    });
    var tg = document.querySelectorAll('.btn--tg, [data-tg-link]');
    tg.forEach(function (el) {
      el.setAttribute('href', 'https://t.me/' + encodeURIComponent(tgUser));
    });
  }

  function initNav() {
    var toggle = document.querySelector('.nav-toggle');
    var drawer = document.getElementById('nav-drawer');
    if (!toggle || !drawer) return;

    function openNav() {
      drawer.hidden = false;
      document.body.classList.add('nav-open');
      toggle.setAttribute('aria-expanded', 'true');
    }

    function closeNav() {
      drawer.hidden = true;
      document.body.classList.remove('nav-open');
      toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.addEventListener('click', function () {
      if (drawer.hidden) openNav();
      else closeNav();
    });

    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeNav);
    });
  }

  function initForm() {
    var form = document.getElementById('lead-form');
    var hint = document.getElementById('form-hint');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('f-name') && document.getElementById('f-name').value) || '';
      var phone = (document.getElementById('f-phone') && document.getElementById('f-phone').value) || '';
      var comment = (document.getElementById('f-comment') && document.getElementById('f-comment').value) || '';

      if (!name.trim() || !phone.trim()) {
        form.reportValidity();
        return;
      }

      var lines = [
        'Заявка с сайта Shansony',
        'Имя: ' + name.trim(),
        'Контакт: ' + phone.trim()
      ];
      if (comment.trim()) lines.push('Комментарий: ' + comment.trim());

      var text = lines.join('\n');
      if (!waPhone) {
        if (hint) {
          hint.textContent =
            'Текст заявки скопирован. Вставьте в WhatsApp или Telegram. Добавьте whatsappPhone в public/js/config.js, чтобы открывать чат в один клик.';
        }
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text);
          } else {
            var ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.left = '-9999px';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
          }
        } catch (err) { /* */ }
        return;
      }

      window.open(buildWaUrl(text), '_blank', 'noopener,noreferrer');
    });
  }

  setWaLinks();
  (function formHint() {
    var hint = document.getElementById('form-hint');
    if (hint && !waPhone) {
      hint.textContent =
        'Укажите номер WhatsApp в public/js/config.js. Пока номер не задан, текст заявки копируется в буфер — вставьте в мессенджер.';
    }
  })();
  initNav();
  initForm();
})();
