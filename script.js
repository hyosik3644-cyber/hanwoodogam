(function () {
  var MAIL = 'hwdg0701@gmail.com';
  var page = document.body.dataset.page;
  var header = document.querySelector('.site-header');
  var nav = document.getElementById('nav');
  var menuBtn = document.getElementById('menuBtn');

  // 현재 페이지 메뉴 표시
  var cur = nav.querySelector('[data-nav="' + page + '"]');
  if (cur && !cur.classList.contains('nav-cta')) cur.classList.add('active');

  // 스크롤하면 상단 메뉴에 배경
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 40); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // 모바일 메뉴
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  // 스크롤 시 부드럽게 나타나기
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el, i) { el.style.transitionDelay = ((i % 3) * 0.08) + 's'; io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  document.querySelectorAll('.year').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // 제품 카테고리 탭
  var tabs = document.querySelectorAll('.tab');
  if (tabs.length) {
    var products = document.querySelectorAll('.product');
    function filter(cat) {
      var found = false;
      tabs.forEach(function (t) {
        var on = t.dataset.filter === cat;
        if (on) found = true;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', String(on));
      });
      if (!found) return filter('all');
      products.forEach(function (p) {
        var show = cat === 'all' || p.dataset.cat.split(' ').indexOf(cat) > -1;
        p.classList.toggle('hide', !show);
      });
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        filter(t.dataset.filter);
        history.replaceState(null, '', t.dataset.filter === 'all' ? 'products.html' : '#' + t.dataset.filter);
      });
    });
    filter(location.hash.slice(1) || 'all');
    window.addEventListener('hashchange', function () { filter(location.hash.slice(1) || 'all'); });
  }

  // 구매문의 폼
  var form = document.getElementById('inquiryForm');
  if (form) {
    var q = new URLSearchParams(location.search);
    if (q.get('type')) {
      var r = form.querySelector('input[name="type"][value="' + q.get('type') + '"]');
      if (r) r.checked = true;
    }
    if (q.get('item')) {
      var sel = form.elements.product;
      for (var i = 0; i < sel.options.length; i++) if (sel.options[i].text === q.get('item')) sel.selectedIndex = i;
    }
    var err = document.getElementById('formError');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var type = (form.querySelector('input[name="type"]:checked') || {}).value;
      var missing = [];
      if (!type) missing.push('문의 종류');
      if (!f.name.value.trim()) missing.push('이름');
      if (!f.phone.value.trim()) missing.push('연락처');
      if (!f.message.value.trim()) missing.push('문의 내용');
      if (missing.length) { err.textContent = missing.join(', ') + '을(를) 입력해 주세요.'; return; }
      if (!f.agree.checked) { err.textContent = '개인정보 수집 · 이용에 동의해 주세요.'; return; }
      err.textContent = '';
      var lines = [
        '[문의 종류] ' + type,
        '[이름] ' + f.name.value.trim(),
        '[연락처] ' + f.phone.value.trim(),
        '[회사 · 상호명] ' + (f.company.value.trim() || '-'),
        '[관심 제품] ' + (f.product.value || '-'),
        '[예상 수량] ' + (f.qty.value.trim() || '-'),
        '[희망 날짜] ' + (f.date.value || '-'),
        '',
        '[문의 내용]',
        f.message.value.trim()
      ];
      var subject = '[한우도감 구매문의] ' + type + ' - ' + f.name.value.trim();
      location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
    });
  }
})();
