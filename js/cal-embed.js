/* Cal.com inline booking embed for the handstand coaching page.
 * Kept in its own file so the page CSP needs no 'unsafe-inline' scripts.
 *
 * One event type is embedded at a time, chosen by the .cal-type tabs, because
 * Cal.com only lets `hideEventTypeDetails` drop the organiser card (avatar,
 * name, social links) on a single event type's page — embedding the profile
 * page cal.com/mmmarco always draws that card above the list.
 *
 * Each tab's calendar is created the first time it is opened and then just
 * shown or hidden, so only the calendars a visitor actually asks for load.
 * If this script or Cal.com fails, the plain cal.com link below still works. */
(function () {
  'use strict';

  var container = document.getElementById('cal-handstands');
  var tabs = [].slice.call(document.querySelectorAll('.cal-type'));
  if (!container || !tabs.length) { return; }

  var user = container.getAttribute('data-cal-user') || 'mmmarco';

  // Official Cal.com embed loader: defines window.Cal and queues calls until
  // https://app.cal.com/embed/embed.js has loaded.
  (function (C, A, L) {
    var p = function (a, ar) { a.q.push(ar); };
    var d = C.document;
    C.Cal = C.Cal || function () {
      var cal = C.Cal;
      var ar = arguments;
      if (!cal.loaded) {
        cal.ns = {};
        cal.q = cal.q || [];
        d.head.appendChild(d.createElement('script')).src = A;
        cal.loaded = true;
      }
      if (ar[0] === L) {
        var api = function () { p(api, arguments); };
        var namespace = ar[1];
        api.q = api.q || [];
        if (typeof namespace === 'string') {
          cal.ns[namespace] = cal.ns[namespace] || api;
          p(cal.ns[namespace], ar);
          p(cal, ['initNamespace', namespace]);
        } else {
          p(cal, ar);
        }
        return;
      }
      p(cal, ar);
    };
  })(window, 'https://app.cal.com/embed/embed.js', 'init');

  var panes = {};

  function paneFor(slug) {
    if (panes[slug]) { return panes[slug]; }

    var pane = document.createElement('div');
    pane.className = 'cal-embed__pane';
    pane.id = 'cal-pane-' + slug;
    pane.setAttribute('role', 'tabpanel');
    container.appendChild(pane);
    panes[slug] = pane;

    var ns = slug.replace(/[^a-zA-Z0-9]/g, '_');
    window.Cal('init', ns, { origin: 'https://app.cal.com' });
    window.Cal.ns[ns]('inline', {
      elementOrSelector: '#' + pane.id,
      calLink: user + '/' + slug,
      config: { layout: 'month_view', theme: 'light' }
    });
    window.Cal.ns[ns]('ui', {
      theme: 'light',
      cssVarsPerTheme: { light: { 'cal-brand': '#0d9488' } },
      // Drops the organiser card and event blurb: the page already says both.
      hideEventTypeDetails: true,
      layout: 'month_view'
    });

    return pane;
  }

  function select(tab) {
    var slug = tab.getAttribute('data-cal-slug');
    if (!slug) { return; }

    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });

    var pane = paneFor(slug);
    tab.setAttribute('aria-controls', pane.id);
    Object.keys(panes).forEach(function (key) {
      panes[key].hidden = key !== slug;
    });
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { select(tab); });
    tab.addEventListener('keydown', function (e) {
      var step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) { return; }
      e.preventDefault();
      var next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus();
      select(next);
    });
  });

  select(tabs.filter(function (t) { return t.classList.contains('is-active'); })[0] || tabs[0]);
})();
