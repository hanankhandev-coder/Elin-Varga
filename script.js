const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const root = document.documentElement, body = document.body;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mod = (n, m) => ((n % m) + m) % m, clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const pad = n => String(n).padStart(2, "0"), N = PROJECTS.length;

/* ---------- Photos: the real file, and a small copy that shows first ---------- */
const photo = src => /^https?:/.test(src)
  ? { src, small: src.replace(/w=\d+/, "w=700") }
  : { src: "photos/" + src, small: "photos/small/" + src };
PROJECTS.forEach((p, i) => {
  p.no = i; p.slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"); p.url = "project.html?p=" + p.slug;
  p.photos = p.photos.map(s => ({ ...photo(s), project: p }));
});
const image = src => { const i = new Image(); if (/^https?:/.test(src)) i.crossOrigin = "anonymous"; return i; };
const fetchImage = src => new Promise((ok, no) => { const i = image(src); i.onload = () => ok(i); i.onerror = no; i.src = src; });
// Small copy missing (photo added by hand)? Use the real one
const small = f => fetchImage(f.small).catch(() => fetchImage(f.small = f.src));
// Show the small copy now, the sharp one once it has loaded
function show(img, f) {
  img.onerror = () => { img.onerror = null; img.src = f.src; };
  img.src = f.small;
  fetchImage(f.src).then(() => { img.src = f.src; }, () => {});
}

/* ---------- Theme ---------- */
$(".theme").addEventListener("click", () => {
  const set = () => { root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark"; try { localStorage.mode = root.dataset.theme; } catch {} };
  document.startViewTransition && !still ? document.startViewTransition(set) : set();
});

/* ---------- Smooth scroll (Lenis). Home moves on its own, so only the inner pages use it ---------- */
const lenis = window.Lenis && !still && !body.matches(".home") ? new Lenis({ autoRaf: true, anchors: true }) : null;
const glide = y => lenis ? lenis.scrollTo(y) : scrollTo(0, y);

/* ---------- Navbar: steps aside while scrolling down, returns when scrolling up ---------- */
let lastY = scrollY;
addEventListener("scroll", () => {
  if (Math.abs(scrollY - lastY) < 6) return;
  $(".bar").classList.toggle("is-away", scrollY > lastY && scrollY > 80); lastY = scrollY;
}, { passive: true });

if (body.matches(".home")) home();
if (body.matches(".project")) project();
if (body.matches(".about")) show($(".about_photo"), photo(ABOUT_PHOTO));
if (body.matches(".contact")) contact();
$(".foot_trail")?.append(...PROJECTS.map(p => {     // every project, small, along the bottom of the inner pages
  const a = document.createElement("a"), img = new Image();
  a.href = p.url; a.setAttribute("aria-label", p.name); img.alt = ""; img.src = p.photos[0].small; a.append(img);
  return a;
}));

/* ---------- Contact form: opens the visitor's own mail app with the message filled in ---------- */
function contact() {
  show($(".contact_photo"), photo(CONTACT_PHOTO));
  $(".form").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target), enc = encodeURIComponent;
    location.href = $(".foot > a").href + `?subject=${enc("Message from " + f.get("name"))}&body=${enc(`${f.get("message")}\n\n${f.get("name")}\n${f.get("email")}`)}`;
    $(".form_note").textContent = "Your mail app opens with the message ready to send.";
  });
}

/* ---------- Project page: one template, filled from ?p= ---------- */
function project() {
  const p = PROJECTS.find(p => p.slug === new URLSearchParams(location.search).get("p"));
  if (!p) return location.replace("index.html#index");
  const next = PROJECTS[mod(p.no + 1, N)], link = $(".next");
  document.title = `${p.name}, Elin Varga`;
  Object.entries({ ...p, no: `${pad(p.no + 1)}/${pad(N)}`, next: next.name, count: p.photos.length }).forEach(([k, v]) => { const el = $(`[data-field="${k}"]`); if (el) el.textContent = v; });
  show($(".opening .hero"), p.photos[0]); $(".opening .hero").alt = p.name;
  show($(".next .hero"), next.photos[0]);
  link.href = next.url;
  link.addEventListener("click", () => {      // the next cover grows into the next page
    $$(".opening :is(.hero, .huge)").forEach(e => { e.style.viewTransitionName = "none"; });
    link.querySelector(".hero").style.viewTransitionName = "shot"; link.querySelector(".huge").style.viewTransitionName = "title";
  });
  Promise.all(p.photos.map((f, i) => small(f).then(img => { f.ratio = img.naturalWidth / img.naturalHeight; f.alt = `${p.name}, photo ${i + 1}`; return f; }, () => null)))
    .then(list => { const photos = list.filter(Boolean); $('[data-field="count"]').textContent = photos.length; viewer(photos); sheet(photos); reel(photos); });
}
const view = i => dispatchEvent(new CustomEvent("view", { detail: i }));

/* All photos in one row, uncropped, same height */
function sheet(photos) {
  $(".sheet").append(...photos.map((f, i) => {
    const b = document.createElement("button"), img = new Image();
    b.type = "button"; b.style.flex = `${f.ratio * 10} 1 0`; b.setAttribute("aria-label", "Enlarge " + f.alt);
    img.alt = f.alt; img.style.aspectRatio = f.ratio; show(img, f); b.append(img); b.onclick = () => view(i);
    return b;
  }));
}

/* Full screen view */
function viewer(photos) {
  const box = $(".viewer"), img = box.querySelector("img"), n = photos.length;
  let at = 0;
  const to = i => { at = mod(i, n); img.src = photos[at].small; img.alt = photos[at].alt; show(img, photos[at]); $(".viewer_no").textContent = `${pad(at + 1)}/${pad(n)}`; };
  addEventListener("view", e => { to(e.detail); box.showModal(); box.focus(); lenis?.stop(); });
  box.addEventListener("close", () => lenis?.start());
  box.addEventListener("click", e => { const by = e.target.dataset.by; by ? to(at + +by) : e.target === img && n > 1 ? to(at + 1) : box.close(); });
  box.addEventListener("keydown", e => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (by) to(at + by); });
}

/* Pinned reel: one photo at a time grows out of the trail, like on the home page */
function reel(photos) {
  const el = $(".reel"), n = photos.length, REST = .09;
  if (n < 2 || still) return el.remove();
  el.style.setProperty("--n", n);
  const imgs = photos.map((f, i) => {
    const img = new Image(); img.alt = ""; img.style.setProperty("--r", f.ratio); show(img, f);
    img.onclick = () => Math.round(pos) === i ? view(i) : glide(spot(i));
    return img;
  });
  $(".reel_photos").append(...imgs);
  $(".reel_list").innerHTML = photos.map((_, i) => `<li>${pad(i + 1)}</li>`).join("");
  $$(".reel_list li").forEach((li, i) => { li.onclick = () => glide(spot(i)); });
  const top = () => el.getBoundingClientRect().top + scrollY, run = () => el.offsetHeight - innerHeight;
  const spot = i => top() + run() * i / (n - 1), where = () => clamp((scrollY - top()) / run(), 0, 1) * (n - 1);
  let pos = 0;
  const draw = () => { pos = where(); imgs.forEach((img, i) => {
    const d = i - pos, a = Math.min(1, Math.abs(d)), y = Math.sign(d) * (a * 43 + Math.max(0, Math.abs(d) - 1) * 5);
    img.style.transform = `translate(-50%, -50%) translateY(${y}vh) scale(${REST + (1 - REST) * (1 - a ** 2.4)})`;
    img.style.zIndex = 100 - Math.round(Math.abs(d) * 10);
    $$(".reel_list li")[i].classList.toggle("is-on", Math.round(pos) === i);
  }); };
  addEventListener("scroll", draw, { passive: true }); addEventListener("resize", draw);
  draw();
}

/* ---------- Home: Showcase, Index and Slider ---------- */
async function home() {
  let view = "", current = null, shot = null;
  root.classList.add("loading");
  try { shot = JSON.parse(sessionStorage.spot || "null"); } catch {}
  const all = PROJECTS.flatMap(p => p.photos);
  const open = (p, img) => { if (img) img.style.viewTransitionName = "shot"; location.href = p.url; };
  addEventListener("pageshow", () => { $(".slider_lift").hidden = true; $$('[style*="view-transition-name"]').forEach(e => { e.style.viewTransitionName = ""; }); });

  function setCurrent(p) {
    if (!p || p === current) return;
    current = p;
    $(".now_no").textContent = `${pad(p.no + 1)}/${pad(N)}`;
    $(".now_name").textContent = p.name; $(".now_type").textContent = p.type; $(".now_place").textContent = p.place;
    $(".now_name").href = $(".now_view").href = p.url;
    $$(".slider_list a").forEach((a, i) => a.classList.toggle("is-on", i === p.no));
  }

  /* Ring */
  const COUNT  = 440;         // photos on the ring
  const REACH  = 10;          // how many photos before/after centre one starts growing
  const SPREAD = 45;          // scatter either side of the ring, in u
  const SIZE   = [110, 172];  // full size, in u (width of a 4:5 photo; others get the same area)
  const REST   = .09;         // scale away from the centre
  const ring = $(".ring"), world = $(".ring_world");
  let items = [], live = [], half = 0, hovered = null;
  const R = { pos: -36, target: 0 };          // in photos. Starts early, so it spins in
  if (shot) { R.target = shot.ring; R.pos = shot.ring - 12; }

  function buildRing(photos) {
    let seed = 7, deck = [];                  // seeded, so the scatter is the same on every load
    const rnd = (a, b) => a + (b - a) * ((seed = seed * 16807 % 2147483647) / 2147483647);
    items = Array.from({ length: COUNT }, (_, i) => {
      if (!deck.length) deck = photos.map(p => [rnd(0, 1), p]).sort((a, b) => a[0] - b[0]).map(d => d[1]);
      const f = deck.pop(), a = i / COUNT * Math.PI * 2, r = 50 * (1 + rnd(-SPREAD, SPREAD) / 990);
      const w = rnd(...SIZE) * Math.sqrt(f.ratio / .8), h = w / f.ratio, img = image(f.small);
      img.className = "ring_item"; img.alt = ""; img.draggable = false; img.src = f.small; img.photo = f;
      img.style.cssText = `left:${50 + r * Math.cos(a)}%;top:${50 - r * Math.sin(a)}%;width:calc(${w} * var(--u));height:calc(${h} * var(--u));` +
        `margin:calc(${-h / 2} * var(--u)) 0 0 calc(${-w / 2} * var(--u));z-index:${rnd(0, 1000) | 0}`;
      return img;
    });
    world.append(...items);
  }
  // Everything depends only on where you are around the circle, so there is no start, no end and no seam
  function drawRing() {
    const a = R.pos / COUNT * Math.PI * 2, mid = Math.round(R.pos), next = [];
    world.style.transform = `translate3d(${-half * Math.cos(a)}px, ${half * Math.sin(a)}px, 0)`;
    for (let k = mid - REACH; k <= mid + REACH; k++) {
      const d = Math.min(1, Math.abs(k - R.pos) / REACH), img = items[mod(k, COUNT)];
      img.style.transform = `scale(${REST + (1 - REST) * (1 - d ** 4)})`;
      next.push(img);
    }
    live.forEach(img => { if (!next.includes(img)) img.style.transform = ""; });
    live = next;
  }
  const atCentre = () => document.elementsFromPoint(innerWidth / 2, innerHeight / 2).find(e => e.photo);
  const ringNow = () => setCurrent((hovered || atCentre())?.photo.project);
  let aim = null, wait = 0, top = 1000;
  function hover(img) {                       // waits a moment, so photos the cursor only passes over stay still
    if (img === aim) return;
    aim = img; clearTimeout(wait);
    img ? wait = setTimeout(pop, 90, img) : pop(null);
  }
  function pop(img) {
    if (hovered) hovered.style.scale = "";
    if (hovered = img) {                      // small photos on the trail open up, large ones only lift
      const now = +/scale\((.+?)\)/.exec(img.style.transform)?.[1] || REST;
      img.style.scale = Math.max(1.05, .45 / now);
      img.style.zIndex = ++top;               // stays in front while it shrinks back
    }
    if (view === "showcase") ringNow();
  }

  /* Index */
  const openRow = i => $$(".index_item").forEach((li, k) => {
    li.classList.toggle("is-open", k === i);
    if (k === i) { const img = li.querySelector("img"); if (!img.sharp) { img.sharp = true; show(img, PROJECTS[i].photos[0]); } setCurrent(PROJECTS[i]); }
  });
  $(".index_list").style.setProperty("--n", N);
  $(".index_list").innerHTML = PROJECTS.map(p => `<li class="index_item"><a class="index_link" href="${p.url}">
    <span class="cols wings index_row"><span>${p.name}</span><span>${p.type}</span><span>${p.place}</span><span>${p.year}</span></span>
    <span class="index_frame"><img class="index_photo" src="${p.photos[0].small}" alt=""></span></a></li>`).join("");
  $$(".index_item").forEach((li, i) => {
    const link = li.firstChild;
    li.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") openRow(i); });
    link.addEventListener("focus", () => { if (link.matches(":focus-visible")) openRow(i); });
    link.addEventListener("click", e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      li.classList.contains("is-open") ? open(PROJECTS[i], li.querySelector("img")) : openRow(i);   // touch: first tap opens the line
    });
  });

  /* Slider */
  const S = { pos: -2, target: 0 };           // in projects
  if (shot) S.pos = S.target = shot.slider;
  $(".slider_list").innerHTML = PROJECTS.map(p => `<li><a href="${p.url}">${p.name}</a></li>`).join("");
  const near = i => { const at = Math.round(S.target); let d = mod(i - at, N); if (d > N / 2) d -= N; return at + d; };
  $$(".slider_list a").forEach((a, i) => {
    a.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") S.target = near(i); });
    a.addEventListener("focus", () => { S.target = near(i); });
  });
  const strip = makeStrip($(".slider_strip"));

  /* Views, by #hash, so links, back and sharing work */
  function setView() {
    const h = location.hash.slice(1), name = ["index", "slider"].includes(h) ? h : "showcase";
    if (name === view) return;
    hover(null);
    view = body.dataset.view = name;
    $$(".view").forEach(v => { const on = v.dataset.name === name; v.classList.toggle("is-on", on); v.inert = !on; });
    $$("[data-view-link]").forEach(a => a.dataset.viewLink === name ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
    if (name === "index") openRow(current?.no ?? 0);
    if (name === "slider" && current) { S.target = near(current.no); if (Math.abs(S.target - S.pos) > 2) S.pos = S.target - 2; strip.dirty = true; }
    if (name === "showcase" && items.length) ringNow();
  }
  addEventListener("hashchange", setView);

  /* Wheel, drag, swipe and arrow keys drive the ring and the slider the same way */
  const mover = () => view === "showcase" ? { at: R, px: innerHeight * .019 } : view === "slider" ? { at: S, px: strip.step() } : null;
  let drag = null, dragged = false, rest = 0;
  const settle = () => { clearTimeout(rest); rest = setTimeout(() => { if (!drag) S.target = Math.round(S.target); }, 140); };
  addEventListener("wheel", e => {
    const m = mover(); if (e.ctrlKey || !m) return;
    const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 33 : 1);
    hover(null); m.at.target += clamp(d, -400, 400) / m.px;
    if (m.at === S) settle();
  }, { passive: true });
  [ring, $(".slider")].forEach(el => el.addEventListener("pointerdown", e => { if (e.button) return; drag = { x: e.clientX, y: e.clientY, v: 0, t: e.timeStamp, el }; dragged = false; }));
  addEventListener("pointermove", e => {
    if (!drag) return e.pointerType === "mouse" && view === "showcase" && hover(e.target.photo ? e.target : null);
    const m = mover(), d = (view === "showcase" ? drag.x - e.clientX : 0) + (drag.y - e.clientY);
    if (!m || !dragged && Math.abs(d) < 6) return;
    if (!dragged) { dragged = true; hover(null); drag.el.classList.add("is-drag"); }
    const move = d / m.px * .9;
    m.at.target += move;
    drag = { ...drag, x: e.clientX, y: e.clientY, v: drag.v * .6 + move / Math.max(1, e.timeStamp - drag.t) * .4, t: e.timeStamp };
  });
  ["pointerup", "pointercancel"].forEach(ev => addEventListener(ev, e => {
    const m = mover(), max = view === "slider" ? 2 : 40;
    if (m && drag && dragged && e.timeStamp - drag.t < 60) m.at.target += clamp(drag.v * 260, -max, max);
    drag?.el.classList.remove("is-drag"); drag = null; settle();
  }));
  addEventListener("click", e => { if (dragged && e.target.closest(".slider, .ring")) { e.preventDefault(); e.stopPropagation(); } dragged = false; }, true);
  addEventListener("keydown", e => {
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!dir) return;
    if (view === "showcase") { hover(null); R.target += dir * 2; }
    if (view === "slider") S.target = Math.round(S.target) + dir;
    if (view === "index") { const r = $$(".index_link"); r[mod(r.findIndex(a => a.parentNode.classList.contains("is-open")) + dir, N)].focus(); }
    e.preventDefault();
  });
  ring.addEventListener("click", e => { if (e.target.photo) open(e.target.photo.project, e.target); });
  const cover = new Image(); cover.className = "slider_lift"; cover.alt = ""; cover.hidden = true; $(".slider").append(cover);
  function lift(p) {                          // a real image over the drawn one, so it can grow into the project
    cover.style.width = strip.width() + "px"; cover.src = p.photos[0].small; cover.hidden = false; open(p, cover);
  }
  $(".slider_strip").addEventListener("click", e => {   // the middle photo opens, the others come to the middle
    const by = Math.round((e.clientY - innerHeight / 2) / strip.step() + S.pos - Math.round(S.pos));
    if (!strip.hit(e.clientX)) return;
    by ? S.target = Math.round(S.pos) + by : lift(PROJECTS[mod(Math.round(S.pos), N)]);
  });
  $(".slider_strip").addEventListener("pointermove", e => { e.target.style.cursor = !drag && strip.hit(e.clientX) ? "pointer" : ""; });
  addEventListener("pagehide", () => { try { sessionStorage.spot = JSON.stringify({ ring: R.target, slider: Math.round(S.target) }); } catch {} });
  const measure = () => { half = world.offsetWidth / 2; strip.resize(); if (items.length) drawRing(); };
  addEventListener("resize", measure);

  /* One loop drives all movement */
  let last = 0, named = 0, bend = 0;
  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000), ease = s => still ? 1 : 1 - Math.exp(-dt * s);
    last = now;
    if (view === "showcase" && R.pos !== R.target) {
      R.pos = Math.abs(R.target - R.pos) < .001 ? R.target : R.pos + (R.target - R.pos) * ease(6.5);
      drawRing();
      if (now - named > 90 || R.pos === R.target) { named = now; ringNow(); }   // hit-testing every frame is costly
    }
    if (view === "slider") {
      const gap = S.target - S.pos;
      bend += ((still ? 0 : Math.tanh(Math.abs(gap) * .8)) - bend) * ease(9);
      if (gap || bend > .002 || strip.dirty) {
        S.pos = Math.abs(gap) < .0005 ? S.target : S.pos + gap * ease(5);
        strip.draw(S.pos, bend < .002 ? 0 : bend);
        setCurrent(PROJECTS[mod(Math.round(S.target), N)]);
      }
    }
    requestAnimationFrame(tick);
  }

  setCurrent(PROJECTS[0]);
  let loaded = 0;
  const first = root.classList.contains("first") && !still;
  const photos = Promise.all(all.map(f => small(f).then(i => { f.ratio = i.naturalWidth / i.naturalHeight; }, () => console.warn("Photo not found:", f.src)).then(() => loaded++)));
  if (first) await new Promise(done => {      // counts the photos in, on the first visit only
    let shown = 0, before = performance.now();
    requestAnimationFrame(function step(now) {
      shown = Math.min(loaded / all.length * 100, shown + (now - before) * .13); before = now;
      $(".load").textContent = shown < 100 ? Math.floor(shown) : "";
      shown < 100 ? requestAnimationFrame(step) : done();
    });
  });
  await photos;
  buildRing(all.filter(f => f.ratio));
  if (first) for (let k = -70; k <= 70; k++) {
    const img = items[mod(k, COUNT)];
    img.classList.add("is-in"); img.style.setProperty("--in", Math.abs(k) * 14 + "ms");
  }
  measure(); if (still) R.pos = R.target;
  setView(); drawRing(); if (view === "showcase") ringNow();
  root.classList.remove("loading");
  setTimeout(() => root.classList.remove("first"), 2600);
  requestAnimationFrame(t => { last = t; tick(t); });
}

/* ---------- Slider drawing: plain WebGL, each photo is a 24 x 24 grid that bends away from the centre ---------- */
function makeStrip(canvas) {
  const gl = canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true }), ASPECT = 1.5;
  const width = () => innerWidth > 800 ? Math.max(innerWidth * .38, Math.min(innerWidth * .5 - 60, innerWidth - 680)) : innerWidth - 28;
  const api = { dirty: true, width, step: () => width() / ASPECT + 6, hit: x => Math.abs(x - innerWidth / 2) < width() / 2, resize() {}, draw() {} };
  if (!gl) return api;
  const prog = gl.createProgram(), GRID = 24, points = [], tex = [];
  [[gl.VERTEX_SHADER, `attribute vec2 a; uniform vec2 screen, size; uniform float y, bend; varying vec2 uv;
    void main() {
      uv = a; vec2 p = (a - .5) * size; p.y += y;
      float ny = p.y / screen.y * 2., nx = p.x / size.x * 2.;
      p.x *= 1. + bend * .3 * ny * ny;                       // wider towards the edges of the screen
      p.y *= 1. + bend * (.12 * ny * ny + .22 * nx * nx);    // and curved, like the inside of a drum
      gl_Position = vec4(p.x / screen.x * 2., -p.y / screen.y * 2., 0, 1);
    }`], [gl.FRAGMENT_SHADER, `precision mediump float; uniform sampler2D t; uniform vec2 crop; varying vec2 uv;
    void main() { gl_FragColor = texture2D(t, (uv - .5) * crop + .5); }`]].forEach(([type, src]) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
  });
  gl.linkProgram(prog); gl.useProgram(prog);
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++)
    [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]].forEach(([i, j]) => points.push((x + i) / GRID, (y + j) / GRID));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, "a"); gl.linkProgram(prog); gl.useProgram(prog); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(["screen", "size", "y", "bend", "crop"].map(n => [n, gl.getUniformLocation(prog, n)]));

  function upload(slot, img, sharp) {
    slot.map ??= gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, slot.map);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    slot.ratio = img.naturalWidth / img.naturalHeight; slot.sharp = sharp; api.dirty = true;
  }
  function load(i) {
    if (tex[i]) return tex[i];
    const f = PROJECTS[i].photos[0], slot = tex[i] = {};
    small(f).then(img => { if (!slot.sharp) upload(slot, img, false); }, () => {});
    return slot;
  }
  function sharpen(i) {                          // the sharp file only for photos you stop at
    const slot = load(i); if (slot.asked) return; slot.asked = true;
    fetchImage(PROJECTS[i].photos[0].src).then(img => img.decode().then(() => upload(slot, img, true))).catch(() => {});
  }
  api.resize = () => {
    const d = Math.min(2, devicePixelRatio); canvas.width = innerWidth * d; canvas.height = innerHeight * d;
    gl.viewport(0, 0, canvas.width, canvas.height); api.dirty = true;
  };
  api.draw = (pos, bend) => {
    api.dirty = false;
    const w = width(), h = w / ASPECT, mid = Math.round(pos), side = Math.ceil(innerHeight / api.step() / 2) + 1;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(u.screen, innerWidth, innerHeight); gl.uniform2f(u.size, w, h); gl.uniform1f(u.bend, bend);
    for (let k = mid - side; k <= mid + side; k++) {
      const i = mod(k, N), slot = load(i);
      if (bend < .15 && Math.abs(k - pos) < 1.6) sharpen(i);
      if (!slot.map) continue;
      gl.bindTexture(gl.TEXTURE_2D, slot.map);
      gl.uniform2f(u.crop, Math.min(1, ASPECT / slot.ratio), Math.min(1, slot.ratio / ASPECT));
      gl.uniform1f(u.y, (k - pos) * api.step());
      gl.drawArrays(gl.TRIANGLES, 0, points.length / 2);
    }
  };
  return api;
}
