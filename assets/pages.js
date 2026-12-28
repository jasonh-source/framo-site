// FRAMO's signup pages: remembers the language, loads Tally's form, and shows the next page once an order is sent.
{
const $ = (s) => document.querySelector(s), en = document.documentElement.lang === 'en', base = en ? '/en/' : '/';
$('.lang').addEventListener('click', () => { try { localStorage.setItem('framo-lang', $('.lang').getAttribute('hreflang')); } catch (e) {} });
const f = $('iframe[data-tally-src]');
if (f) {
  const plain = () => { if (!f.src) f.src = f.dataset.tallySrc; }; // the form still opens if Tally's script doesn't load
  const s = document.createElement('script'); s.src = 'https://tally.so/widgets/embed.js';
  s.onload = () => window.Tally ? window.Tally.loadEmbeds() : plain(); s.onerror = plain; document.body.append(s);
  addEventListener('message', (e) => {
    if (e.origin !== 'https://tally.so' || typeof e.data !== 'string' || !e.data.includes('Tally.FormSubmitted')) return;
    if (f.dataset.form !== 'subscribe') { f.scrollIntoView({ block: 'center' }); return; }
    let plan = '';
    try { const m = JSON.stringify(JSON.parse(e.data).payload.fields).match(/\b(Lite|Standard|Pro)\b/); plan = m ? '?plan=' + m[1] : ''; } catch (x) {}
    location.assign(base + 'ordered/' + plan);
  });
}
const o = window.FRAMO_ORDER, p = new URLSearchParams(location.search).get('plan');
if (o && Object.hasOwn(o.t, p)) {
  const a = $('#ac-t'); a.textContent = o.t[p]; a.classList.remove('nop');
  if (o.o[p]) { $('#ac-o').textContent = o.o[p]; $('#ac-o').hidden = false; }
}
}
