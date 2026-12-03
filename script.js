/* Xavi's Taco Shop — site interactions */
(() => {
  // Booking requests are emailed here via FormSubmit (first submission sends a one-time activation email).
  const BOOKING_EMAIL = "xavistacoshop@gmail.com";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Nav ---------- */
  const nav = $(".nav");
  const toggle = $("#navToggle");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 40);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
  });
  $$("#navLinks a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }));

  // Logo / any "#top" link scrolls smoothly back to the top
  $$('a[href="#top"]').forEach(a => a.addEventListener("click", e => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
    history.replaceState(null, "", location.pathname + location.search);
  }));

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  $$(".reveal").forEach(el => io.observe(el));

  /* ---------- Taco bar builder ---------- */
  const state = { event: "", meats: [], salsas: [], veggies: [], guests: 50 };
  const ticket = $(".ticket");
  $("#ticketNo").textContent = String(Math.floor(Math.random() * 9000) + 1000);

  const setLine = (id, val, fallback) => {
    const el = $(id);
    el.textContent = val || fallback;
    el.classList.toggle("empty", !val);
  };
  const renderTicket = () => {
    setLine("#tEvent", state.event, "Choose one");
    setLine("#tMeats", state.meats.join(", "), "Choose one or more");
    setLine("#tSalsas", state.salsas.join(", "), "Choose one or more");
    setLine("#tVeggies", state.veggies.join(", "), "Choose one or more");
    $("#tGuests").textContent = "~" + state.guests + (state.guests >= 300 ? "+" : "");
    ticket.classList.remove("bump"); void ticket.offsetWidth; ticket.classList.add("bump");
  };

  $$(".chips").forEach(group => {
    const key = group.dataset.group;
    const single = group.classList.contains("chips--single");
    group.addEventListener("click", e => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      const v = chip.dataset.value;
      if (single) {
        const wasOn = chip.classList.contains("is-on");
        $$(".chip", group).forEach(c => c.classList.remove("is-on"));
        if (!wasOn) chip.classList.add("is-on");
        state[key] = wasOn ? "" : v;
      } else {
        chip.classList.toggle("is-on");
        state[key] = $$(".chip.is-on", group).map(c => c.dataset.value);
      }
      renderTicket();
    });
  });

  const range = $("#guestRange");
  range.addEventListener("input", () => {
    state.guests = +range.value;
    $("#guestOut").textContent = range.value + (range.value >= 300 ? "+" : "");
    renderTicket();
  });
  $$(".ticket__lines dd").forEach(dd => { if (dd.id !== "tGuests") dd.classList.add("empty"); });

  // Push builder picks into the booking form
  const prefill = (el, val) => {
    if (!val) return;
    el.value = val;
    el.classList.remove("prefilled"); void el.offsetWidth; el.classList.add("prefilled");
  };
  $("#sendTicket").addEventListener("click", () => {
    if (state.event) {
      const sel = $("#fEvent");
      if ([...sel.options].some(o => o.value === state.event || o.text === state.event)) sel.value = state.event;
      sel.classList.add("prefilled");
    }
    prefill($("#fGuests"), String(state.guests));
    prefill($("#fMeats"), state.meats.join(", "));
    prefill($("#fToppings"), [...state.salsas, ...state.veggies].join(", "));
  });

  // Package buttons pre-select the package
  $$("[data-plan]").forEach(b => b.addEventListener("click", () => { $("#fPackage").value = b.dataset.plan; }));

  /* ---------- Gallery filters ---------- */
  $$(".filter").forEach(btn => btn.addEventListener("click", () => {
    $$(".filter").forEach(b => { b.classList.remove("is-active"); b.setAttribute("aria-selected", "false"); });
    btn.classList.add("is-active"); btn.setAttribute("aria-selected", "true");
    const f = btn.dataset.filter;
    $$(".tile").forEach(t => t.classList.toggle("is-hidden", f !== "all" && t.dataset.cat !== f));
  }));

  // Preview video tiles on hover (desktop)
  $$(".tile--video").forEach(t => {
    const v = $("video", t);
    t.addEventListener("mouseenter", () => { v.preload = "auto"; v.play().catch(() => {}); });
    t.addEventListener("mouseleave", () => v.pause());
  });

  /* ---------- Lightbox ---------- */
  const lb = $("#lightbox"), lbMedia = $("#lbMedia"), lbCap = $("#lbCap");
  const openLB = (html, cap) => {
    lbMedia.innerHTML = html;
    lbCap.textContent = cap || "";
    lb.classList.add("is-open"); lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    $("#lbClose").focus();
  };
  const closeLB = () => {
    lb.classList.remove("is-open"); lb.setAttribute("aria-hidden", "true");
    lbMedia.innerHTML = ""; document.body.style.overflow = "";
  };
  document.addEventListener("click", e => {
    const img = e.target.closest("[data-lightbox]");
    if (img) {
      const alt = img.getAttribute("alt") || "";
      openLB(`<img src="${img.dataset.lightbox}" alt="${alt.replace(/"/g, "&quot;")}">`, img.dataset.caption);
      return;
    }
    const vid = e.target.closest(".tile__play");
    if (vid) openLB(`<video src="${vid.dataset.video}" controls autoplay playsinline></video>`, vid.dataset.caption);
  });
  $("#lbClose").addEventListener("click", closeLB);
  lb.addEventListener("click", e => { if (e.target === lb) closeLB(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && lb.classList.contains("is-open")) closeLB(); });

  /* ---------- Referral share ---------- */
  $("#shareBtn").addEventListener("click", async () => {
    const data = {
      title: "Xavi's Taco Shop",
      text: "Planning a party? Xavi's Taco Shop caters authentic Mexican street tacos in Reno. Mention my name when you book!",
      url: location.href.split("#")[0]
    };
    if (navigator.share) { try { await navigator.share(data); } catch (_) {} return; }
    try {
      await navigator.clipboard.writeText(`${data.text} ${data.url}`);
      $("#shareBtn").textContent = "Link copied! Send it to a friend ✔";
    } catch (_) { window.open("https://www.instagram.com/xavistacoshop/", "_blank"); }
  });

  /* ---------- Booking form ---------- */
  const form = $("#bookForm");
  const status = $("#formStatus");
  const btn = $("#submitBtn");
  const dateEl = $("#fDate");
  dateEl.min = new Date().toISOString().split("T")[0];

  form.addEventListener("submit", async e => {
    e.preventDefault();
    status.className = "form__status"; status.textContent = "";
    let ok = true;
    $$("[required]", form).forEach(f => {
      const bad = !f.value.trim() || (f.type === "email" && !/^\S+@\S+\.\S+$/.test(f.value));
      f.classList.toggle("invalid", bad);
      if (bad) ok = false;
    });
    if (!ok) {
      status.classList.add("err");
      status.textContent = "Please fill in the highlighted fields.";
      $(".invalid", form)?.focus();
      return;
    }
    if (form._honey.value) return; // bot

    btn.disabled = true; btn.textContent = "Sending…";
    const data = Object.fromEntries(new FormData(form).entries());
    delete data._honey;

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${BOOKING_EMAIL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error("bad response");
      form.reset();
      status.classList.add("ok");
      status.textContent = "¡Gracias! Your request was sent. We'll be in touch soon to confirm your date. 🌮";
    } catch (err) {
      // Fallback: open the visitor's email app with everything filled in
      const body = Object.entries(data).filter(([k]) => !k.startsWith("_")).map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`).join("\n");
      location.href = `mailto:${BOOKING_EMAIL}?subject=${encodeURIComponent("Event booking request")}&body=${encodeURIComponent(body)}`;
      status.classList.add("err");
      status.textContent = "We opened your email app to finish sending. You can also DM us on Instagram @xavistacoshop.";
    } finally {
      btn.disabled = false; btn.textContent = "Send booking request 🌮";
    }
  });
  $$("input, select, textarea", form).forEach(f => f.addEventListener("input", () => f.classList.remove("invalid")));

  /* ---------- Mobile CTA hides near the form ---------- */
  const cta = $(".mobile-cta");
  const visible = new Set();
  const bookIO = new IntersectionObserver(entries => {
    entries.forEach(e => e.isIntersecting ? visible.add(e.target) : visible.delete(e.target));
    cta.classList.toggle("is-hidden", visible.size > 0);
  }, { threshold: 0.05 });
  bookIO.observe($("#book"));
  bookIO.observe($(".hero")); // also hide over hero, where the main CTA is visible

  $("#year").textContent = new Date().getFullYear();
})();
