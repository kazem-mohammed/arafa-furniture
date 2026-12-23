/* معرض عرفة للأثاث — interactions
   لا مكتبات خارجية. حركة خفيفة + روابط واتساب + فورم الاستفسار. */

(function () {
  'use strict';

  var CONFIG = {
    whatsapp: '201226126344',
    phone: '+201226126344',
    defaultMessage: 'مرحبًا معرض عرفة للأثاث، أريد الاستفسار عن المنتجات المتاحة والعروض.',
    // ضع المعرّفات هنا بعد إنشاء الحملات — تُحمّل السكربتات فقط عند وجود قيمة.
    gtmId: '',        // مثال: 'GTM-XXXXXX'
    ga4Id: '',        // مثال: 'G-XXXXXXXXXX'
    metaPixelId: ''   // مثال: '1234567890'
  };

  /* ---------- analytics layer ---------- */
  window.dataLayer = window.dataLayer || [];
  function track(event, params) {
    window.dataLayer.push(Object.assign({ event: event }, params || {}));
    if (typeof window.gtag === 'function' && CONFIG.ga4Id) {
      window.gtag('event', event, params || {});
    }
    if (typeof window.fbq === 'function' && CONFIG.metaPixelId) {
      var map = { PageView: 'PageView', WhatsAppClick: 'Contact', PhoneCallClick: 'Contact', LeadFormStart: 'InitiateCheckout', Lead: 'Lead' };
      if (map[event]) window.fbq('track', map[event], params || {});
    }
  }
  track('PageView', { page: location.pathname });

  /* ---------- whatsapp links ---------- */
  function waUrl(text) {
    return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(text);
  }

  function decorate() {
    var links = document.querySelectorAll('.js-wa');
    for (var i = 0; i < links.length; i++) {
      var el = links[i];
      var msg = CONFIG.defaultMessage;
      var product = el.getAttribute('data-product');
      if (product) {
        msg = 'مرحبًا معرض عرفة للأثاث، أريد الاستفسار عن «' + product + '» ومعرفة سعره والمتاح منه.';
      } else if (el.getAttribute('data-offer')) {
        msg = 'مرحبًا معرض عرفة للأثاث، أريد معرفة العروض الحالية المتاحة.';
      }
      el.setAttribute('href', waUrl(msg));
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener');
    }
  }
  decorate();

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (a.classList.contains('js-wa') || href.indexOf('wa.me') > -1) {
      track('WhatsAppClick', {
        link_text: (a.textContent || '').trim().slice(0, 60),
        product: a.getAttribute('data-product') || undefined,
        placement: a.closest('.hero') ? 'hero' : a.closest('.card') ? 'product_card' : a.closest('.fab') ? 'fab' : 'other'
      });
    } else if (href.indexOf('tel:') === 0) {
      track('PhoneCallClick', { placement: a.closest('.topbar') ? 'topbar' : a.closest('.contact') ? 'contact' : 'other' });
    }
  });

  /* ---------- header ---------- */
  var header = document.getElementById('siteHeader');
  var burger = document.getElementById('burger');
  var mobileNav = document.getElementById('mobileNav');

  if (burger && mobileNav) {
    burger.addEventListener('click', function () {
      var open = mobileNav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    });
    mobileNav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        mobileNav.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    });
  }

  var lastY = 0;
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (header) header.classList.toggle('is-stuck', y > 8);
    if (heroImg && !reduce && y < window.innerHeight * 1.2) {
      heroImg.style.transform = 'scale(1.06) translateY(' + (y * 0.12).toFixed(1) + 'px)';
    }
    lastY = y;
  }

  /* ---------- reveal ---------- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = document.querySelectorAll('.reveal');
  var heroImg = document.querySelector('.hero-media img');

  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- category filter ---------- */
  var cards = Array.prototype.slice.call(document.querySelectorAll('.products .card'));
  cards.forEach(function (c) {
    var cat = c.querySelector('.card-cat');
    if (cat) c.setAttribute('data-cat', cat.textContent.trim());
  });

  var grid = document.querySelector('.products');
  var resetBar = null;

  function removeBar() {
    if (resetBar) { resetBar.remove(); resetBar = null; }
  }

  function clearFilter() {
    cards.forEach(function (c) { c.style.display = ''; });
    removeBar();
  }

  function showReset(name) {
    removeBar();
    resetBar = document.createElement('div');
    resetBar.style.cssText = 'display:flex;align-items:center;gap:12px;margin-block-end:22px;font-size:14px;color:#0f2740;font-weight:700;flex-wrap:wrap';
    var label = document.createElement('span');
    label.textContent = 'بنعرض قسم: ' + name;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = 'إظهار كل الأقسام';
    btn.style.cssText = 'border:1px solid rgba(15,39,64,.28);background:none;padding:7px 14px;border-radius:2px;cursor:pointer;font-size:13px;font-weight:700;color:#0f2740';
    btn.addEventListener('click', clearFilter);
    resetBar.appendChild(label);
    resetBar.appendChild(btn);
    grid.parentNode.insertBefore(resetBar, grid);
  }

  document.querySelectorAll('.cat').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var name = (link.getAttribute('data-cat') || '').trim();
      if (!name) return;
      var matches = cards.filter(function (c) { return c.getAttribute('data-cat') === name; });
      if (!matches.length) return; // لو مفيش قطع مطابقة، نخلي الرابط يشتغل عادي
      e.preventDefault();
      cards.forEach(function (c) { c.style.display = 'none'; });
      matches.forEach(function (c) { c.style.display = ''; c.classList.add('is-in'); });
      showReset(name);
      var target = document.getElementById('products');
      if (target) target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  });

  /* ---------- lead form ---------- */
  var form = document.getElementById('leadForm');
  if (!form) return;

  var ok = document.getElementById('formOk');
  var okWa = document.getElementById('okWa');
  var started = false;
  var EG_PHONE = /^(?:\+?20|0)?1[0125][0-9]{8}$/;

  function normalizePhone(raw) {
    return (raw || '').replace(/[\s\-().]/g, '').replace(/^\+?20/, '0');
  }

  function setError(fieldId, on) {
    var f = document.getElementById(fieldId);
    if (f) f.classList.toggle('has-error', !!on);
  }

  form.addEventListener('focusin', function () {
    if (!started) { started = true; track('LeadFormStart', {}); }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.name.value.trim();
    var phoneRaw = form.phone.value.trim();
    var phone = normalizePhone(phoneRaw);
    var type = form.type.value;
    var budget = form.budget.value;
    var details = form.details.value.trim();

    var bad = false;
    if (name.length < 2) { setError('f-name', true); bad = true; } else { setError('f-name', false); }
    if (!EG_PHONE.test(phoneRaw.replace(/[\s\-().]/g, ''))) { setError('f-phone', true); bad = true; } else { setError('f-phone', false); }
    if (bad) {
      var firstBad = form.querySelector('.has-error input, .has-error select');
      if (firstBad) firstBad.focus();
      return;
    }

    var lines = [
      'مرحبًا معرض عرفة للأثاث، أريد طلب التواصل معي.',
      '',
      'الاسم: ' + name,
      'رقم الهاتف: ' + phone,
      type ? 'نوع الأثاث: ' + type : '',
      budget ? 'الميزانية التقريبية: ' + budget : '',
      details ? 'تفاصيل: ' + details : ''
    ].filter(function (l) { return l !== ''; });

    var text = lines.join('\n');
    var url = waUrl(text);

    // حفظ محلي احتياطي (لا يُرسل لخادم)
    try {
      var key = 'arafa_leads';
      var all = JSON.parse(localStorage.getItem(key) || '[]');
      all.push({ name: name, phone: phone, type: type, budget: budget, details: details, at: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(all.slice(-20)));
    } catch (err) { /* التخزين المحلي قد يكون مقفول */ }

    track('Lead', { furniture_type: type || 'غير محدد', has_budget: !!budget, has_details: !!details });

    if (okWa) okWa.setAttribute('href', url);
    if (ok) ok.classList.add('is-on');
    window.open(url, '_blank', 'noopener');
    form.reset();
  });

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
