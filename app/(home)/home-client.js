/* ═══════════════════════════════════════════════════════════════════════════
   HOME PAGE BEHAVIOUR — everything that moves on the home page.

   The markup itself is rendered on the server (see home-markup.ts), so the
   text is crawlable and nothing is built here. This file only wires up motion
   and interaction, scoped to the page root, and returns a cleanup function so
   React can tear it down (route changes, Strict Mode double mounts).
   ═══════════════════════════════════════════════════════════════════════ */

export function initHome(root) {
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const FINE = matchMedia("(pointer:fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* lifetime bookkeeping */
  let alive = true;
  const ac = new AbortController();
  const timers = new Set();
  const intervals = new Set();
  const observers = [];
  const later = (fn, ms) => {
    const id = setTimeout(() => {
      timers.delete(id);
      if (alive) fn();
    }, ms);
    timers.add(id);
    return id;
  };
  const every = (fn, ms) => {
    const id = setInterval(() => alive && fn(), ms);
    intervals.add(id);
    return id;
  };
  const loop = (fn) => {
    const step = () => {
      if (!alive) return;
      fn();
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const on = (el, ev, fn, opts) => el && el.addEventListener(ev, fn, { ...(opts || {}), signal: ac.signal });

  /* loader */
  const ld = $("#ld");
  if (ld) {
    requestAnimationFrame(() => {
      const b = $("#ldb");
      if (b) b.style.width = "100%";
    });
    later(() => {
      ld.classList.add("go");
      later(() => ld.remove(), 1200);
    }, RM ? 0 : 1100);
  }

  /* nav + chat */
  const nav = $("#nav"), mbtn = $("#mbtn"), chat = $("#chat"), cpan = $("#cpan");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    mbtn.setAttribute("aria-expanded", String(open));
  };
  const setChat = (open) => {
    cpan.classList.toggle("on", open);
    cpan.inert = !open;
    chat.setAttribute("aria-expanded", String(open));
  };
  setMenu(false);
  setChat(false);
  on(mbtn, "click", () => {
    setChat(false);
    setMenu(!nav.classList.contains("open"));
  });
  on(chat, "click", () => {
    setMenu(false);
    setChat(!cpan.classList.contains("on"));
  });
  $$(".links a").forEach((a) => on(a, "click", () => setMenu(false)));
  /* a tap anywhere else, or Escape, closes whichever is open */
  on(document, "click", (e) => {
    if (!nav.contains(e.target)) setMenu(false);
    if (!cpan.contains(e.target) && !chat.contains(e.target)) setChat(false);
  });
  on(document, "keydown", (e) => {
    if (e.key !== "Escape") return;
    const back = cpan.classList.contains("on") ? chat : nav.classList.contains("open") ? mbtn : null;
    setMenu(false);
    setChat(false);
    if (back) back.focus();
  });
  /* scrolling on also closes them */
  let openY = 0;
  on(window, "scroll", () => {
    const open = nav.classList.contains("open") || cpan.classList.contains("on");
    if (!open) openY = scrollY;
    else if (Math.abs(scrollY - openY) > 80) {
      setMenu(false);
      setChat(false);
    }
  }, { passive: true });

  /* hero strip: marquee, curved, bends into an arch on scroll */
  const track = $("#track"), strip = $("#strip");
  const cards = [...track.children];
  let x = 0, hp = 0, heroOn = true, cpos = [], setW = 0;
  const measure = () => {
    cpos = cards.map((c) => c.offsetLeft + c.offsetWidth / 2);
    setW = track.scrollWidth / 3;
  };
  const heroIO = new IntersectionObserver((e) => (heroOn = e[0].isIntersecting));
  heroIO.observe(strip);
  observers.push(heroIO);
  loop(() => {
    if (!heroOn || document.hidden || !setW) return;
    const W = innerWidth, sl = strip.getBoundingClientRect().left;
    if (!RM) x -= 0.45;
    if (-x > setW) x += setW;
    track.style.transform = `translate3d(${x}px,0,0)`;
    const small = innerWidth <= 760;
    const a = small ? 6 + hp * 4 : 14 + hp * 22, b = 26 + hp * 10;
    for (let i = 0; i < cards.length; i++) {
      const cx = sl + cpos[i] + x;
      if (cx < -400 || cx > W + 400) continue;
      const n = clamp((cx - W / 2) / (W / 2), -1.3, 1.3);
      cards[i].style.transform = `translateY(${-n * n * a}px) rotateY(${-n * b}deg) translateZ(${Math.abs(n) * 60}px) rotateZ(${n * hp * 6}deg)`;
    }
  });
  measure();
  on(window, "resize", measure);
  on(window, "load", measure);

  /* typed hero word */
  const HW = ["Launch.", "Brand.", "Reels.", "Website.", "Growth."];
  let hi = 0, hc = HW[0].length, hd = true;
  const tw = $("#tw");
  (function typ() {
    if (RM || !alive) return;
    const w = HW[hi];
    if (hd) {
      if (hc > 0) {
        hc--;
        tw.textContent = w.slice(0, hc) || "​";
        return later(typ, 45);
      }
      hd = false;
      hi = (hi + 1) % HW.length;
    }
    const n = HW[hi];
    if (hc < n.length) {
      hc++;
      tw.textContent = n.slice(0, hc);
      return later(typ, 95);
    }
    hd = true;
    later(typ, 1900);
  })();

  /* work folders: fan out on hover */
  const fan = [[-24, 6, -7], [0, -10, 0], [24, 6, 7]];
  const fanH = [[-30, -30, -12], [0, -56, 0], [30, -30, 12]];
  const tf = (a) => `translate(calc(-50% + ${a[0]}cqw),${a[1]}px) rotate(${a[2]}deg)`;
  $$(".fc").forEach((f) => {
    const cs = f.querySelectorAll(".card");
    const set = (a) => cs.forEach((c, i) => (c.style.transform = tf(a[i])));
    on(f, "mouseenter", () => set(fanH));
    on(f, "mouseleave", () => set(fan));
  });

  /* services: the row in view is active; hover/tap pins one */
  const sis = $$(".si");
  let pinned = -1;
  const actS = (i) => sis.forEach((s, j) => s.classList.toggle("act", j === i));
  sis.forEach((si, i) => {
    const h = si.querySelector(".hd");
    on(h, "click", () => {
      pinned = i;
      actS(i);
    });
    on(h, "keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        pinned = i;
        actS(i);
      }
    });
  });
  const svcScroll = () => {
    if (pinned >= 0) return;
    let best = 0, bd = 1e9;
    sis.forEach((s, i) => {
      const r = s.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight * 0.5);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    actS(best);
  };
  const cur = $("#cur");
  if (FINE) {
    on($("#svc"), "mousemove", (e) => {
      cur.style.left = e.clientX + "px";
      cur.style.top = e.clientY + "px";
      cur.classList.add("on");
      const si = e.target.closest(".si");
      if (si) {
        pinned = sis.indexOf(si);
        actS(pinned);
      }
    });
    on($("#svc"), "mouseleave", () => {
      cur.classList.remove("on");
      pinned = -1;
    });
  }

  /* rope through the steps into the founder passes */
  const jr = $("#jr"), svg = $("#rope"), rp = $("#rp"), rpg = $("#rpg");
  const sts = $$(".st"), passes = $$(".pass");
  let L = 0, samp = [], stLen = [], psLen = [];
  const bez = (p0, p1, p2, p3, t) => {
    const u = 1 - t;
    return [
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ];
  };
  /* smooth S-curve from p to n; o.r adds a real loop part-way along */
  function seg(out, p, n, o = {}) {
    const dy = n[1] - p[1], k = o.k ?? 0.62;
    const c1 = o.c1 || [p[0] + (o.sx || 0), p[1] + dy * k];
    const c2 = o.c2 || [n[0] - (o.ex || 0), n[1] - dy * k];
    const N = o.N || 70;
    for (let i = 1; i <= N; i++) {
      const t = i / N;
      let q = bez(p, c1, c2, n, t);
      if (o.r) {
        const a0 = o.at ?? 0.5, w = o.w ?? 0.34, u = (t - (a0 - w / 2)) / w;
        if (u > 0 && u < 1) {
          const A = u * Math.PI * 2, e = Math.sin(u * Math.PI);
          q = [q[0] + o.dir * o.r * Math.sin(A) * (0.6 + 0.4 * e), q[1] - o.r * (1 - Math.cos(A)) * (0.6 + 0.4 * e)];
        }
      }
      out.push(q);
    }
  }
  function smooth(P) {
    let d = `M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;
    for (let i = 1; i < P.length - 1; i++) {
      const m = [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2];
      d += ` Q${P[i][0].toFixed(1)},${P[i][1].toFixed(1)} ${m[0].toFixed(1)},${m[1].toFixed(1)}`;
    }
    const l = P[P.length - 1];
    return d + ` L${l[0].toFixed(1)},${l[1].toFixed(1)}`;
  }
  function build() {
    const jb = jr.getBoundingClientRect(), Wd = jb.width, Hd = jb.height, mob = innerWidth <= 760;
    svg.setAttribute("width", Wd);
    svg.setAttribute("height", Hd);
    svg.setAttribute("viewBox", `0 0 ${Wd} ${Hd}`);
    const c = (el) => {
      const r = el.getBoundingClientRect();
      return [r.left + r.width / 2 - jb.left, r.top + r.height / 2 - jb.top];
    };
    const ic = sts.map((s) => c(s.querySelector(".ic")));
    const R0 = mob ? 30 : 78;
    const P = [];
    const stTop = $("#steps").getBoundingClientRect().top - jb.top;
    if (mob) {
      const start = [ic[0][0], stTop - 40];
      P.push(start);
      seg(P, start, ic[0], { c1: [ic[0][0], stTop], c2: [ic[0][0], ic[0][1] - 50], N: 30 });
    } else {
      const start = [Wd * 0.97, -20];
      P.push(start);
      seg(P, start, ic[0], { c1: [Wd * 0.99, ic[0][1] * 0.45], c2: [ic[0][0] + Wd * 0.16, ic[0][1] - ic[0][1] * 0.3], r: R0 * 0.75, dir: 1, at: 0.58, w: 0.3 });
    }
    ic.forEach((p, i) => {
      const n = ic[i + 1];
      if (!n) return;
      const dir = n[0] < p[0] ? 1 : -1;
      if (mob) seg(P, p, n, { c1: [p[0], p[1] + (n[1] - p[1]) * 0.5], c2: [n[0], n[1] - (n[1] - p[1]) * 0.5], r: i % 2 === 0 ? 14 : 0, dir: -dir, at: 0.5, w: 0.3 });
      else seg(P, p, n, { k: 0.7, sx: -dir * Wd * 0.06, ex: dir * Wd * 0.06, r: i % 2 === 0 ? R0 : 0, dir: -dir, at: 0.5, w: 0.36 });
    });
    const fy = $("#about").getBoundingClientRect().top - jb.top;
    const an = passes.map((p) => {
      const r = p.querySelector(".hook").getBoundingClientRect();
      return [r.left + r.width / 2 - jb.left, r.top - jb.top + 3];
    });
    const last = ic[ic.length - 1];
    if (mob) {
      const m = [last[0], fy + 10];
      seg(P, last, m, { c1: [last[0], last[1] + 120], c2: [m[0], m[1] - 80], N: 30 });
      seg(P, m, an[0], { c1: [m[0], m[1] + 50], c2: [an[0][0] - 50, an[0][1] - 10], N: 40 });
    } else {
      const sw = [Wd * 0.08, fy + 70];
      seg(P, last, sw, { k: 0.6, c2: [Wd * 0.32, fy + 10], r: R0 * 0.9, dir: 1, at: 0.62, w: 0.3 });
      seg(P, sw, an[0], { c1: [Wd * 0.3, fy + 150], c2: [an[0][0] - Wd * 0.14, an[0][1] - 90], r: R0 * 0.7, dir: -1, at: 0.45, w: 0.3 });
    }
    const mid = [(an[0][0] + an[1][0]) / 2, Math.max(an[0][1], an[1][1]) + 46];
    seg(P, an[0], an[1], { c1: [an[0][0] + 30, mid[1]], c2: [an[1][0] - 30, mid[1]], N: 40 });
    seg(P, an[1], [Wd + 60, an[1][1] - 50], { c1: [an[1][0] + 60, an[1][1] + 30], c2: [Wd - 40, an[1][1] - 40], N: 30 });
    const d = smooth(P);
    rp.setAttribute("d", d);
    rpg.setAttribute("d", d);
    rp.setAttribute("stroke-width", mob ? 6 : 9);
    rpg.setAttribute("stroke-width", mob ? 14 : 22);
    L = rp.getTotalLength();
    samp = [];
    const qs = [];
    let my = -1e9;
    const stp = Math.max(6, L / 900);
    for (let l = 0; l <= L; l += stp) {
      const q = rp.getPointAtLength(l);
      qs.push([l, q.x, q.y]);
      my = Math.max(my, q.y);
      samp.push([l, my]);
    }
    const near = (t) => {
      let b = 0, bd = 1e9;
      for (const [l, qx, qy] of qs) {
        const dd = (qx - t[0]) ** 2 + (qy - t[1]) ** 2;
        if (dd < bd) {
          bd = dd;
          b = l;
        }
      }
      return b;
    };
    stLen = ic.map(near);
    psLen = an.map(near);
    [rp, rpg].forEach((p) => (p.style.strokeDasharray = L));
    ropeScroll();
  }
  function ropeScroll() {
    if (!L) return;
    const jb = jr.getBoundingClientRect(), target = innerHeight * 0.62 - jb.top;
    let len = 0;
    for (const s of samp) {
      if (s[1] <= target) len = s[0];
      else break;
    }
    if (RM) len = L;
    const off = L - len;
    rp.style.strokeDashoffset = off;
    rpg.style.strokeDashoffset = off;
    sts.forEach((s, i) => s.classList.toggle("lit", len >= stLen[i] - 4));
    passes.forEach((p, i) => p.classList.toggle("on", len >= psLen[i] - 4));
  }

  /* founder line: clean blur swap */
  const SW = ["Rutvi & Dibesh.", "brand builders.", "a creative lab.", "your growth team."];
  let si2 = 0;
  const scr = $("#scr");
  if (!RM)
    every(() => {
      scr.classList.add("sw");
      later(() => {
        si2 = (si2 + 1) % SW.length;
        scr.textContent = SW[si2];
        scr.classList.remove("sw");
      }, 380);
    }, 3400);

  /* lab reports: rotate between our own projects (facts only) */
  const RQ = $$("#chips button").map((b) => ({ text: b.dataset.text, href: b.dataset.href }));
  let qi = 0;
  const qel = $("#q"), chips = $("#chips");
  function showQ(i) {
    qi = i;
    chips.querySelectorAll("button").forEach((b, j) => b.classList.toggle("on", j === i));
    $("#vp").href = RQ[i].href;
    qel.classList.add("out");
    later(() => {
      qel.textContent = RQ[i].text;
      qel.classList.remove("out");
    }, 450);
  }
  const nq = () => showQ((qi + 1) % RQ.length);
  let qt = RM ? 0 : every(nq, 6000);
  on(chips, "click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    showQ(+b.dataset.i);
    if (qt) {
      clearInterval(qt);
      intervals.delete(qt);
      qt = every(nq, 6000);
    }
  });

  /* statement reveal, word by word */
  const st = $("#state");
  const sw = $$("#state span");
  const stScroll = () => {
    const r = st.getBoundingClientRect();
    const p = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35));
    const n = RM ? sw.length : Math.round(p * sw.length);
    sw.forEach((s, i) => s.classList.toggle("on", i < n));
  };

  /* FAQ: one open at a time */
  $$(".fq button").forEach((b) =>
    on(b, "click", () => {
      const q = b.closest(".fq"), open = !q.classList.contains("open");
      $$(".fq").forEach((x2) => {
        x2.classList.remove("open");
        x2.querySelector("button").setAttribute("aria-expanded", "false");
      });
      if (open) {
        q.classList.add("open");
        b.setAttribute("aria-expanded", "true");
      }
    })
  );

  /* CTA typing + shrink into the work gallery */
  const T = ["brand it.", "shoot it.", "build it.", "launch it."];
  let ti = 0, tc = 0, del = false;
  const ty = $("#ty");
  (function typ() {
    if (!alive) return;
    const w = T[ti];
    if (RM) {
      ty.textContent = T[0];
      return;
    }
    ty.textContent = w.slice(0, tc);
    if (!del && tc < w.length) tc++;
    else if (!del) {
      del = true;
      return later(typ, 1500);
    } else if (tc > 0) tc--;
    else {
      del = false;
      ti = (ti + 1) % T.length;
    }
    later(typ, del ? 45 : 95);
  })();
  const gal = $("#gal"), ctaw = $("#contact"), cta = $("#cta");
  const ctaScroll = () => {
    const r = ctaw.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight));
    const s = RM ? 0 : clamp((p - 0.1) / 0.5);
    const lift = -s * Math.min(cta.offsetHeight * 0.62, 380);
    cta.style.transform = `translateY(${lift}px) scale(${1 - s * 0.06})`;
    gal.style.transform = `translateY(${lift + (1 - s) * 120}px) translateX(${-p * Math.max(0, gal.scrollWidth - innerWidth * 0.9)}px)`;
    gal.style.opacity = 0.2 + s * 0.8;
  };

  /* reveal on view */
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.15 }
  );
  $$(".rv,.bw,.alc").forEach((el) => io.observe(el));
  observers.push(io);

  /* nav state */
  const secs = ["top", "work", "services", "about", "contact"].map((id) => $("#" + id));
  const nl = $$(".links a");
  const navScroll = () => {
    let a = 0;
    secs.forEach((s, i) => {
      if (s && s.getBoundingClientRect().top < innerHeight * 0.4) a = i;
    });
    nl.forEach((l, i) => l.classList.toggle("on", i === a));
  };

  /* hero bend */
  const heroScroll = () => {
    hp = RM ? 0 : clamp(scrollY / (innerHeight * 0.8));
    strip.style.transform = `scale(${1 + hp * 0.1})`;
  };

  /* dot wordmark built from the real Véyra logo; the star is gold and twinkles */
  const cv = $("#dots"), cx = cv.getContext("2d");
  let base = [], star = [], mx = -999, my = -999, fp = 0, footOn = false;
  const logoImg = new Image();
  logoImg.src = "/v2/veyra_pearl.png";
  function buildDots() {
    if (!logoImg.complete || !logoImg.naturalWidth) return;
    const dpr = Math.min(2, devicePixelRatio || 1), Wc = cv.clientWidth, Hc = cv.clientHeight;
    if (!Wc || !Hc) return;
    cv.width = Wc * dpr;
    cv.height = Hc * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const o = document.createElement("canvas"), oc = o.getContext("2d", { willReadFrequently: true });
    o.width = Wc;
    o.height = Hc;
    const sc = Math.min((Wc * 0.92) / logoImg.naturalWidth, (Hc * 0.94) / logoImg.naturalHeight);
    const lw = logoImg.naturalWidth * sc, lh = logoImg.naturalHeight * sc;
    oc.drawImage(logoImg, (Wc - lw) / 2, Hc - lh, lw, lh);
    let d;
    try {
      d = oc.getImageData(0, 0, Wc, Hc).data;
    } catch {
      return;
    }
    const g = Math.max(5, Math.round(Wc / 190));
    base = [];
    star = [];
    /* The logo's gold star is tiny, so the dot grid would only catch a few
       pixels of it. Find where it sits and redraw it as a proper four-point
       star (✦) in gold dots, a little larger than in the logo. */
    let sx0 = 1e9, sy0 = 1e9, sx1 = -1, sy1 = -1;
    for (let y = 0; y < Hc; y++)
      for (let x2 = 0; x2 < Wc; x2++) {
        const i = (y * Wc + x2) * 4;
        if (d[i + 3] > 110 && d[i] - d[i + 2] > 40) {
          if (x2 < sx0) sx0 = x2;
          if (x2 > sx1) sx1 = x2;
          if (y < sy0) sy0 = y;
          if (y > sy1) sy1 = y;
        }
      }
    const hasStar = sx1 >= 0;
    const scx = (sx0 + sx1) / 2, scy = (sy0 + sy1) / 2;
    const SR = hasStar ? Math.max(((sx1 - sx0 + sy1 - sy0) / 4) * 1.9, g * 4.2) : 0;
    const starPath = new Path2D();
    if (hasStar) {
      /* ✦: four sharp points joined by inward curves */
      const tip = (k) => [scx + Math.cos((k * Math.PI) / 2 - Math.PI / 2) * SR, scy + Math.sin((k * Math.PI) / 2 - Math.PI / 2) * SR];
      const t0 = tip(0);
      starPath.moveTo(t0[0], t0[1]);
      for (let k = 1; k <= 4; k++) {
        const t = tip(k % 4), a = (k * Math.PI) / 2 - Math.PI / 2 - Math.PI / 4;
        starPath.quadraticCurveTo(scx + Math.cos(a) * SR * 0.14, scy + Math.sin(a) * SR * 0.14, t[0], t[1]);
      }
      starPath.closePath();
    }
    for (let y = 0; y < Hc; y += g)
      for (let x2 = 0; x2 < Wc; x2 += g) {
        const i = (y * Wc + x2) * 4;
        if (d[i + 3] < 110) continue;
        if (hasStar && Math.hypot(x2 - scx, y - scy) < SR * 0.95) continue;
        if (d[i] - d[i + 2] > 40) continue;
        base.push([x2, y, g, Math.random() * 0.7 + (y / Hc) * 0.3]);
      }
    if (hasStar) {
      const sg = g * 0.55;
      for (let y = scy - SR; y <= scy + SR; y += sg)
        for (let x2 = scx - SR; x2 <= scx + SR; x2 += sg)
          if (oc.isPointInPath(starPath, x2, y)) star.push([x2, y, sg]);
    }
    drawDots();
  }
  on(logoImg, "load", () => {
    buildDots();
    footScroll();
  });
  function drawDots() {
    cx.clearRect(0, 0, cv.width, cv.height);
    const t = performance.now() / 1000;
    for (const [x2, y, g, th] of base) {
      if (th > fp) continue;
      const k = mx < 0 ? 0 : clamp(1 - Math.hypot(x2 - mx, y - my) / 120);
      cx.fillStyle = k > 0 ? `rgba(${(201 + k * 40) | 0},${(163 + k * 50) | 0},${(90 + k * 60) | 0},${0.4 + k * 0.6})` : "rgba(216,210,198,.32)";
      cx.beginPath();
      cx.arc(x2, y, g * 0.34 + k * g * 0.25, 0, 7);
      cx.fill();
    }
    if (fp > 0.5)
      for (const [x2, y, g] of star) {
        const tw2 = 0.6 + 0.4 * Math.sin(t * 2.4 + x2 * 0.05 + y * 0.04);
        cx.fillStyle = `rgba(233,210,156,${tw2})`;
        cx.beginPath();
        cx.arc(x2, y, g * (0.32 + tw2 * 0.22), 0, 7);
        cx.fill();
      }
  }
  function footScroll() {
    const r = cv.getBoundingClientRect();
    footOn = r.top < innerHeight && r.bottom > 0;
    const p = RM ? 1 : clamp((innerHeight - r.top) / (r.height * 1.2));
    if (Math.abs(p - fp) > 0.01 || (p === 1 && fp !== 1)) {
      fp = p;
      drawDots();
    }
  }
  (function twinkle() {
    if (!alive) return;
    if (footOn && !RM && star.length && !document.hidden) drawDots();
    later(() => requestAnimationFrame(twinkle), 60);
  })();
  let mvq = false;
  on(cv, "mousemove", (e) => {
    const r = cv.getBoundingClientRect();
    mx = e.clientX - r.left;
    my = e.clientY - r.top;
    if (!mvq) {
      mvq = true;
      requestAnimationFrame(() => {
        mvq = false;
        if (alive) drawDots();
      });
    }
  });
  on(cv, "mouseleave", () => {
    mx = my = -999;
    drawDots();
  });

  /* lab passes: spring physics, drag to swing, tap to flip */
  const PS = passes.map((el, i) => ({ el, a: (i ? -1 : 1) * 0.08, v: 0, drag: false, moved: 0, ph: i * 2.1 }));
  let passOn = false;
  const passIO = new IntersectionObserver((e) => (passOn = e[0].isIntersecting));
  passIO.observe($("#passes"));
  observers.push(passIO);
  PS.forEach((P) => {
    const el = P.el;
    let lt = 0, pv = [0, 0], off = 0;
    const links = [...el.querySelectorAll("a")];
    const flip = () => {
      const back = el.classList.toggle("fl");
      links.forEach((a) => (a.tabIndex = back ? 0 : -1));
    };
    const raw = (e) => -Math.atan2(e.clientX - pv[0], Math.max(40, e.clientY - pv[1]));
    on(el, "pointerdown", (e) => {
      if (e.target.closest("a")) return; // let links on the back open
      const h = el.querySelector(".hook").getBoundingClientRect();
      pv = [h.left + h.width / 2, h.top];
      off = P.a - raw(e);
      P.drag = true;
      P.moved = 0;
      el.classList.add("drag");
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        /* older browsers */
      }
      lt = performance.now();
    });
    on(el, "pointermove", (e) => {
      if (!P.drag) return;
      const a = clamp(raw(e) + off, -1.1, 1.1), now = performance.now();
      P.v = ((a - P.a) / Math.max(8, now - lt)) * 16;
      P.moved += Math.abs(a - P.a);
      P.a = a;
      lt = now;
    });
    const up = () => {
      if (!P.drag) return;
      P.drag = false;
      el.classList.remove("drag");
      if (P.moved < 0.04) flip();
    };
    on(el, "pointerup", up);
    on(el, "pointercancel", up);
    on(el, "keydown", (e) => {
      if (e.target.closest("a")) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        flip();
        P.v += 0.08;
      }
    });
    on(el, "mouseenter", () => {
      if (!P.drag) P.v += 0.03;
    });
  });
  loop(() => {
    if (!passOn || document.hidden) return;
    const t = performance.now() / 1000;
    for (const P of PS) {
      if (!P.drag) {
        const tgt = RM ? 0 : Math.sin(t * 1.3 + P.ph) * 0.045;
        P.v += -(P.a - tgt) * 0.035 - P.v * 0.045;
        P.a += P.v;
      }
      P.el.style.transform = `rotate(${P.a}rad)`;
    }
  });

  /* persona: cursor ring, magnetic buttons, tilting folders (desktop only) */
  if (FINE && !RM) {
    const ring = document.createElement("div");
    ring.className = "ring";
    root.appendChild(ring);
    let rx = -100, ry = -100, tx = -100, ty2 = -100;
    on(
      window,
      "pointermove",
      (e) => {
        if (tx < -50) {
          rx = e.clientX;
          ry = e.clientY;
          ring.style.opacity = 1;
        }
        tx = e.clientX;
        ty2 = e.clientY;
        const h = e.target.closest && e.target.closest("a,button,[role=button],.pass");
        ring.classList.toggle("big", !!h);
        ring.classList.toggle("hide", cur.classList.contains("on"));
      },
      { passive: true }
    );
    loop(() => {
      rx += (tx - rx) * 0.2;
      ry += (ty2 - ry) * 0.2;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    });
    $$(".btn").forEach((b) => {
      on(b, "pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px,${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
      });
      on(b, "pointerleave", () => (b.style.transform = ""));
    });
    $$(".fc").forEach((f) => {
      on(f, "pointermove", (e) => {
        const r = f.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        f.style.transform = `perspective(1000px) rotateX(${-py * 5}deg) rotateY(${px * 6}deg) translateY(-4px)`;
      });
      on(f, "pointerleave", () => (f.style.transform = ""));
    });
  }

  /* wiring */
  let tick = false;
  function onScroll() {
    if (tick) return;
    tick = true;
    requestAnimationFrame(() => {
      tick = false;
      if (!alive) return;
      ropeScroll();
      stScroll();
      navScroll();
      svcScroll();
      ctaScroll();
      heroScroll();
      footScroll();
    });
  }
  on(window, "scroll", onScroll, { passive: true });
  let built = false, rt = 0;
  const boot = () => {
    if (built || !alive) return;
    built = true;
    measure();
    build();
    buildDots();
    onScroll();
  };
  const ro = new ResizeObserver(() => {
    if (!built) return;
    clearTimeout(rt);
    rt = later(() => {
      build();
      buildDots();
      onScroll();
    }, 200);
  });
  ro.observe(jr);
  ro.observe(cv);
  observers.push(ro);
  document.fonts.ready.then(() => later(boot, RM ? 0 : 900));
  later(boot, 2500);
  onScroll();

  return () => {
    alive = false;
    ac.abort();
    timers.forEach(clearTimeout);
    intervals.forEach(clearInterval);
    observers.forEach((o) => o.disconnect());
    root.querySelectorAll(".ring").forEach((r) => r.remove());
  };
}
