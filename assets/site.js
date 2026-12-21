/* Clean, hand-written JS for the static Stanton Tree Service site.
   Builds a custom mobile menu (the original Elementor menu JS was stripped during
   malware cleanup). Clones the existing menu links into our own overlay panel so it
   always works, regardless of Elementor's internal CSS. No external calls, with one
   exception added 21 Dec 2026: the Google favorites block at the end of this file. */
(function () {
  function onReady(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  var css =
    '#stanton-mm{display:none;position:fixed;inset:0;background:#fff;z-index:99999;overflow-y:auto;padding:74px 0 40px;-webkit-overflow-scrolling:touch;}' +
    '#stanton-mm.open{display:block;}' +
    '#stanton-mm ul{list-style:none;margin:0;padding:0;}' +
    '#stanton-mm li{border-bottom:1px solid #eef0ee;}' +
    '#stanton-mm a{display:block;padding:14px 24px;color:#243b2e;text-decoration:none;font-size:17px;font-weight:600;}' +
    '#stanton-mm .sub-menu{background:#f7faf8;}' +
    '#stanton-mm .sub-menu a{padding-left:42px;font-size:15px;font-weight:500;color:#4a5f53;}' +
    '#stanton-mm .sub-menu .sub-menu a{padding-left:60px;}' +
    '#stanton-mm-close{position:fixed;top:18px;right:20px;width:40px;height:40px;border:none;background:#e8f0ea;border-radius:8px;font-size:26px;line-height:40px;color:#243b2e;z-index:100000;cursor:pointer;display:none;}' +
    '#stanton-mm.open ~ #stanton-mm-close,#stanton-mm-close.show{display:block;}' +
    // Desktop dropdown on hover (Elementor's toggle JS was stripped).
    '.elementor-nav-menu--main .menu-item-has-children{position:relative;}' +
    // Keep the submenu open while hovering the parent OR while the JS grace-period class is on.
    '.elementor-nav-menu--main .menu-item-has-children:hover>.sub-menu,.elementor-nav-menu--main .menu-item-has-children.st-open>.sub-menu{display:block !important;top:100% !important;left:0 !important;opacity:1 !important;visibility:visible !important;}' +
    '.elementor-nav-menu--main .sub-menu .menu-item-has-children:hover>.sub-menu,.elementor-nav-menu--main .sub-menu .menu-item-has-children.st-open>.sub-menu{display:block !important;top:0 !important;left:100% !important;}' +
    // Hide the two empty placeholder boxes the original developer left blank (About + Service Areas sections).
    '.elementor-element-2125223,.elementor-element-cce275d{display:none !important;}' +
    '.elementor-nav-menu--main .sub-menu{background:#ffffff !important;width:400px !important;min-width:400px !important;max-width:420px !important;padding:8px 0 !important;margin:0 !important;border-radius:10px !important;box-shadow:0 12px 32px rgba(20,40,30,.18) !important;list-style:none !important;z-index:9999 !important;overflow:hidden !important;}' +
    '.elementor-nav-menu--main .sub-menu li{display:block !important;margin:0 !important;width:100% !important;}' +
    '.elementor-nav-menu--main .sub-menu a{display:block !important;width:100% !important;box-sizing:border-box !important;padding:10px 20px !important;color:#243b2e !important;font-size:14px !important;line-height:1.45 !important;white-space:normal !important;overflow-wrap:break-word !important;background:#ffffff !important;}' +
    '.elementor-nav-menu--main .sub-menu a:hover{background:#eef6f0 !important;color:#1c7a43 !important;}' +
    // Blog/post card thumbnails: fill the card area (no gray gap).
    '.elementor-post__thumbnail img{position:absolute !important;left:0 !important;top:0 !important;inset:0 !important;width:100% !important;height:100% !important;object-fit:cover !important;transform:none !important;max-height:none !important;}';
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  onReady(function () {
    // Find the richest menu list to clone (the one with the most links).
    var lists = Array.from(document.querySelectorAll('ul.elementor-nav-menu'));
    var source = lists.sort(function (a, b) {
      return b.querySelectorAll('a').length - a.querySelectorAll('a').length;
    })[0];
    if (!source) return;

    var panel = document.createElement('div');
    panel.id = 'stanton-mm';
    var cloned = source.cloneNode(true);
    // strip elementor classes that might carry weird styles, keep structure
    panel.appendChild(cloned);
    document.body.appendChild(panel);

    var close = document.createElement('button');
    close.id = 'stanton-mm-close';
    close.setAttribute('aria-label', 'Close menu');
    close.innerHTML = '&times;';
    document.body.appendChild(close);

    function setOpen(open) {
      panel.classList.toggle('open', open);
      close.classList.toggle('show', open);
      document.body.style.overflow = open ? 'hidden' : '';
    }

    document.querySelectorAll('.elementor-menu-toggle').forEach(function (toggle) {
      toggle.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        setOpen(!panel.classList.contains('open'));
      });
    });
    close.addEventListener('click', function () { setOpen(false); });
    // close when a real link is tapped
    panel.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (a && a.getAttribute('href') && a.getAttribute('href') !== '#') setOpen(false);
    });

    // Desktop dropdowns: Elementor forces a 22px margin on the panel, leaving a dead
    // strip between menu and panel where another element steals the hover (menu closed
    // before you could click). Kill the margin inline (beats any stylesheet) and add a
    // 350ms grace period so brief mouse slips don't close the menu.
    document.querySelectorAll('.elementor-nav-menu--main .menu-item-has-children').forEach(function (li) {
      var sub = li.querySelector(':scope > .sub-menu');
      if (sub) {
        sub.style.setProperty('margin', '0', 'important');
        sub.style.setProperty('padding-top', '8px', 'important');
      }
      var timer = null;
      li.addEventListener('mouseenter', function () {
        if (timer) { clearTimeout(timer); timer = null; }
        li.classList.add('st-open');
      });
      li.addEventListener('mouseleave', function () {
        timer = setTimeout(function () { li.classList.remove('st-open'); }, 350);
      });
    });

    // Align the homepage "Why Stanton" reasons grid: the original has an empty
    // leading + trailing grid cell that pushes the reasons out of line. Hide the
    // empty cells so the 7 reasons flow cleanly from the left.
    var whyGrid = document.querySelector('.elementor-element-ff14548');
    if (whyGrid) {
      Array.prototype.forEach.call(whyGrid.children, function (cell) {
        if (cell.textContent.trim().length < 2 && !cell.querySelector('img')) {
          cell.style.display = 'none';
        }
      });
    }

    // Wire the estimate/contact forms to our serverless email function.
    document.querySelectorAll('form.elementor-form').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var get = function (n) { var el = form.querySelector('[name="form_fields[' + n + ']"]'); return el ? el.value.trim() : ''; };
        var services = Array.prototype.slice.call(form.querySelectorAll('[name="form_fields[field_1d44874][]"]:checked')).map(function (c) {
          var lab = form.querySelector('label[for="' + c.id + '"]');
          return lab ? lab.textContent.trim() : c.value;
        });
        var payload = {
          firstName: get('name'),
          lastName: get('field_d59e1de'),
          email: get('email'),
          phone: get('field_697db88'),
          services: services,
          message: get('message'),
          website: '' // honeypot
        };
        var btn = form.querySelector('button[type="submit"], .elementor-button');
        var oldTxt = btn ? btn.textContent : '';
        if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
        fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).then(function (r) { return r.json(); }).then(function (j) {
          if (j && j.ok) {
            if (typeof gtag === 'function') {
              gtag('event', 'conversion', { 'send_to': 'AW-18354338206/5PPaCK624tkcEJ7zg7BE', 'value': 1.0, 'currency': 'USD' });
            }
            form.innerHTML = '<div style="padding:28px 10px;text-align:center;"><div style="font-size:40px;line-height:1;">✅</div><h3 style="margin:14px 0 8px;color:#1c7a43;">Thank you! Your request has been received.</h3><p style="color:#4a5f53;margin:0;">Our team will review your information and get back to you with a quote shortly.</p></div>';
          } else { throw new Error('send failed'); }
        }).catch(function () {
          if (btn) { btn.disabled = false; btn.textContent = oldTxt; }
          var err = form.querySelector('.stanton-form-error');
          if (!err) {
            err = document.createElement('p');
            err.className = 'stanton-form-error';
            err.style.cssText = 'color:#b3261e;margin-top:12px;';
            form.appendChild(err);
          }
          err.textContent = 'Something went wrong. Please call us at (470) 914-3402.';
        });
      });
    });

    // Report tap-to-call clicks to Google Ads (call conversions are the primary lead signal).
    document.querySelectorAll('a[href^="tel:"]').forEach(function (link) {
      link.addEventListener('click', function () {
        if (typeof gtag === 'function') {
          gtag('event', 'conversion', { 'send_to': 'AW-18354338206/olcuCOWf4tkcEJ7zg7BE', 'value': 1.0, 'currency': 'USD' });
        }
      });
    });

    // Smooth-scroll for in-page anchor links.
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var id = link.getAttribute('href');
        if (id.length > 1) {
          var target = document.querySelector(id);
          if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
        }
      });
    });
  });
})();

/* Google "Add to favorites" strip on blog posts and the blog list (Stefan, 21 Dec 2026:
   "Add the button to all our websites"). Google Search Central, "Favorites" (called
   "Preferred sources" until 1 Dec 2026): a reader who adds the site is more likely to be
   shown our pages in Google's AI answers, Top Stories and Discover.
   This block is the ONE place in this file that calls an outside address: it loads Google's
   own button script from news.google.com, only on blog pages and only after the page has
   finished loading. The plain link shows until Google's button is drawn, and stays if the
   script is blocked. Service, city and contact pages are left alone. */
(function () {
  function start() {
    var main = document.querySelector('main#content');
    if (!main || document.getElementById('stanton-fav')) return;
    var isBlog = main.classList.contains('type-post') || /^\/blog\/?$/.test(location.pathname);
    if (!isBlog) return;

    var style = document.createElement('style');
    style.textContent =
      '#stanton-fav{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:14px 28px;margin:44px 0 40px;padding:20px 0;border-top:1px solid #dfe6e1;border-bottom:1px solid #dfe6e1;}' +
      '#stanton-fav p{flex:1 1 300px;margin:0;font-size:16px;line-height:1.5;color:#243b2e;}' +
      '#stanton-fav .stanton-fav-action{flex:0 0 auto;min-height:40px;display:flex;align-items:center;}' +
      '#stanton-fav .stanton-fav-link{display:inline-flex;align-items:center;height:40px;padding:0 18px;border:1px solid #b9c7be;border-radius:20px;background:#fff;color:#243b2e;font-size:14px;font-weight:600;text-decoration:none;}' +
      '#stanton-fav .stanton-fav-link:hover{border-color:#243b2e;}' +
      '#stanton-fav [google-favorites-btn][data-initialized]+.stanton-fav-link{display:none;}' +
      // The blog list has no side padding of its own, so the strip brings its own there.
      '#stanton-fav.stanton-fav-list{width:calc(100% - 40px);max-width:1100px;margin-left:auto;margin-right:auto;}';
    document.head.appendChild(style);

    var box = document.createElement('aside');
    box.id = 'stanton-fav';
    if (!main.classList.contains('type-post')) box.className = 'stanton-fav-list';
    box.setAttribute('aria-label', 'Add Stanton Tree Service to your Google favorites');
    box.innerHTML =
      '<p>Like these guides? Add Stanton Tree Service to your favorites on Google to see more of them when you search.</p>' +
      '<div class="stanton-fav-action"><div google-favorites-btn data-lang="en"></div>' +
      '<a class="stanton-fav-link" href="https://www.google.com/preferences/favorites?q=stantontreeservice.com" target="_blank" rel="noopener noreferrer">Add to favorites on Google</a></div>';
    (main.querySelector('.page-content') || main).appendChild(box);

    function loadGoogle() {
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://news.google.com/swg/js/v1/publisher.js';
      document.head.appendChild(s);
    }
    if (document.readyState === 'complete') setTimeout(loadGoogle, 1200);
    else window.addEventListener('load', function () { setTimeout(loadGoogle, 1200); });
  }
  if (document.readyState !== 'loading') start();
  else document.addEventListener('DOMContentLoaded', start);
})();
