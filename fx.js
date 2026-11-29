/** Motion + lightbox — no pixel dude */
import { dict } from "./i18n.js";

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
const fineHover = window.matchMedia("(hover: hover) and (pointer: fine)");

function ready() {
  const go = () => document.documentElement.classList.add("is-ready");
  if (reduce.matches) {
    go();
    return;
  }
  Promise.race([
    document.fonts?.ready ?? Promise.resolve(),
    new Promise((r) => setTimeout(r, 400)),
  ])
    .catch(() => {})
    .then(() => requestAnimationFrame(go));
  // hard fallback if fonts hang
  setTimeout(go, 900);
}

function lightbox() {
  const box = document.querySelector("[data-lightbox]");
  const img = box?.querySelector("img");
  if (!box || !img) return;
  const close = () => {
    box.hidden = true;
    img.removeAttribute("src");
  };
  document.querySelectorAll("[data-zoom]").forEach((el) => {
    el.addEventListener("click", () => {
      img.src = el.currentSrc || el.src;
      img.alt = el.alt || "";
      box.hidden = false;
    });
  });
  box.querySelector("[data-lightbox-close]")?.addEventListener("click", close);
  box.addEventListener("click", (e) => {
    if (e.target === box) close();
  });
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !box.hidden) close();
  });
}

function enter() {
  const hero = document.querySelector("[data-enter]");
  if (!hero) return;
  const mark = () => hero.classList.add("is-in");
  mark();
  requestAnimationFrame(mark);
}

function reveals() {
  const heads = [...document.querySelectorAll(".build__head, .section > .grid > .label")];
  heads.forEach((el) => el.classList.add("reveal-head"));

  const groups = [
    [...document.querySelectorAll(".score__row > div")],
    [...document.querySelectorAll(".exp-job")],
    [...document.querySelectorAll("#stack .logo-grid li")],
    [...document.querySelectorAll("#tools .logo-grid li")],
    [...document.querySelectorAll(".shot")],
    [...document.querySelectorAll(".contact-card")],
    [...document.querySelectorAll(".composer")],
  ];

  const nodes = [];
  groups.forEach((group) => {
    group.forEach((el, i) => {
      el.classList.add("reveal");
      el.style.setProperty("--i", String(Math.min(i, 11)));
      nodes.push(el);
    });
  });

  const all = [...heads, ...nodes];
  if (reduce.matches) {
    all.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        io.unobserve(en.target);
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -10% 0px" }
  );
  all.forEach((el) => io.observe(el));
}

function navCurrent() {
  const links = [...document.querySelectorAll(".top__nav a")];
  if (!links.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => {
          if (a.hash === `#${en.target.id}`) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  document.querySelectorAll("main > section[id]").forEach((s) => io.observe(s));
}

function shotHover() {
  if (!fineHover.matches || reduce.matches) return;
  document.querySelectorAll(".shot, .exhibit, .work-deck__shot").forEach((f) => {
    const tag = Object.assign(document.createElement("span"), {
      className: "shot__tag",
      textContent: "↗",
    });
    tag.setAttribute("aria-hidden", "true");
    f.append(tag);
    f.addEventListener(
      "pointermove",
      (e) => {
        const r = f.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        f.style.setProperty("--x", String(x));
        f.style.setProperty("--y", String(y));
        f.style.setProperty("--px", String(x / r.width));
        f.style.setProperty("--py", String(y / r.height));
      },
      { passive: true }
    );
  });
}

function deliveryReel() {
  const d = document.querySelector("[data-delivery]");
  if (!d) return;
  const steps = [...d.querySelectorAll(".log li[data-n]")];
  if (!steps.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        d.style.setProperty("--n", en.target.dataset.n);
        steps.forEach((s) => s.classList.toggle("is-active", s === en.target));
      });
    },
    { rootMargin: "-40% 0px -40% 0px" }
  );
  steps.forEach((s) => io.observe(s));
}

function eduReel() {
  const root = document.querySelector("[data-edu-reel]");
  if (!root) return;
  const items = [...root.querySelectorAll("[data-edu-item]")];
  const diplomas = [...root.querySelectorAll("[data-edu-diploma]")];
  const nodes = [...root.querySelectorAll("[data-edu-node]")];
  const idx = root.querySelector("[data-edu-idx]");
  const steps = [...root.querySelectorAll("[data-edu-step]")];
  if (!items.length || !steps.length) return;

  if (reduce.matches) {
    items.forEach((el) => el.classList.add("is-active"));
    diplomas.forEach((el) => el.classList.add("is-active"));
    return;
  }

  let current = 0;
  let dir = "down";
  let lastY = window.scrollY;
  const hintUp = root.querySelector('[data-edu-hint="up"]');
  const hintDown = root.querySelector('[data-edu-hint="down"]');

  const syncHint = () => {
    const canUp = current > 0;
    const canDown = current < items.length - 1;
    if (hintUp) hintUp.classList.toggle("is-on", dir === "up" && canUp);
    if (hintDown) hintDown.classList.toggle("is-on", dir === "down" && canDown);
  };

  const setActive = (n) => {
    if (n === current) return;
    const prev = current;
    current = n;
    items.forEach((el, i) => {
      el.classList.toggle("is-exit", i === prev && i !== n);
      el.classList.toggle("is-active", i === n);
      if (i !== prev && i !== n) el.classList.remove("is-exit");
    });
    diplomas.forEach((el, i) => {
      el.classList.toggle("is-exit", i === prev && i !== n);
      el.classList.toggle("is-active", i === n);
      if (i !== prev && i !== n) el.classList.remove("is-exit");
    });
    root.style.setProperty("--i", n);
    if (idx) idx.textContent = String(n + 1).padStart(2, "0");
    nodes.forEach((d, i) => {
      d.classList.toggle("is-on", i === n);
      d.classList.toggle("is-past", i < n);
    });
    syncHint();
  };

  let raf = 0;
  const onScroll = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const y = window.scrollY;
      const dy = y - lastY;
      if (Math.abs(dy) >= 2) {
        dir = dy > 0 ? "down" : "up";
        lastY = y;
        syncHint();
      }
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        setActive(Number(en.target.dataset.n) || 0);
      });
    },
    { rootMargin: "-42% 0px -42% 0px", threshold: 0 }
  );
  steps.forEach((s) => io.observe(s));
  syncHint();
}

function expTrack() {
  const root = document.querySelector("[data-exp-track]");
  if (!root) return;
  const jobs = [...root.querySelectorAll("[data-exp-job]")];
  const nodes = [...root.querySelectorAll("[data-exp-node]")];
  const idx = root.querySelector("[data-exp-idx]");
  const fill = root.querySelector("[data-exp-fill]");
  if (!jobs.length) return;

  const paint = (n) => {
    jobs.forEach((el, i) => {
      el.classList.toggle("is-on", i === n);
      el.classList.toggle("is-past", i < n);
    });
    nodes.forEach((d, i) => {
      d.classList.toggle("is-on", i === n);
      d.classList.toggle("is-past", i < n);
    });
    if (idx) idx.textContent = String(n + 1).padStart(2, "0");
    if (fill) {
      const t = jobs.length <= 1 ? 1 : n / (jobs.length - 1);
      fill.style.transform = `scaleY(${Math.max(0.08, t)})`;
    }
  };

  if (reduce.matches) {
    jobs.forEach((el) => el.classList.add("is-on", "is-past"));
    nodes.forEach((d) => d.classList.add("is-on", "is-past"));
    if (fill) fill.style.transform = "scaleY(1)";
    return;
  }

  let current = 0;
  paint(0);

  // Pick the job that currently owns the focus line — IO with a thin
  // middle band skipped short cards (0 → 2) when several fired at once.
  const focusY = () => window.innerHeight * 0.4;
  const pick = () => {
    const y = focusY();
    let n = current;
    let hit = false;
    jobs.forEach((job, i) => {
      const r = job.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) {
        n = i;
        hit = true;
      }
    });
    if (!hit) {
      let best = Infinity;
      jobs.forEach((job, i) => {
        const r = job.getBoundingClientRect();
        const d = Math.abs((r.top + r.bottom) / 2 - y);
        if (d < best) {
          best = d;
          n = i;
        }
      });
    }
    if (n === current) return;
    current = n;
    paint(n);
  };

  let raf = 0;
  const onScroll = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      pick();
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  pick();
}

function workDeck() {
  const root = document.querySelector("[data-work-deck]");
  if (!root) return;
  const shots = [...root.querySelectorAll("[data-work-shot]")];
  const panels = [...root.querySelectorAll("[data-work-panel]")];
  const nodes = [...root.querySelectorAll("[data-work-node]")];
  const idx = root.querySelector("[data-work-idx]");
  const total = root.querySelector("[data-work-total]");
  const frame = root.querySelector("[data-work-frame]");
  const film = root.querySelector("[data-work-film]");
  const prevBtn = root.querySelector("[data-work-prev]");
  const nextBtn = root.querySelector("[data-work-next]");
  if (!shots.length) return;

  const byProject = new Map();
  shots.forEach((el) => {
    const p = Number(el.dataset.workProject) || 0;
    if (!byProject.has(p)) byProject.set(p, []);
    byProject.get(p).push(el);
  });
  byProject.forEach((list) =>
    list.sort((a, b) => (Number(a.dataset.workShot) || 0) - (Number(b.dataset.workShot) || 0))
  );

  const projectIds = [...byProject.keys()].sort((a, b) => a - b);
  const projectCount = projectIds.length;
  const frameKeys = ["workFrame1", "workFrame2", "workFrame3", "workFrame4"];
  let project = projectIds[0] ?? 0;
  let shot = 0;
  let prevKey = `${project}:0`;

  const projectShots = (p) => byProject.get(p) || [];
  const wrapProject = (p) => {
    const i = projectIds.includes(p) ? projectIds.indexOf(p) : Number(p) || 0;
    const n = ((i % projectCount) + projectCount) % projectCount;
    return projectIds[n];
  };
  const shiftProject = (delta) => {
    const i = projectIds.indexOf(project);
    return projectIds[((i + delta) % projectCount + projectCount) % projectCount];
  };
  const frameLabel = (p) => {
    const lang = document.documentElement.dataset.lang || "ru";
    const key = frameKeys[projectIds.indexOf(p)] || frameKeys[0];
    return dict[lang]?.[key] || dict.ru[key] || "";
  };

  const paintFilm = () => {
    if (!film) return;
    const list = projectShots(project);
    film.innerHTML = "";
    list.forEach((el, i) => {
      const img = el.querySelector("img");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "work-deck__thumb" + (i === shot ? " is-on" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", i === shot ? "true" : "false");
      btn.setAttribute("aria-label", String(i + 1).padStart(2, "0"));
      btn.dataset.workThumb = String(i);
      if (img) {
        const thumb = document.createElement("img");
        thumb.src = img.currentSrc || img.src;
        thumb.alt = "";
        thumb.loading = "lazy";
        btn.appendChild(thumb);
      }
      btn.addEventListener("click", () => paint(project, i));
      film.appendChild(btn);
    });
  };

  const paint = (p, s) => {
    project = wrapProject(p);
    const nextList = projectShots(project);
    if (!nextList.length) return;
    shot = ((s % nextList.length) + nextList.length) % nextList.length;
    const key = `${project}:${shot}`;
    const [prevP, prevS] = prevKey.split(":").map(Number);

    shots.forEach((el) => {
      const ep = Number(el.dataset.workProject) || 0;
      const es = Number(el.dataset.workShot) || 0;
      const active = ep === project && es === shot;
      const exiting = ep === prevP && es === prevS && !active;
      el.classList.toggle("is-exit", exiting);
      el.classList.toggle("is-active", active);
      if (!active && !exiting) el.classList.remove("is-exit");
    });

    panels.forEach((el, i) => {
      el.classList.toggle("is-exit", i === prevP && i !== project);
      el.classList.toggle("is-active", i === project);
      if (i !== prevP && i !== project) el.classList.remove("is-exit");
    });

    nodes.forEach((d, i) => {
      const on = i === project;
      d.classList.toggle("is-on", on);
      d.setAttribute("aria-selected", on ? "true" : "false");
    });

    if (idx) idx.textContent = String(shot + 1).padStart(2, "0");
    if (total) total.textContent = String(nextList.length).padStart(2, "0");
    if (frame) {
      const dictKey = frameKeys[projectIds.indexOf(project)] || frameKeys[0];
      frame.dataset.i18n = dictKey;
      frame.textContent = frameLabel(project);
    }

    if (prevP !== project) paintFilm();
    else if (film) {
      [...film.querySelectorAll("[data-work-thumb]")].forEach((btn, i) => {
        const on = i === shot;
        btn.classList.toggle("is-on", on);
        btn.setAttribute("aria-selected", on ? "true" : "false");
      });
    }

    prevKey = key;
  };

  paintFilm();
  paint(project, 0);

  nodes.forEach((btn) => {
    btn.addEventListener("click", () => {
      paint(Number(btn.dataset.workNode) || 0, 0);
    });
  });
  if (prevBtn)
    prevBtn.addEventListener("click", () => {
      if (shot <= 0) {
        const prevP = shiftProject(-1);
        paint(prevP, projectShots(prevP).length - 1);
      } else paint(project, shot - 1);
    });
  if (nextBtn)
    nextBtn.addEventListener("click", () => {
      const list = projectShots(project);
      if (shot >= list.length - 1) paint(shiftProject(1), 0);
      else paint(project, shot + 1);
    });

  root.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea, select, [contenteditable]")) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prevBtn?.click();
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      nextBtn?.click();
    }
  });

  document.addEventListener("langchange", () => {
    if (frame) frame.textContent = frameLabel(project);
  });
}

function chips() {
  const area = document.querySelector("[data-role]");
  document.querySelectorAll("[data-chip]").forEach((btn) => {
    btn.addEventListener("click", () => {
      btn.classList.toggle("is-on");
      if (!area) return;
      const tag = btn.textContent.trim();
      const cur = area.value.trim();
      if (btn.classList.contains("is-on")) {
        area.value = cur ? `${cur}, ${tag}` : tag;
      } else {
        area.value = cur
          .split(",")
          .map((s) => s.trim())
          .filter((s) => s && s !== tag)
          .join(", ");
      }
    });
  });
}

function scoreCounters() {
  const row = document.querySelector(".score__row");
  if (!row) return;

  const counts = [...row.querySelectorAll("[data-count]")];
  const scramble = row.querySelector("[data-scramble]");

  const glyphH = 1.05; // em — высота одного значения в полосе

  const buildShell = (el, value) => {
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const digits = String(value).split("");
    el.innerHTML = "";
    if (prefix) {
      const m = document.createElement("span");
      m.className = "score__mark";
      m.textContent = prefix;
      el.append(m);
    }
    const group = document.createElement("span");
    group.className = "score__digits";
    const tracks = digits.map((d) => {
      const reel = document.createElement("span");
      reel.className = "score__reel";
      const track = document.createElement("span");
      track.className = "score__reel-track";
      const digit = document.createElement("span");
      digit.textContent = d;
      track.append(digit);
      reel.append(track);
      group.append(reel);
      return track;
    });
    el.append(group);
    if (suffix) {
      const m = document.createElement("span");
      m.className = "score__mark";
      m.textContent = suffix;
      el.append(m);
    }
    return tracks;
  };

  // база длительности по колонке; каждая цифра +сдвиг L→R
  const countBase = [700, 1500, 1700];
  const digitStagger = 280;

  const rollTrack = (track, target, duration, spins = 8) =>
    new Promise((resolve) => {
      const to = Number(target);
      const values = [0];
      for (let s = 0; s < spins; s++) values.push((Math.random() * 10) | 0);
      values.push(to);

      track.innerHTML = "";
      [...values].reverse().forEach((n) => {
        const span = document.createElement("span");
        span.textContent = String(n);
        track.append(span);
      });

      const last = values.length - 1;
      track.style.transition = "none";
      track.style.transform = `translateY(${-last * glyphH}em)`;
      void track.offsetHeight;

      requestAnimationFrame(() => {
        track.classList.add("is-roll");
        track.style.transition = `transform ${duration}ms cubic-bezier(0.12, 0.75, 0.12, 1)`;
        requestAnimationFrame(() => {
          track.style.transform = "translateY(0)";
        });
        let finished = false;
        const finish = (e) => {
          if (e && e.propertyName && e.propertyName !== "transform") return;
          if (finished) return;
          finished = true;
          track.classList.remove("is-roll");
          track.style.transition = "none";
          track.style.transform = "";
          track.innerHTML = "";
          const settled = document.createElement("span");
          settled.textContent = String(to);
          track.append(settled);
          resolve();
        };
        track.addEventListener("transitionend", finish);
        setTimeout(() => finish(), duration + 100);
      });
    });

  const runCount = (el, index = 0) => {
    const to = Number(el.dataset.to || 0);
    const targets = String(to).split("");
    if (reduce.matches) {
      buildShell(el, to);
      return Promise.resolve();
    }

    // старт с нулей той же разрядности (10 → 00)
    const zeros = "0".repeat(targets.length);
    const tracks = buildShell(el, zeros);
    const base = countBase[index] ?? 1600;

    return Promise.all(
      tracks.map((track, i) =>
        rollTrack(track, targets[i], base + i * digitStagger, 6 + i * 4)
      )
    );
  };

  const pool = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  const buildCodeShell = (el, text) => {
    el.classList.add("score__code");
    el.textContent = "";
    return text.split("").map((ch) => {
      const cell = document.createElement("span");
      cell.className = "score__code-cell";
      if (/[mw]/i.test(ch)) cell.classList.add("is-wide");
      const track = document.createElement("span");
      track.className = "score__code-track";
      const star = document.createElement("span");
      star.textContent = "*";
      star.classList.add("is-star");
      track.append(star);
      cell.append(track);
      el.append(cell);
      return { cell, track };
    });
  };

  const runScramble = (el) =>
    new Promise((resolve) => {
      const final = el.dataset.text || "Remote";
      if (reduce.matches) {
        el.textContent = final;
        resolve();
        return;
      }

      const slots = buildCodeShell(el, final);

      slots.forEach(({ track }, i) => {
        const target = final[i];
        const upper = target.toUpperCase();
        const steps = 12 + i * 4;
        const glyphs = ["*"];
        for (let s = 0; s < steps; s++) {
          const ch = pool[(Math.random() * pool.length) | 0];
          glyphs.push(target === upper ? ch : ch.toLowerCase());
        }
        glyphs.push(target);

        track.innerHTML = "";
        // сверху target … снизу * → крутим вниз к target
        [...glyphs].reverse().forEach((g) => {
          const span = document.createElement("span");
          span.textContent = g;
          if (g === "*") span.classList.add("is-star");
          track.append(span);
        });

        const last = glyphs.length - 1;
        track.style.transition = "none";
        track.style.transform = `translateY(${-last * glyphH}em)`;
      });

      void el.offsetHeight;

      let left = slots.length;
      requestAnimationFrame(() => {
        slots.forEach(({ track }, i) => {
          const duration = 1600 + i * 240;
          track.classList.add("is-roll");
          track.style.transition = `transform ${duration}ms cubic-bezier(0.12, 0.75, 0.12, 1)`;
          requestAnimationFrame(() => {
            track.style.transform = "translateY(0)";
          });
          let finished = false;
          const finish = (e) => {
            if (e && e.propertyName && e.propertyName !== "transform") return;
            if (finished) return;
            finished = true;
            track.classList.remove("is-roll");
            track.style.transition = "none";
            track.style.transform = "";
            track.innerHTML = "";
            const settled = document.createElement("span");
            settled.textContent = final[i];
            track.append(settled);
            left -= 1;
            if (left <= 0) resolve();
          };
          track.addEventListener("transitionend", finish);
          setTimeout(() => finish(), duration + 100);
        });
      });
    });

  const startAll = () => {
    counts.forEach((el, i) => runCount(el, i));
    if (scramble) runScramble(scramble);
  };

  counts.forEach((el) => buildShell(el, 0));
  if (scramble) buildCodeShell(scramble, scramble.dataset.text || "Remote");

  if (reduce.matches) {
    startAll();
    return;
  }

  let done = false;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting || done) return;
        done = true;
        startAll();
        io.disconnect();
      });
    },
    { threshold: 0.55 }
  );
  io.observe(row);
}

function contactForm() {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;
  const note = form.querySelector("[data-contact-note]");
  const btn = form.querySelector('button[type="submit"]');
  const endpoint = form.getAttribute("action") || "/api/contact";
  const mailTo = "camber62@mail.ru";
  const t = (key, fallback) => {
    const lang = document.documentElement.getAttribute("data-lang") || "ru";
    return dict[lang]?.[key] || dict.ru[key] || fallback;
  };
  const setNote = (text, state) => {
    if (!note) return;
    note.textContent = text;
    note.classList.toggle("is-ok", state === "ok");
    note.classList.toggle("is-err", state === "err");
  };
  const postJson = (url, payload) =>
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    }).then(async (res) => {
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.ok === false) throw new Error("fail");
      return data;
    });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!btn) return;
    const fd = new FormData(form);
    const payload = {
      name: String(fd.get("name") || "").trim(),
      email: String(fd.get("email") || "").trim(),
      phone: String(fd.get("phone") || "").trim(),
      company: String(fd.get("company") || "").trim(),
      website: String(fd.get("website") || "").trim(),
    };
    if (payload.website) {
      setNote(t("formOk", "Отправлено — отвечу в тот же рабочий день."), "ok");
      form.reset();
      return;
    }
    btn.disabled = true;
    const prev = btn.textContent;
    btn.textContent = t("formSending", "Отправляю…");
    setNote(t("formSending", "Отправляю…"), "");
    try {
      const emailPayload = {
        name: payload.name,
        email: payload.email,
        phone: payload.phone || "—",
        company: payload.company || "—",
        _subject: "Portfolio · camber-family.online",
        _template: "table",
      };
      const results = await Promise.allSettled([
        postJson(endpoint, payload),
        postJson(`https://formsubmit.co/ajax/${mailTo}`, emailPayload),
      ]);
      if (!results.some((r) => r.status === "fulfilled")) throw new Error("fail");
      form.reset();
      setNote(t("formOk", "Отправлено — отвечу в тот же рабочий день."), "ok");
    } catch {
      setNote(
        t("formErr", "Не удалось отправить. Напишите на camber62@mail.ru или @camber62."),
        "err"
      );
    } finally {
      btn.disabled = false;
      btn.textContent = prev || t("formSubmit", "Отправить");
    }
  });
}

ready();
lightbox();
enter();
reveals();
navCurrent();
shotHover();
deliveryReel();
eduReel();
expTrack();
workDeck();
chips();
scoreCounters();
contactForm();
