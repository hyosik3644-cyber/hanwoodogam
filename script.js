(function () {
  var MAIL = 'hwdg0701@gmail.com';
  var KAKAO_SHOP = 'https://open.kakao.com/o/gt32vyHi';   // 개인 구매 · 선물세트 구매 오픈채팅
  var page = document.body.dataset.page;

  // 오른쪽 아래 카카오톡 오픈채팅 버튼 (모든 페이지)
  var kakao = document.createElement('a');
  kakao.className = 'kakao-float';
  kakao.href = KAKAO_SHOP;
  kakao.target = '_blank';
  kakao.rel = 'noopener';
  kakao.setAttribute('aria-label', '카카오톡 오픈채팅으로 문의하기');
  kakao.innerHTML =
    '<svg viewBox="0 0 40 36" aria-hidden="true"><path d="M20 2C9.5 2 1 8.6 1 16.8c0 5.3 3.6 10 9 12.6l-1.8 6.4c-.2.6.5 1.1 1 .7l7.6-5c1 .1 2.1.2 3.2.2 10.5 0 19-6.6 19-14.9S30.5 2 20 2z" fill="#3a1d1d"/>' +
    '<text x="20" y="20.5" text-anchor="middle" font-family="Arial, sans-serif" font-size="9.5" font-weight="700" fill="#fee500">TALK</text></svg>' +
    '<span class="kakao-float-label">카톡 문의</span>';
  document.body.appendChild(kakao);
  var header = document.querySelector('.site-header');
  var nav = document.getElementById('nav');
  // 현재 페이지 / 카테고리 메뉴 표시
  function markNav() {
    nav.querySelectorAll('a').forEach(function (a) { a.classList.remove('active'); });
    var sel = '[data-nav="' + page + '"]';
    if (page === 'products') sel = '[data-cat="' + (location.hash.slice(1) || 'all') + '"]';
    var cur = nav.querySelector(sel);
    if (cur) {
      cur.classList.add('active');
      if (cur.scrollIntoView && nav.scrollWidth > nav.clientWidth) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
  }
  markNav();
  window.addEventListener('hashchange', markNav);

  // 스크롤하면 상단 메뉴에 그림자
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 10); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // 메인 사진 슬라이드 (6초마다 넘김, 마우스를 올리면 멈춤)
  var slider = document.querySelector('.hero-slider');
  if (slider) {
    var slides = slider.querySelectorAll('.slide');
    var dots = slider.querySelectorAll('.slide-dots button');
    var idx = 0, timer = null;
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function show(n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) {
        var on = i === idx;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-hidden', on ? 'false' : 'true');
        var link = s.querySelector('a'); if (link) link.tabIndex = on ? 0 : -1;
      });
      dots.forEach(function (d, i) { d.classList.toggle('on', i === idx); d.setAttribute('aria-selected', i === idx ? 'true' : 'false'); });
    }
    function play() { if (still) return; stop(); timer = setInterval(function () { show(idx + 1); }, 6000); }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    slider.querySelector('.prev').addEventListener('click', function () { show(idx - 1); play(); });
    slider.querySelector('.next').addEventListener('click', function () { show(idx + 1); play(); });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { show(i); play(); }); });
    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', play);
    // 휴대폰에서 손가락으로 밀어 넘기기
    var x0 = null;
    slider.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; stop(); }, { passive: true });
    slider.addEventListener('touchend', function (e) {
      if (x0 !== null) { var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1)); }
      x0 = null; play();
    });
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : play(); });
    play();
  }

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
        markNav();
      });
    });
    filter(location.hash.slice(1) || 'all');
    window.addEventListener('hashchange', function () { filter(location.hash.slice(1) || 'all'); });
  }

  // 구매문의 폼: 문의 종류에 따라 카카오톡 대화방으로 연결
  // KAKAO_BIZ 가 비어 있으면 기업 문의는 이메일로 받음
  var KAKAO_BIZ = '';                                      // 식당 납품 · 입점 · 기업 단체선물 · 팝업 (대표 카톡)
  var SHOP_TYPES = ['개인 구매', '선물세트 구매'];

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
    var btn = document.getElementById('submitBtn');
    var sent = document.getElementById('sentBox');
    var sentText = document.getElementById('sentText');
    var sentOpen = document.getElementById('sentOpen');
    var sentMsg = document.getElementById('sentMsg');

    function route(type) {
      if (SHOP_TYPES.indexOf(type) > -1) return { kind: 'kakao', url: KAKAO_SHOP, label: '카카오톡 오픈채팅으로 문의하기', place: '한우도감 오픈채팅방' };
      if (KAKAO_BIZ) return { kind: 'kakao', url: KAKAO_BIZ, label: '대표 카카오톡으로 문의하기', place: '대표 카카오톡' };
      return { kind: 'mail', label: '이메일로 문의하기' };
    }
    function currentType() { return (form.querySelector('input[name="type"]:checked') || {}).value; }
    function updateBtn() { var t = currentType(); btn.textContent = t ? route(t).label : '문의 보내기'; }
    form.querySelectorAll('input[name="type"]').forEach(function (el) { el.addEventListener('change', updateBtn); });
    updateBtn();

    function legacyCopy(text) {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta); return ok;
    }
    function copy(text) {
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
      }
      return Promise.resolve(legacyCopy(text));
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var type = currentType();
      var missing = [];
      if (!type) missing.push('문의 종류');
      if (!f.name.value.trim()) missing.push('이름');
      if (!f.phone.value.trim()) missing.push('연락처');
      if (!f.message.value.trim()) missing.push('문의 내용');
      if (missing.length) { err.textContent = missing.join(', ') + '을(를) 입력해 주세요.'; return; }
      if (!f.agree.checked) { err.textContent = '개인정보 수집 · 이용에 동의해 주세요.'; return; }
      err.textContent = '';
      var text = [
        '[한우도감 문의] ' + type,
        '이름: ' + f.name.value.trim(),
        '연락처: ' + f.phone.value.trim(),
        '회사 · 상호명: ' + (f.company.value.trim() || '-'),
        '관심 제품: ' + (f.product.value || '-'),
        '예상 수량: ' + (f.qty.value.trim() || '-'),
        '희망 날짜: ' + (f.date.value || '-'),
        '',
        f.message.value.trim()
      ].join('\n');

      var to = route(type);
      if (to.kind === 'mail') {
        var subject = '[한우도감 문의] ' + type + ' - ' + f.name.value.trim();
        location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
        return;
      }
      // 카카오톡은 글을 미리 채울 수 없어서, 내용을 복사해 두고 대화방을 연다
      sentText.value = text;
      sentOpen.href = to.url;
      sentOpen.textContent = to.place + ' 열기';
      sent.hidden = false;
      sentMsg.textContent = '문의 내용을 복사하는 중이에요…';
      copy(text).then(function (ok) {
        sentMsg.textContent = ok
          ? '문의 내용이 복사됐어요. 카카오톡 대화창에 붙여넣기 해서 보내주세요.'
          : '아래 문의 내용을 길게 눌러 복사한 뒤, 카카오톡 대화창에 붙여넣어 주세요.';
      });
      window.open(to.url, '_blank');
      sent.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
})();
