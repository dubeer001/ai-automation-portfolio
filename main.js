// Soft network of drifting nodes behind the page (AI / automation feel).
(function () {
  const canvas = document.getElementById("bg");
  const ctx = canvas.getContext("2d");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w, h, nodes;
  let rgb = "122,90,248";
  const readColor = () => { rgb = getComputedStyle(document.documentElement).getPropertyValue("--net").trim() || rgb; };
  readColor();
  new MutationObserver(() => { readColor(); if (reduce) draw(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    w = canvas.width = innerWidth * dpr;
    h = canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(70, (innerWidth * innerHeight) / 18000));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const n of nodes) {
      if (!reduce) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > innerWidth) n.vx *= -1;
        if (n.y < 0 || n.y > innerHeight) n.vy *= -1;
      }
    }
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        if (d < 150) {
          ctx.strokeStyle = `rgba(${rgb},${0.18 * (1 - d / 150)})`;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
    }
    ctx.fillStyle = `rgba(${rgb},.45)`;
    for (const n of nodes) { ctx.beginPath(); ctx.arc(n.x, n.y, 2, 0, 7); ctx.fill(); }
    if (!reduce) requestAnimationFrame(draw);
  }

  resize(); draw();
  addEventListener("resize", () => { resize(); if (reduce) draw(); });
})();

// GSAP + ScrollTrigger: progress bar, fade-and-slide sections, card lift, pinned workflow.
(function () {
  const bar = document.getElementById("progress");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGsap = window.gsap && window.ScrollTrigger;

  if (!hasGsap || calm) { // plain fallback so the bar still works
    const upd = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? scrollY / max : 0) + ")";
    };
    addEventListener("scroll", upd, { passive: true }); upd();
    return; // page stays fully visible without animation
  }
  gsap.registerPlugin(ScrollTrigger);

  // Thin progress bar fills as you scroll.
  gsap.to(bar, { scaleX: 1, ease: "none",
    scrollTrigger: { start: 0, end: "max", scrub: 0.2 } });

  // Hero: parts fade up one after another on load.
  gsap.from(".hero-text > *, .portrait", {
    opacity: 0, y: 28, duration: 0.8, ease: "power3.out", stagger: 0.12, delay: 0.1,
  });

  // Each section fades and slides in. (The pinned workflow section is left alone.)
  gsap.utils.toArray("main > section.block:not(.workflow)").forEach((sec) => {
    gsap.from(sec, {
      opacity: 0, y: 60, duration: 1, ease: "power3.out", clearProps: "transform",
      scrollTrigger: { trigger: sec, start: "top 90%", once: true },
    });
    const cards = sec.querySelectorAll(".grid > .card, .tl-item, .faq details");
    if (cards.length) gsap.from(cards, {
      opacity: 0, y: 36, duration: 0.7, ease: "power3.out", stagger: 0.1, clearProps: "opacity,transform",
      scrollTrigger: { trigger: sec, start: "top 75%", once: true },
    });
  });

  // Cards lift slightly on hover.
  gsap.utils.toArray(".lift, .card:not(.wf-panel):not(.form)").forEach((el) => {
    el.addEventListener("mouseenter", () => gsap.to(el, { y: -6, duration: 0.25, ease: "power2.out", overwrite: "auto" }));
    el.addEventListener("mouseleave", () => gsap.to(el, { y: 0, duration: 0.35, ease: "power2.out", overwrite: "auto" }));
  });

  // Scroll to run the workflow: pinned, four steps one by one.
  const wf = document.querySelector(".workflow");
  if (wf && innerHeight >= 520) {
    const steps = gsap.utils.toArray(".wf-step", wf);
    const panels = gsap.utils.toArray(".wf-panel", wf);
    const fill = wf.querySelector(".wf-fill");
    wf.classList.add("wf-live");
    gsap.set(panels, { autoAlpha: 0, y: 24 });
    gsap.set(panels[0], { autoAlpha: 1, y: 0 });
    gsap.set(fill, { scaleX: 0.04 });
    steps[0].classList.add("on");

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: wf, start: "top top", end: () => "+=" + Math.round(innerHeight * 2.6),
        pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true,
      },
    });
    tl.to(fill, { scaleX: 1, duration: 3 }, 0);
    for (let i = 1; i < steps.length; i++) {
      tl.to(panels[i - 1], { autoAlpha: 0, y: -24, duration: 0.3 }, i - 0.35)
        .fromTo(panels[i], { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.3 }, i - 0.05)
        .call(() => steps.forEach((s, k) => s.classList.toggle("on", k === i)), null, i - 0.05)
        .call(() => steps.forEach((s, k) => s.classList.toggle("on", k === i - 1)), null, i - 0.05 - 0.0001);
    }
    tl.to({}, { duration: 0.4 }); // short hold on the last step
  }
  addEventListener("load", () => ScrollTrigger.refresh());
})();

// Sticky nav: shadow after scrolling, highlight the section in view.
(function () {
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  const links = [...document.querySelectorAll(".links a")];
  const map = new Map(links.map((a) => [a.getAttribute("href").slice(1), a]));
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        links.forEach((a) => a.classList.remove("active"));
        map.get(e.target.id)?.classList.add("active");
      }
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
})();

// Contact form (Web3Forms). The access key lives in index.html (hidden field named access_key).
(function () {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  const success = document.getElementById("form-success");
  const button = form.querySelector('button[type="submit"]');
  const say = (msg, cls) => { status.textContent = msg; status.className = "form-status " + (cls || ""); };
  const fallback = "Please email me at dubeer009@gmail.com instead.";

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    if (data.get("botcheck")) return; // spam trap
    const name = String(data.get("name") || "").trim();
    const fields = [
      [document.getElementById("f-name"), !name],
      [document.getElementById("f-email"), !/^\S+@\S+\.\S+$/.test(String(data.get("email") || "").trim())],
      [document.getElementById("f-message"), !String(data.get("message") || "").trim()],
    ];
    fields.forEach(([el, bad]) => el.setAttribute("aria-invalid", String(bad)));
    const firstBad = fields.find(([, bad]) => bad);
    if (firstBad) {
      say("Please fill in your name, a valid email and a message.", "err");
      firstBad[0].focus(); return;
    }
    if (String(data.get("access_key")).startsWith("YOUR_")) {
      say("The form is not connected yet. " + fallback, "err"); return;
    }
    data.set("email", String(data.get("email")).trim());
    data.set("subject", "New portfolio message from " + name);
    button.disabled = true; button.textContent = "Sending..."; say("");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST", headers: { Accept: "application/json" }, body: data,
      });
      const out = await res.json();
      if (!out.success) throw new Error(out.message || "failed");
      document.getElementById("success-name").textContent = name.split(" ")[0];
      form.hidden = true; success.hidden = false; success.focus();
      form.reset();
    } catch (err) {
      say("Sorry, your message did not send. " + fallback, "err");
    } finally {
      button.disabled = false; button.textContent = "Send message";
    }
  });

  form.addEventListener("input", (e) => { if (e.target.getAttribute && e.target.getAttribute("aria-invalid") === "true") e.target.setAttribute("aria-invalid", "false"); });

  document.getElementById("send-another").addEventListener("click", () => {
    success.hidden = true; form.hidden = false; say("");
    document.getElementById("f-name").focus();
  });
})();

// Light / dark toggle (remembers the choice on this device).
(function () {
  const btn = document.getElementById("theme-toggle");
  const root = document.documentElement;
  const sync = () => btn.setAttribute("aria-label",
    root.getAttribute("data-theme") === "dark" ? "Switch to light mode" : "Switch to dark mode");
  sync();
  btn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    sync();
  });
})();

// Mobile menu.
(function () {
  const btn = document.getElementById("menu-toggle");
  const menu = document.getElementById("menu");
  const set = (open) => {
    menu.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  btn.addEventListener("click", () => set(!menu.classList.contains("open")));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") set(false); });
  addEventListener("resize", () => { if (innerWidth > 1000) set(false); });
})();
