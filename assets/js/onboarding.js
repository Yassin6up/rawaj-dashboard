/* رواج — onboarding wizard logic */
(function () {
  "use strict";

  const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  const toArabic = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[+d]);

  const steps = Array.from(document.querySelectorAll(".ob-step"));
  const TOTAL = steps.length; // includes training step
  const bar = document.getElementById("obBar");
  const stepLabel = document.getElementById("obStepLabel");
  const stepName = document.getElementById("obStepName");
  const btnPrev = document.getElementById("btnPrev");
  const btnNext = document.getElementById("btnNext");
  const obNav = document.getElementById("obNav");

  const state = {
    business: null,
    goals: [],
    platforms: [],
    tone: null,
    dialect: "الفصحى",
    formats: [],
    frequency: 7,
    autopilot: null,
    brandName: "",
    brandSite: "",
    brandAbout: "",
    brandTopics: "",
  };

  let current = 1;

  /* ---- option cards ---- */
  document.querySelectorAll("[data-single]").forEach((group) => {
    const key = group.dataset.single;
    group.querySelectorAll(".opt-card").forEach((card) => {
      card.addEventListener("click", () => {
        group.querySelectorAll(".opt-card").forEach((c) => c.classList.remove("selected"));
        card.classList.add("selected");
        state[key] = card.dataset.value;
        validate();
      });
    });
  });

  document.querySelectorAll("[data-multi]").forEach((group) => {
    const key = group.dataset.multi;
    group.querySelectorAll(".opt-card").forEach((card) => {
      card.addEventListener("click", () => {
        card.classList.toggle("selected");
        state[key] = Array.from(group.querySelectorAll(".opt-card.selected")).map(
          (c) => c.dataset.value
        );
        validate();
      });
    });
  });

  /* ---- frequency slider ---- */
  const freqRange = document.getElementById("freqRange");
  const freqNum = document.getElementById("freqNum");
  if (freqRange) {
    freqRange.addEventListener("input", () => {
      state.frequency = +freqRange.value;
      freqNum.textContent = toArabic(freqRange.value);
    });
  }

  /* ---- dialect + text fields ---- */
  const dialect = document.getElementById("dialect");
  if (dialect) dialect.addEventListener("change", () => (state.dialect = dialect.value));

  const brandName = document.getElementById("brandName");
  ["brandName", "brandSite", "brandAbout", "brandTopics"].forEach((id) => {
    const el = document.getElementById(id);
    if (el)
      el.addEventListener("input", () => {
        state[id] = el.value.trim();
        validate();
      });
  });

  /* ---- validation per step ---- */
  function stepValid(n) {
    switch (n) {
      case 1: return !!state.business;
      case 2: return state.goals.length > 0;
      case 3: return state.platforms.length > 0;
      case 4: return !!state.tone;
      case 5: return state.formats.length > 0;
      case 6: return !!state.autopilot;
      case 7: return state.brandName.length > 1;
      default: return true;
    }
  }
  function validate() {
    btnNext.disabled = !stepValid(current);
  }

  /* ---- navigation ---- */
  function show(n) {
    current = n;
    steps.forEach((s) => s.classList.toggle("active", +s.dataset.step === n));
    const active = steps.find((s) => +s.dataset.step === n);

    // progress: count wizard steps only (training screen = 100%)
    const pct = Math.min(((n - 1) / (TOTAL - 1)) * 100, 100);
    bar.style.width = pct + "%";
    bar.setAttribute("aria-valuenow", Math.round(pct));
    stepLabel.textContent = n < TOTAL
      ? "الخطوة " + toArabic(n) + " من " + toArabic(TOTAL - 1)
      : "اللمسات الأخيرة";
    stepName.textContent = active ? active.dataset.name : "";

    btnPrev.style.visibility = n === 1 ? "hidden" : "visible";
    obNav.style.display = n === TOTAL ? "none" : "flex";
    btnNext.innerHTML = n === TOTAL - 1
      ? 'ابدأ تدريب الوكيل <svg viewBox="0 0 24 24" fill="currentColor" style="width:20px;height:20px;"><path d="M12 2l2.4 6.9L21 11.2l-6.6 2.3L12 20.5l-2.4-7L3 11.2l6.6-2.3z"/></svg>'
      : 'التالي <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="width:20px;height:20px;"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
    validate();
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (n === TOTAL) runTraining();
  }

  btnNext.addEventListener("click", () => {
    if (!stepValid(current)) return;
    if (current === TOTAL - 1) saveProfile();
    show(current + 1);
  });
  btnPrev.addEventListener("click", () => {
    if (current > 1) show(current - 1);
  });

  /* ---- persistence ---- */
  function saveProfile() {
    try {
      localStorage.setItem(
        "rawaj_profile",
        JSON.stringify({ ...state, createdAt: new Date().toISOString(), onboarded: true })
      );
    } catch (e) { /* storage unavailable — continue without saving */ }
  }

  /* ---- fake training sequence ---- */
  let trained = false;
  function runTraining() {
    if (trained) return;
    trained = true;
    const items = Array.from(document.querySelectorAll(".train-item"));
    const title = document.getElementById("trainTitle");
    const hint = document.getElementById("trainHint");
    const done = document.getElementById("trainDone");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stepMs = reduce ? 200 : 1400;

    items.forEach((it, i) => {
      setTimeout(() => {
        items.forEach((x) => x.classList.remove("doing"));
        it.classList.add("doing");
        if (i > 0) items[i - 1].classList.add("done");
      }, i * stepMs);
    });
    setTimeout(() => {
      items.forEach((x) => { x.classList.remove("doing"); x.classList.add("done"); });
      title.textContent = "وكيل «" + (state.brandName || "علامتك") + "» جاهز للعمل!";
      hint.textContent = "أول خطة محتوى بانتظارك في لوحة التحكم — راجعها وفعّل الطيار الآلي.";
      done.style.display = "block";
    }, items.length * stepMs + 400);
  }

  /* init */
  show(1);
})();
