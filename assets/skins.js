/* Shared behavior for Quiana's four original skins.
   Same data, same posting desk, same slideshow and carousel in every skin. */
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl = v => {
  const url = String(v ?? '').trim();
  return /^(https?:\/\/|mailto:|assets\/|#)/i.test(url) ? esc(url) : '';
};
const fmtDate = v => {
  const d = new Date(v + 'T12:00:00');
  return isNaN(d) ? esc(v) : d.toLocaleDateString('en-US',
    { month: 'short', day: 'numeric', year: 'numeric' });
};
const pad = n => String(n + 1).padStart(2, '0');
function mdLite(text) {
  return String(text ?? '').split(/\n{2,}/).map(block => {
    let html = esc(block.trim())
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/!\[([^\]]*)\]\((https?:\/\/[^)\s]+|assets\/[^)\s]+)\)/g, '<img src="$2" alt="$1" style="width:100%;border-radius:14px;margin:18px 0">')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
        '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/\n/g, '<br>');
    if (html.startsWith('## ')) return '<h4>' + html.slice(3) + '</h4>';
    if (html.startsWith('&gt; ')) return '<blockquote style="border-left:4px solid #f2c94c;margin:24px 0;padding:4px 0 4px 20px;font-size:1.2em">' + html.slice(5) + '</blockquote>';
    return '<p>' + html + '</p>';
  }).join('');
}
async function loadJson(path, fallback) {
  try {
    const res = await fetch(path + '?v=' + Date.now());
    if (!res.ok) throw new Error(res.status);
    return await res.json();
  } catch { return fallback; }
}

/* Scroll reveals */
const io = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.remove('pre');
      io.unobserve(entry.target);
    }
  });
}, { threshold: .12 });
document.querySelectorAll('.reveal').forEach((el, i) => {
  if (el.getBoundingClientRect().top > window.innerHeight * .92) {
    el.classList.add('pre');
    el.style.transitionDelay = ((i % 3) * 90) + 'ms';
  }
  io.observe(el);
});

/* Carousel engine: autoplay, arrows, dots, swipe, pause on hover or focus */
function carousel({ root, count, go, delay }) {
  let index = 0, timer = null, paused = reduced, hovering = false;
  const render = () => go(index);
  const restart = () => {
    clearInterval(timer);
    if (!paused && !hovering && !document.hidden)
      timer = setInterval(() => { index = (index + 1) % count(); render(); }, delay);
  };
  const move = next => { index = ((next % count()) + count()) % count(); render(); restart(); };
  root.addEventListener('pointerenter', () => { hovering = true; restart(); });
  root.addEventListener('pointerleave', () => { hovering = false; restart(); });
  root.addEventListener('focusin', () => { hovering = true; restart(); });
  root.addEventListener('focusout', () => { hovering = false; restart(); });
  document.addEventListener('visibilitychange', restart);
  let startX = null;
  root.addEventListener('pointerdown', e => { startX = e.clientX; });
  root.addEventListener('pointerup', e => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 42) move(index + (dx < 0 ? 1 : -1));
    startX = null;
  });
  render(); restart();
  return {
    move,
    get index() { return index; },
    toggle(btn) {
      paused = !paused;
      btn.textContent = paused ? '▶' : '❚❚';
      btn.setAttribute('aria-label', (paused ? 'Play ' : 'Pause ') + btn.dataset.label);
      restart();
    },
    refresh() { index = Math.min(index, count() - 1); render(); }
  };
}

/* Family slideshow */
const slideEls = [...document.querySelectorAll('.slide')];
if (slideEls.length) {
  const slideDots = [...document.querySelectorAll('#slideshow .dot')];
  const thumbBtns = [...document.querySelectorAll('.thumb-btn')];
  const slideCount = document.getElementById('slide-count');
  const slideshow = carousel({
    root: document.getElementById('slideshow'),
    count: () => slideEls.length,
    delay: 4200,
    go(i) {
      slideEls.forEach((el, j) => el.classList.toggle('active', i === j));
      slideDots.forEach((el, j) => el.setAttribute('aria-current', i === j));
      thumbBtns.forEach((el, j) => el.setAttribute('aria-current', i === j));
      slideCount.textContent = pad(i) + ' / ' + pad(slideEls.length - 1);
    }
  });
  document.getElementById('slide-prev').onclick = () => slideshow.move(slideshow.index - 1);
  document.getElementById('slide-next').onclick = () => slideshow.move(slideshow.index + 1);
  slideDots.forEach((el, i) => el.onclick = () => slideshow.move(i));
  thumbBtns.forEach((el, i) => el.onclick = () => slideshow.move(i));
  const toggle = document.getElementById('slide-toggle');
  toggle.dataset.label = 'slideshow';
  if (reduced) { toggle.textContent = '▶'; toggle.setAttribute('aria-label', 'Play slideshow'); }
  toggle.onclick = () => slideshow.toggle(toggle);
}

/* Quote carousel */
const track = document.getElementById('quote-track');
if (track) {
  const cards = [...track.children];
  const quoteCount = document.getElementById('quote-count');
  const dotsWrap = document.getElementById('quote-dots');
  const maxQuote = () => {
    const card = cards[0].getBoundingClientRect().width;
    const view = document.getElementById('quote-viewport').clientWidth;
    const visible = Math.max(1, Math.floor((view + 22) / (card + 22)));
    return Math.max(1, cards.length - visible + 1);
  };
  let quoteDots = [];
  const quotes = carousel({
    root: document.getElementById('quote-viewport'),
    count: maxQuote,
    delay: 5200,
    go(i) {
      const card = cards[0].getBoundingClientRect().width + 22;
      track.style.transform = 'translateX(' + (-i * card) + 'px)';
      quoteCount.textContent = pad(i) + ' / ' + pad(maxQuote() - 1);
      quoteDots.forEach((el, j) => el.setAttribute('aria-current', i === j));
    }
  });
  const buildDots = () => {
    dotsWrap.innerHTML = '';
    quoteDots = Array.from({ length: maxQuote() }, (_, i) => {
      const b = document.createElement('button');
      b.className = 'dot'; b.type = 'button';
      b.setAttribute('aria-label', 'Go to quote ' + (i + 1));
      b.onclick = () => quotes.move(i);
      dotsWrap.appendChild(b);
      return b;
    });
    quotes.refresh();
  };
  buildDots();
  addEventListener('resize', buildDots);
  document.getElementById('quote-prev').onclick = () => quotes.move(quotes.index - 1);
  document.getElementById('quote-next').onclick = () => quotes.move(quotes.index + 1);
  const toggle = document.getElementById('quote-toggle');
  toggle.dataset.label = 'quote carousel';
  if (reduced) { toggle.textContent = '▶'; toggle.setAttribute('aria-label', 'Play quote carousel'); }
  toggle.onclick = () => quotes.toggle(toggle);
}

/* Journal + reader */
let allPosts = [];
const reader = document.getElementById('reader');
function openPost(id) {
  const post = allPosts.find(p => p.id === id);
  if (!post || !reader) return;
  document.getElementById('reader-content').innerHTML =
    (post.cover ? '<img src="' + safeUrl(post.cover) + '" alt="">' : '') +
    '<p class="meta">' + fmtDate(post.date) +
    (post.tags?.length ? ' · ' + esc(post.tags.join(' · ')) : '') + '</p>' +
    '<h3 id="reader-title">' + esc(post.title) + '</h3>' +
    '<div class="body">' + mdLite(post.body || post.excerpt) + '</div>';
  history.replaceState(null, '', '#post/' + post.id);
  if (!reader.open) reader.showModal();
}
if (reader) {
  document.getElementById('reader-close').onclick = () => reader.close();
  reader.addEventListener('close', () => history.replaceState(null, '', '#journal'));
  reader.addEventListener('click', e => { if (e.target === reader) reader.close(); });
}
loadJson('data/posts.json', { posts: [] }).then(data => {
  allPosts = (data.posts || []).filter(p => p.published !== false && String(p.date) <= new Date().toISOString().slice(0,10))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const grid = document.getElementById('post-grid');
  if (!grid) return;
  grid.innerHTML = allPosts.length ? allPosts.map(post =>
    '<article class="post-card">' +
    (post.cover ? '<img src="' + safeUrl(post.cover) + '" alt="">' : '') +
    '<div class="card-body"><p class="meta">' + fmtDate(post.date) +
    (post.tags?.length ? ' · ' + esc(post.tags.join(' · ')) : '') + '</p>' +
    '<h3>' + esc(post.title) + '</h3><p>' + esc(post.excerpt || '') + '</p>' +
    '<button class="read-btn" type="button" data-post="' + esc(post.id) + '">Read post</button></div></article>'
  ).join('') : '<div class="empty">First post coming soon.</div>';
  grid.querySelectorAll('[data-post]').forEach(btn => btn.onclick = () => openPost(btn.dataset.post));
  const match = location.hash.match(/^#post\/(.+)$/);
  if (match) openPost(decodeURIComponent(match[1]));
});

/* Artifacts */
loadJson('data/artifacts.json', { artifacts: [] }).then(data => {
  const items = (data.artifacts || []).filter(a => a.published !== false && String(a.date) <= new Date().toISOString().slice(0,10))
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const filters = document.getElementById('artifact-filters');
  const grid = document.getElementById('artifact-grid');
  if (!filters || !grid) return;
  const types = ['All', ...new Set(items.map(a => a.type || 'Made'))];
  const render = type => {
    const shown = type === 'All' ? items : items.filter(a => (a.type || 'Made') === type);
    grid.innerHTML = shown.length ? shown.map(a =>
      '<article class="artifact">' +
      (a.image ? '<img src="' + safeUrl(a.image) + '" alt="">' : '') +
      '<div class="card-body"><p class="type">' + esc(a.type || 'Made') + ' · ' + fmtDate(a.date) + '</p>' +
      '<h3>' + esc(a.title) + '</h3><p>' + esc(a.note || '') + '</p>' +
      (safeUrl(a.link)
        ? '<a href="' + safeUrl(a.link) + '" target="_blank" rel="noopener">Open artifact ↗</a>' : '') +
      '</div></article>').join('') : '<div class="empty">Nothing here yet.</div>';
  };
  filters.innerHTML = types.map((t, i) =>
    '<button class="chip" type="button" aria-pressed="' + (i === 0) + '">' + esc(t) + '</button>').join('');
  filters.querySelectorAll('.chip').forEach(chip => chip.onclick = () => {
    filters.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === chip));
    render(chip.textContent);
  });
  render('All');
});

/* Contact placeholder, same as the scrapbook skin */
const form = document.getElementById('contact-form');
if (form) form.addEventListener('submit', event => {
  event.preventDefault();
  document.getElementById('form-note').textContent =
    'Got it. This preview form is ready to connect to Quiana’s inbox before launch.';
  event.currentTarget.querySelector('.submit').textContent = 'Ready ✓';
});
