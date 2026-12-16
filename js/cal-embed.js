/* Cal.com inline booking embed for the handstand coaching section.
 * Kept in its own file so the page CSP needs no 'unsafe-inline' scripts.
 * If this script or Cal.com fails to load, the plain cal.com link under the
 * embed still works. */
(function () {
  'use strict';

  var el = document.getElementById('cal-handstands');
  if (!el) { return; }
  var calLink = el.getAttribute('data-cal-link') || 'mmmarco';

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

  window.Cal('init', 'handstands', { origin: 'https://app.cal.com' });

  window.Cal.ns.handstands('inline', {
    elementOrSelector: '#cal-handstands',
    calLink: calLink,
    config: { layout: 'month_view', theme: 'light' }
  });

  window.Cal.ns.handstands('ui', {
    theme: 'light',
    cssVarsPerTheme: { light: { 'cal-brand': '#14649A' } },
    hideEventTypeDetails: false,
    layout: 'month_view'
  });
})();
