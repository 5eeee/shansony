/**
 * Категории с сервера GET /api/categories. При офлайн-открытии index.html — запасной список.
 */
(function () {
  var DEFAULT = [
    { id: 'local-1', name: 'Расходники для кофеен', description: 'стаканы, крышки, мешалки, одноразовая посуда', order: 0 },
    { id: 'local-2', name: 'Упаковка для флористики', description: 'коробки, ленты, пакеты, материалы под бренд', order: 1 },
    { id: 'local-3', name: 'Индивидуальные заказы', description: 'по чертежам, референсам и брифу', order: 2 }
  ];

  function render(list, el) {
    if (!el) return;
    el.innerHTML = '';
    (list || []).forEach(function (c, i) {
      var li = document.createElement('li');
      li.className = 'cat reveal';
      li.style.transitionDelay = Math.min(i * 0.06, 0.45) + 's';
      li.innerHTML = '<span class="cat__name">' + esc(c.name) + '</span><span class="cat__desc">' + esc(c.description || '') + '</span>';
      el.appendChild(li);
    });
    if (window.ShanSonyAnimations && window.ShanSonyAnimations.refreshReveal) {
      window.ShanSonyAnimations.refreshReveal();
    }
  }

  function esc(s) {
    if (!s) return '';
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function run() {
    var el = document.getElementById('category-list');
    if (!el) return;
    if (el.dataset && el.dataset.hydrated === '1') return;
    el.dataset.hydrated = '1';
    el.innerHTML = '<li class="cat cat--skeleton" aria-hidden="true"><span class="skeleton"></span><span class="skeleton sm"></span></li><li class="cat cat--skeleton" aria-hidden="true"><span class="skeleton"></span><span class="skeleton sm"></span></li><li class="cat cat--skeleton" aria-hidden="true"><span class="skeleton"></span><span class="skeleton sm"></span></li>';

    fetch('/api/categories', { credentials: 'same-origin' })
      .then(function (r) {
        if (!r.ok) throw new Error('no api');
        return r.json();
      })
      .then(function (data) {
        var arr = (data && data.categories) || [];
        if (arr.length) return render(arr, el);
        render(DEFAULT, el);
      })
      .catch(function () {
        render(DEFAULT, el);
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
