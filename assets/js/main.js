/* =========================================================
   98 Studio — main script (plain JavaScript, no framework)
   ========================================================= */

/* ---------- 1. Settings: change your WhatsApp number here ---------- */
const WA_NUMBER = "919562565850"; // country code + number, no + or spaces, e.g. 919876543210
const WA_TEXT   = "Hi 98 Studio, I'd like to talk about software for my business.";

const WA_URL = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(WA_TEXT)}`;
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE = matchMedia("(pointer: fine)").matches;

document.querySelectorAll(".js-wa").forEach(a => {
  const custom = a.dataset.wa ? `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(a.dataset.wa)}` : WA_URL;
  a.href = custom; a.target = "_blank"; a.rel = "noopener";
});
/* Links back to the home page (used on work.html).
   The site's root folder is found from where this script is loaded
   (assets/js/main.js → two folders up), so home links work whether the
   site is opened as files, on a server, in a sub-folder, or on hosts that
   turn work.html into /work/ (which caused "page not found"). */
const SITE_ROOT = new URL("../../", (document.currentScript && document.currentScript.src) || location.href);
document.querySelectorAll("[data-home]").forEach(a => {
  const hash = a.dataset.home || "";
  a.href = new URL((location.protocol === "file:" ? "index.html" : "") + hash, SITE_ROOT).href;
});
document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());

/* ---------- 2. Nav: glass on scroll + mobile menu ---------- */
(() => {
  const nav = document.querySelector(".nav"), fab = document.querySelector(".fab");
  const onScroll = () => {
    nav && nav.classList.toggle("scrolled", scrollY > 10);
    fab && fab.classList.toggle("show", scrollY > innerHeight * .6);
  };
  onScroll(); addEventListener("scroll", onScroll, {passive: true});
  const burger = document.querySelector(".burger");
  if (burger) {
    burger.addEventListener("click", () => {
      const open = document.body.classList.toggle("menu-open");
      burger.setAttribute("aria-expanded", open);
      document.body.style.overflow = open ? "hidden" : "";
    });
    document.querySelectorAll(".mobile-menu a").forEach(a => a.addEventListener("click", () => {
      document.body.classList.remove("menu-open"); document.body.style.overflow = ""; burger.setAttribute("aria-expanded", false);
    }));
  }
})();

/* ---------- 3. Reveal on scroll ---------- */
const revealObs = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); revealObs.unobserve(e.target); }
}), {threshold: .15, rootMargin: "0px 0px -6% 0px"});
const watchReveal = root => root.querySelectorAll("[data-reveal]").forEach((el, i) => {
  if (el.dataset.delay) el.style.transitionDelay = el.dataset.delay + "s";
  revealObs.observe(el);
});
watchReveal(document);

/* run an animation loop only while its element is on screen */
function whileVisible(el, start, stop) {
  new IntersectionObserver(([e]) => e.isIntersecting ? start() : stop(), {threshold: 0}).observe(el);
}

/* ---------- 4. Flowing contour lines (hero + final CTA) ---------- */
function contourLines(canvas, opts = {}) {
  const ctx = canvas.getContext("2d");
  const color = opts.color || "10,10,10", alpha = opts.alpha || .05, count = opts.count || 32;
  let W, H, D, mx = -9999, my = -9999, sx = -9999, sy = -9999, raf = 0, running = false;
  const fit = () => { D = Math.min(devicePixelRatio, 2); W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * D; canvas.height = H * D; ctx.setTransform(D, 0, 0, D, 0, 0); if (!running) draw(0); };
  addEventListener("resize", fit);
  if (FINE) addEventListener("pointermove", e => { const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, {passive: true});
  function draw(t) {
    const T = t / 1000;
    sx += (mx - sx) * .08; sy += (my - sy) * .08;
    ctx.clearRect(0, 0, W, H);
    const step = W < 700 ? 18 : 14;
    for (let i = 0; i < count; i++) {
      const base = (i / (count - 1)) * (H * 1.35) - H * .18;
      ctx.beginPath();
      for (let x = -20; x <= W + 20; x += step) {
        let y = base + Math.sin(x * .0042 + i * .32 + T * .35) * 46 + Math.sin(x * .0017 - i * .18 - T * .22) * 70 - x * .16;
        const dx = x - sx, dy = y - sy;
        y += Math.exp(-(dx * dx + dy * dy) / 14000) * 34 * Math.sign(dy || 1);
        x === -20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(${color},${alpha + (i % 5 === 0 ? alpha * .7 : 0)})`;
      ctx.lineWidth = 1.2; ctx.stroke();
    }
    if (running) raf = requestAnimationFrame(draw);
  }
  fit();
  if (REDUCED) return;
  whileVisible(canvas, () => { if (!running) { running = true; raf = requestAnimationFrame(draw); } },
                       () => { running = false; cancelAnimationFrame(raf); });
}
document.querySelectorAll("canvas.lines").forEach(c => contourLines(c, {
  color: c.dataset.color || "10,10,10", alpha: +(c.dataset.alpha || .05), count: +(c.dataset.count || 32)
}));

/* ---------- 5. 3D block-built "98" logo (hero) ---------- */
(() => {
  const root = document.getElementById("logo3d"), stage = document.getElementById("stage");
  if (!root) return;
  /* 98 drawn on a 11 x 5 grid, matching the logo shapes */
  const MAP = [
    "#####.#####",
    "#...#.#...#",
    "#####.#####",
    "....#.#...#",
    "#####.#####"];
  const cols = MAP[0].length, rows = MAP.length;
  const lerp = (a, b, t) => a + (b - a) * t;
  const mix = (c1, c2, t) => c1.map((v, i) => lerp(v, c2[i], t));
  const A = [255, 90, 31], B = [138, 42, 6], C = [43, 14, 4]; // logo gradient
  const colAt = t => t < .5 ? mix(A, B, t * 2) : mix(B, C, (t - .5) * 2);
  const rgb = (c, k = 1) => `rgb(${c.map(v => Math.min(255, Math.round(v * k))).join(",")})`;
  let cubes = [], S = 0, t0 = performance.now(), built = false;

  function build() {
    const nS = Math.round(Math.max(22, Math.min(40, innerWidth / 30)));
    if (nS === S) return;
    S = nS; root.innerHTML = ""; cubes = [];
    root.style.width = cols * S + "px"; root.style.height = rows * S + "px";
    const h = S / 2;
    MAP.forEach((row, y) => [...row].forEach((ch, x) => {
      if (ch !== "#") return;
      const el = document.createElement("div"); el.className = "cube";
      el.style.width = el.style.height = S + "px";
      const c = colAt(x / (cols - 1));
      [[`translateZ(${h}px)`, `linear-gradient(145deg,${rgb(c, 1.2)},${rgb(c, .92)})`],
       [`rotateY(90deg) translateZ(${h}px)`, rgb(c, .6)],
       [`rotateY(-90deg) translateZ(${h}px)`, rgb(c, .78)],
       [`rotateX(90deg) translateZ(${h}px)`, `linear-gradient(180deg,${rgb(c, 1.4)},${rgb(c, 1.1)})`],
       [`rotateX(-90deg) translateZ(${h}px)`, rgb(c, .5)]
      ].forEach(([tf, bg]) => { const f = document.createElement("div"); f.className = "f"; f.style.transform = tf; f.style.background = bg; el.append(f); });
      root.append(el);
      /* start positions: below and behind the logo, so blocks rise up from depth
         and never fly across the headline or buttons */
      const o = {el, x: x * S, y: y * S, col: x, row: y, pop: 0, popT: 0,
        sx: x * S + (Math.random() - .5) * S * 8, sy: y * S + S * 6 + Math.random() * S * 6, sz: -(S * 10 + Math.random() * S * 14),
        rx: (Math.random() - .5) * 360, ry: (Math.random() - .5) * 360, delay: built ? 0 : .7 + (x * .05 + y * .04) + Math.random() * .12};
      const pop = () => { o.popT = 1; clearTimeout(o.tm); o.tm = setTimeout(() => o.popT = 0, 650); };
      el.addEventListener("pointerenter", pop);
      el.addEventListener("pointerdown", pop);
      cubes.push(o);
    }));
    if (built) t0 = performance.now() - 5000; // resize: skip the intro
    built = true;
  }
  build();
  let rT; addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(build, 200); });

  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, running = false;
  if (FINE) addEventListener("pointermove", e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, {passive: true});
  const ease = t => 1 - Math.pow(1 - t, 4);
  function frame(now) {
    const T = (now - t0) / 1000;
    if (!FINE) { tx = Math.sin(T * .4) * .25; ty = Math.cos(T * .3) * .12; } // gentle idle sway on touch screens
    cx += (tx - cx) * .06; cy += (ty - cy) * .06;
    root.style.transform = `rotateX(${16 - cy * 14}deg) rotateY(${-12 + cx * 30}deg)`;
    let done = true;
    cubes.forEach(o => {
      const p = REDUCED ? 1 : ease(Math.min(1, Math.max(0, (T - o.delay) / 1.4)));
      if (p < 1) done = false;
      o.pop += (o.popT - o.pop) * .14;
      const wave = Math.sin(T * 1.6 - o.col * .45 - o.row * .3) * S * .12 * p;
      const x = lerp(o.sx, o.x, p), y = lerp(o.sy, o.y, p), z = lerp(o.sz, 0, p) + wave + o.pop * S * 1.1;
      o.el.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateX(${lerp(o.rx, 0, p)}deg) rotateY(${lerp(o.ry, 0, p)}deg)`;
      o.el.style.opacity = Math.min(1, p * 2.5);
    });
    if (done) stage.classList.add("ready");
    if (running) raf = requestAnimationFrame(frame);
  }
  frame(performance.now());
  whileVisible(stage, () => { if (!running) { running = true; raf = requestAnimationFrame(frame); } },
                      () => { running = false; cancelAnimationFrame(raf); });
})();

/* ---------- 6. Statement: words light up as you scroll ---------- */
(() => {
  const p = document.querySelector(".statement p");
  if (!p) return;
  const html = p.innerHTML;
  /* wrap every word; words inside <em> become orange */
  const tmp = document.createElement("div"); tmp.innerHTML = html; p.innerHTML = "";
  [...tmp.childNodes].forEach(n => {
    const orange = n.nodeType === 1 && n.tagName === "EM";
    n.textContent.split(/(\s+)/).forEach(w => {
      if (!w) return;
      if (/^\s+$/.test(w)) { p.append(w); return; }
      const s = document.createElement("span"); s.className = "w" + (orange ? " o" : ""); s.textContent = w; p.append(s);
    });
  });
  const words = [...p.querySelectorAll(".w")];
  const update = () => {
    const r = p.getBoundingClientRect(), vh = innerHeight;
    const prog = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
    const n = Math.round(prog * words.length);
    words.forEach((w, i) => w.classList.toggle("on", i < n));
  };
  update(); addEventListener("scroll", update, {passive: true}); addEventListener("resize", update);
})();

/* ---------- 7. Work cards (home + work page) ---------- */
const ICON_ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"/></svg>';
const LOGO_MARK = '<svg viewBox="0 0 105 50" aria-hidden="true"><defs><linearGradient id="gph" gradientUnits="userSpaceOnUse" x1="0" x2="105" y1="0" y2="0"><stop offset="0" stop-color="#FF5A1F"/><stop offset="1" stop-color="#FFD0BC"/></linearGradient></defs><path fill="url(#gph)" fill-rule="evenodd" d="M0 10A10 10 0 0 1 10 0H40A10 10 0 0 1 50 10V40A10 10 0 0 1 40 50H0V40H40V30H10A10 10 0 0 1 0 20ZM10 10V20H40V10Z"/><path fill="url(#gph)" fill-rule="evenodd" d="M55 10A10 10 0 0 1 65 0H95A10 10 0 0 1 105 10V20Q105 25 100 25Q105 25 105 30V40A10 10 0 0 1 95 50H65A10 10 0 0 1 55 40V30Q55 25 60 25Q55 25 55 20ZM65 10V20H95V10ZM65 30V40H95V30Z"/></svg>';
const esc = s => String(s || "").replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));

function workCard(p, i) {
  const cover = p.cover
    ? `<img src="${esc(p.cover)}" alt="${esc(p.title)} — ${esc(p.category)} project by 98 Studio" loading="lazy" width="1600" height="1200">`
    : `<div class="ph">${p.soon ? "<span>Coming soon</span>" : ""}${LOGO_MARK}</div>`;
  const tags = (p.tags || []).map(t => `<span>${esc(t)}</span>`).join("");
  return `<button class="wcard${p.soon ? " soon" : ""}" data-i="${i}" data-reveal data-delay="${(i % 3) * .08}" aria-label="Open project: ${esc(p.title)}">
    <div class="wcover">${cover}<span class="go">${ICON_ARROW}</span></div>
    <div class="wmeta"><span class="cat">${esc(p.category)}</span>${tags}</div>
    <h3>${esc(p.title)}</h3>
    <p>${esc(p.summary)}</p>
  </button>`;
}

(() => {
  const list = window.PROJECTS || [];
  const home = document.getElementById("work-home");
  const all = document.getElementById("work-all");
  const modal = document.getElementById("modal");

  if (home) {
    const featured = list.filter(p => p.featured);
    const show = (featured.length ? featured : list).slice(0, 3);
    home.innerHTML = show.map(p => workCard(p, list.indexOf(p))).join("");
    watchReveal(home);
  }

  if (all) {
    const filters = document.getElementById("filters");
    const cats = ["All", ...new Set(list.map(p => p.category).filter(Boolean))];
    const render = cat => {
      const items = list.map((p, i) => ({p, i})).filter(({p}) => cat === "All" || p.category === cat);
      all.innerHTML = items.map(({p, i}) => workCard(p, i)).join("");
      watchReveal(all);
    };
    if (filters) {
      filters.innerHTML = cats.map((c, i) => `<button class="${i ? "" : "on"}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
      filters.addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        filters.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
        render(b.dataset.cat);
      });
    }
    render("All");
  }

  /* project modal */
  if (!modal) return;
  const box = modal.querySelector(".mbody");
  const open = i => {
    const p = list[i]; if (!p) return;
    const imgs = [p.cover, ...(p.images || [])].filter(Boolean);
    const gal = imgs.length
      ? imgs.map(src => `<img src="${esc(src)}" alt="${esc(p.title)} screenshot" loading="lazy">`).join("")
      : `<div class="ph wcover" style="aspect-ratio:16/9"><div class="ph">${LOGO_MARK}</div></div>`;
    box.innerHTML = `<div class="mgal">${gal}</div>
      <div class="mtext">
        <div class="wmeta" style="margin:0"><span class="cat">${esc(p.category)}</span>${(p.tags || []).map(t => `<span>${esc(t)}</span>`).join("")}</div>
        <h2>${esc(p.title)}</h2>
        <p>${esc(p.description || p.summary)}</p>
        <div class="ctas">
          ${p.link ? `<a class="btn btn-black btn-pill" href="${esc(p.link)}" target="_blank" rel="noopener">Visit project ${ICON_ARROW}</a>` : ""}
          <a class="btn btn-orange btn-pill" href="https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(`Hi 98 Studio, I saw "${p.title}" on your website. I need something similar.`)}" target="_blank" rel="noopener">I want something like this</a>
        </div>
      </div>`;
    modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden";
    modal.querySelector(".mclose").focus();
  };
  const close = () => { modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; };
  document.addEventListener("click", e => {
    const c = e.target.closest(".wcard"); if (c) { open(+c.dataset.i); return; }
    if (e.target === modal || e.target.closest(".mclose")) close();
  });
  addEventListener("keydown", e => { if (e.key === "Escape") close(); });
})();
