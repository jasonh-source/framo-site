// FRAMO site behaviour: header, first screen, street frame, month preview, copy button, language memory.
window.framoInit = function () {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const ac = new AbortController(), on = (t, e, f, o) => t.addEventListener(e, f, { signal: ac.signal, ...o });
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  const top = $('.top'), hero = $('.biz');
  const paint = () => top.classList.toggle('on', scrollY > $('.hero .txt').offsetTop - 80);
  on(window, 'scroll', paint, { passive: true }); paint();

  // First screen: the raw pieces slide into the frame, become one post, and the post takes its day on the calendar.
  const asm = $('.asm'), posts = JSON.parse(asm.dataset.p), A = asm.dataset.a, times = ['18:30', '07:30', '12:00', '17:00'];
  const post = $('.post'), pcs = $$('.pc'), scene = $('.asm .in'), seen = new Set(), ease = 'cubic-bezier(.7,0,.2,1)';
  let k = 0, loop, dead = false, inView = true;
  const wait = (ms) => new Promise((r) => { loop = setTimeout(r, ms); });
  const load = (n) => seen.has(n) ? 0 : Promise.all(['raw', 'reel', '900'].map((s) => { const i = new Image(); i.src = `${A}${n}-${s}.webp`; return i.decode().catch(() => 0); })).then(() => seen.add(n));
  const fill = ([n, c, h, d, v]) => {
    $('.im img').src = `${A}${n}-raw.webp`; $('.fl img').src = `${A}${n}-reel.webp`;
    $('.cp .cv').className = `ly cv ${c}`; $('.cp .cv p').innerHTML = h; $('.cp s').textContent = d;
    post.className = `post cv ${c}`; $('.post img').src = `${A}${n}-900.webp`; $('.post p').innerHTML = h; $('.post q').textContent = v;
  };
  const cell = () => $$('.cal .d').find((d) => d.offsetWidth && !d.querySelector('i') && (+d.dataset.k % 3 || innerWidth <= 860));
  const place = (g, a) => {
    const o = scene.getBoundingClientRect();
    g.style.cssText = `left:${a.left - o.left}px;top:${a.top - o.top}px;width:${a.width}px;height:${a.height}px`;
  };
  const step = async () => {
    const next = (k + 1) % posts.length; await load(posts[next][0]); if (dead) return;
    // 1. the finished post flies to its day
    let to = cell();
    if (!to) { $$('.cal .new').forEach((d) => { d.classList.remove('new'); d.textContent = d.dataset.k; }); to = cell(); }
    if (to) {
      const a = post.getBoundingClientRect(), z = to.getBoundingClientRect(), g = post.cloneNode(true);
      g.classList.add('fly'); g.querySelector('.say').remove();
      place(g, a); scene.append(g); post.style.opacity = 0;
      await g.animate([{ transform: 'none' }, { transform: `translate(${z.left - a.left}px,${z.top - a.top}px) scale(${z.width / a.width},${z.height / a.height})`, borderRadius: 0 }], { duration: 850, easing: ease, fill: 'forwards' }).finished;
      g.remove(); if (dead) return;
      to.classList.add('new'); to.innerHTML = `<i style="background-image:url(${A}${posts[k][0]}-t.webp)"></i><time>${times[k]}</time>`;
    }
    // 2. the next raw pieces arrive
    k = next; fill(posts[k]);
    pcs.forEach((p, i) => p.animate([{ opacity: 0, transform: 'translateX(-5em)' }, { opacity: 1, transform: 'none' }], { duration: 500, delay: i * 90, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
    await wait(800); if (dead) return;
    // 3. copies of the pieces slide under the frame and lock together
    const f = post.getBoundingClientRect(), gone = pcs.map((p, i) => {
      const s = p.querySelector('.ly'), a = s.getBoundingClientRect(), g = s.cloneNode(true);
      g.classList.add('fly'); place(g, a); g.style.zIndex = 2;
      scene.append(g);
      const sx = f.width / a.width, low = i > 1, y = low ? f.bottom - a.height * sx - f.height * .04 : f.top;
      return g.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${f.left - a.left}px,${y - a.top}px) scale(${sx})`, opacity: 1, offset: .82 }, { transform: `translate(${f.left - a.left}px,${y - a.top}px) scale(${sx})`, opacity: low ? 0 : 1 }], { duration: 1000, delay: i * 90, easing: ease, fill: 'both' }).finished.then(() => g);
    });
    const g = await Promise.all(gone);
    post.style.opacity = ''; if (dead) return g.forEach((x) => x.remove());
    await post.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260 }).finished; g.forEach((x) => x.remove());
  };
  const play = async () => { await wait(2600); while (!dead) { if (inView && !document.hidden) await step(); await wait(3600); } };
  const eye = new IntersectionObserver(([e]) => { inView = e.isIntersecting; }); eye.observe(asm);
  if (!calm) play();

  // The frame moves from shop to shop; on narrow screens the street slides so the shop stays centred.
  const LEFT = [3.4, 26.2, 49.7, 73.1], W = 23.2;
  const stage = $('.stage'), col = $('.stage .col'), fr = $('.fr'), signs = $$('.signs button');
  let at = 1, timer, swap;
  const show = (i) => {
    at = i;
    clearTimeout(swap); [col, fr].forEach((e) => { e.style.opacity = 0; });
    swap = setTimeout(() => { col.style.setProperty('--l', LEFT[i] + '%'); fr.style.left = LEFT[i] + '%'; [col, fr].forEach((e) => { e.style.opacity = 1; }); }, 220);
    signs.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    const w = stage.offsetWidth, view = hero.clientWidth, spare = Math.max(0, (w - view) / 2);
    const shift = w * (0.5 - (LEFT[i] + W / 2) / 100);
    stage.style.transform = `translateX(${Math.max(-spare, Math.min(spare, shift))}px)`;
  };
  const run = () => { clearInterval(timer); if (!calm) timer = setInterval(() => show((at + 1) % 4), 4600); };
  signs.forEach((b, i) => { on(b, 'click', () => { show(i); clearInterval(timer); }); on(b, 'pointerenter', (e) => { if (e.pointerType === 'mouse') { show(i); clearInterval(timer); } }); });
  on($('.signs'), 'pointerleave', run); on(window, 'resize', () => show(at));
  show(1); run();

  // Month preview: spreads a plan's posts over 30 days.
  const box = $('.days'), pics = ['kettlebell', 'latte', 'knit', 'stretch', 'coat', 'brunch', 'ceramics', 'flowers'];
  const base = box.dataset.assets, out = $('.mon output');
  const month = (c, r) => {
    const n = c + r, posts = [];
    for (let i = 0; i < n; i++) posts.push(Math.floor((i + 1) * r / n) > Math.floor(i * r / n));
    const days = Array.from({ length: 30 }, () => []);
    posts.forEach((reel, i) => days[n > 30 ? i % 30 : Math.floor(i * 30 / n)].push([reel, (i * 3 + Math.floor(i / 8)) % 8]));
    box.innerHTML = days.map((d, k) => `<div class="day">${d.map(([reel, p]) => `<i class="${reel ? 'r' : ''}" style="background-image:url(${base}${pics[p]}-t.webp)"></i>`).join('') || `<span>${k + 1}</span>`}</div>`).join('');
    out.textContent = out.dataset.t.replace('{c}', c).replace('{r}', r);
  };
  $$('.pick button').forEach((b) => on(b, 'click', () => {
    $$('.pick button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    month(+b.dataset.c, +b.dataset.r);
  }));
  month(15, 15);

  const copy = $('#copy');
  on(copy, 'click', async () => {
    try { await navigator.clipboard.writeText('framoaikr@gmail.com'); copy.textContent = copy.dataset.done; }
    catch (e) { const s = getSelection(), r = document.createRange(); r.selectNodeContents($('#mail')); s.removeAllRanges(); s.addRange(r); }
  });

  on($('.lang'), 'click', () => { try { localStorage.setItem('framo-lang', $('.lang').getAttribute('hreflang')); } catch (e) {} });
  return () => { ac.abort(); clearInterval(timer); clearTimeout(swap); clearTimeout(loop); dead = true; eye.disconnect(); };
};
if (!window.framoPreview) window.framoInit();
