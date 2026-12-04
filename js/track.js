// anonymous view stats: random visitor id, no cookies, no personal data
(() => {
  const URL = 'https://horjrhabbikjquxsprot.supabase.co/rest/v1/mp_events';
  const KEY = 'sb_publishable_rXECN_5mGHcjiba9gyJtJg_4evuk-ZS';
  const SOURCE = document.documentElement.dataset.source || 'hub';
  const HB_MS = 30000;

  const rid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  let visitor;
  try {
    visitor = localStorage.getItem('mp-vid');
    if (!visitor) { visitor = rid(); localStorage.setItem('mp-vid', visitor); }
  } catch (e) { visitor = rid(); }

  const ua = navigator.userAgent;
  const device = /iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'tablet'
    : /Mobi|Android|iPhone/i.test(ua) ? 'mobile' : 'desktop';
  let referrer = '';
  try { const r = new URL(document.referrer); if (r.host !== location.host) referrer = r.host; } catch (e) {}

  let session = rid(), issue = null, seen = new Set(), hb = null;

  function send(event, extra) {
    if (navigator.webdriver) return;
    const body = JSON.stringify(Object.assign({
      event, source: SOURCE, issue, visitor_id: visitor, session_id: session, device, referrer: referrer || null
    }, extra));
    fetch(URL, {
      method: 'POST', keepalive: true, body,
      headers: { apikey: KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }
    }).catch(() => {});
  }

  function beat() {
    clearInterval(hb);
    hb = setInterval(() => { if (issue !== null && document.visibilityState === 'visible') send('hb'); }, HB_MS);
  }

  window.mpTrack = {
    visit() { send('visit'); },
    open(id) { session = rid(); issue = id; seen = new Set(); send('open'); beat(); },
    close() { clearInterval(hb); issue = null; },
    // pages are 1-based; each page counts once per opening
    pages(list) {
      if (issue === null) return;
      list.forEach((p) => { if (!seen.has(p)) { seen.add(p); send('page', { page: p }); } });
    },
    video(page) { if (issue !== null) send('video', { page }); }
  };
})();
