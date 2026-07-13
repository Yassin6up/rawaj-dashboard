/* رواج — dashboard logic (mock data driven, personalized via localStorage) */
(function () {
  "use strict";

  const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  const toArabic = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[+d]);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- profile ---- */
  let profile = null;
  try { profile = JSON.parse(localStorage.getItem("rawaj_profile") || "null"); } catch (e) {}

  const greeting = document.getElementById("greeting");
  const greetingSub = document.getElementById("greetingSub");
  const ppBrand = document.getElementById("ppBrand");
  const ppAvatar = document.getElementById("ppAvatar");
  if (profile && profile.brandName) {
    greeting.textContent = "مرحباً، فريق " + profile.brandName + " 👋";
    ppBrand.textContent = profile.brandName;
    ppAvatar.textContent = profile.brandName.trim().charAt(0);
    if (profile.autopilot === "approve") {
      greetingSub.textContent = "وضع «الموافقة أولاً» مفعّل — لديك منشورات بانتظار مراجعتك.";
    }
  }

  /* ---- toast ---- */
  const toast = document.getElementById("toast");
  const toastMsg = document.getElementById("toastMsg");
  let toastTimer;
  function showToast(msg) {
    toastMsg.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  /* ---- sidebar (mobile + active state) ---- */
  const sideToggle = document.getElementById("sideToggle");
  const sideNav = document.getElementById("sideNav");
  if (sideToggle) {
    sideToggle.addEventListener("click", () => {
      const open = sideNav.classList.toggle("open");
      sideToggle.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", (e) => {
      if (sideNav.classList.contains("open") && !sideNav.contains(e.target) && e.target !== sideToggle && !sideToggle.contains(e.target)) {
        sideNav.classList.remove("open");
        sideToggle.setAttribute("aria-expanded", "false");
      }
    });
  }
  document.querySelectorAll(".side-link").forEach((link) => {
    link.addEventListener("click", () => {
      document.querySelectorAll(".side-link").forEach((l) => l.classList.remove("active"));
      link.classList.add("active");
    });
  });

  /* ---- autopilot switches (synced) ---- */
  const swSide = document.getElementById("pilotSwitchSide");
  const swMain = document.getElementById("pilotSwitchMain");
  const sideState = document.getElementById("pilotSideState");
  const mainState = document.getElementById("pilotMainState");
  const bannerTitle = document.getElementById("pilotBannerTitle");
  const bannerDesc = document.getElementById("pilotBannerDesc");
  const sideDesc = document.getElementById("pilotSideDesc");

  let pilotOn = true;
  try {
    const saved = localStorage.getItem("rawaj_pilot");
    if (saved !== null) pilotOn = saved === "1";
  } catch (e) {}

  function renderPilot() {
    swSide.checked = pilotOn;
    swMain.checked = pilotOn;
    sideState.textContent = pilotOn ? "مفعّل" : "متوقف";
    mainState.textContent = pilotOn ? "مفعّل" : "متوقف";
    bannerTitle.textContent = pilotOn ? "الطيار الآلي يعمل الآن" : "الطيار الآلي متوقف مؤقتاً";
    bannerDesc.textContent = pilotOn
      ? "١٢ منشوراً مجدولاً لهذا الأسبوع · المنشور القادم اليوم ٧:٣٠ م على إنستغرام"
      : "لن يُنشر أي محتوى تلقائياً حتى تعيد التفعيل — المسودات محفوظة.";
    sideDesc.textContent = pilotOn
      ? "الوكيل يدير التسويق تلقائياً."
      : "الوكيل في وضع الانتظار.";
  }
  function setPilot(on) {
    pilotOn = on;
    try { localStorage.setItem("rawaj_pilot", on ? "1" : "0"); } catch (e) {}
    renderPilot();
    showToast(on ? "تم تفعيل الطيار الآلي — عاد الوكيل للعمل ✨" : "تم إيقاف الطيار الآلي مؤقتاً");
  }
  swSide.addEventListener("change", () => setPilot(swSide.checked));
  swMain.addEventListener("change", () => setPilot(swMain.checked));
  renderPilot();

  /* ---- weekly calendar ---- */
  const DAY_NAMES = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  const CHANNEL_META = {
    ig: { cls: "c-ig", label: "إنستغرام" },
    x: { cls: "c-x", label: "إكس" },
    tt: { cls: "c-tt", label: "تيك توك" },
    li: { cls: "c-li", label: "لينكد إن" },
    yt: { cls: "c-yt", label: "يوتيوب" },
    fb: { cls: "c-fb", label: "فيسبوك" },
  };
  const ICON_IMG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="4"/></svg>';
  const ICON_VID = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  const ICON_TXT = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h16v12H8l-4 4z"/></svg>';

  // schedule per weekday index (0=Sunday) — mock plan
  const WEEK_PLAN = {
    0: [{ ch: "ig", icon: ICON_IMG, title: "منشور منتج", time: "٦:٠٠ م" }],
    1: [
      { ch: "tt", icon: ICON_VID, title: "فيديو قصير", time: "٧:٣٠ م" },
      { ch: "x", icon: ICON_TXT, title: "سلسلة نصائح", time: "٩:٠٠ م" },
    ],
    2: [{ ch: "li", icon: ICON_TXT, title: "مقال خبرة", time: "١٠:٠٠ ص" }],
    3: [
      { ch: "ig", icon: ICON_VID, title: "ريلز ترويجي", time: "٧:٠٠ م" },
    ],
    4: [
      { ch: "ig", icon: ICON_IMG, title: "عرض الخميس", time: "٥:٣٠ م" },
      { ch: "fb", icon: ICON_IMG, title: "عرض الخميس", time: "٦:٠٠ م" },
    ],
    5: [{ ch: "yt", icon: ICON_VID, title: "فيديو أسبوعي", time: "٢:٠٠ م" }],
    6: [{ ch: "x", icon: ICON_TXT, title: "سؤال تفاعلي", time: "٨:٣٠ م" }],
  };

  const calGrid = document.getElementById("calGrid");
  if (calGrid) {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay()); // Sunday
    let html = DAY_NAMES.map((d) => '<div class="cal-day-name">' + d + "</div>").join("");
    for (let i = 0; i < 7; i++) {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + i);
      const isToday = d.toDateString() === today.toDateString();
      const posts = (WEEK_PLAN[i] || [])
        .map(
          (p) =>
            '<button class="cal-post ' + CHANNEL_META[p.ch].cls + '" title="' + p.title + " — " + CHANNEL_META[p.ch].label + '">' +
            p.icon + "<span>" + p.title + "</span><time>" + p.time + "</time></button>"
        )
        .join("");
      html +=
        '<div class="cal-cell' + (isToday ? " today" : "") + '">' +
        '<div class="cal-date" data-day="' + DAY_NAMES[i] + '">' + toArabic(d.getDate()) + "</div>" +
        posts +
        "</div>";
    }
    calGrid.innerHTML = html;
    calGrid.querySelectorAll(".cal-post").forEach((p) =>
      p.addEventListener("click", () => showToast("فتح تفاصيل: " + p.title.split(" — ")[0]))
    );
  }

  /* ---- activity feed ---- */
  const FEED = [
    { icon: "gen", title: "ولّد الوكيل ٣ تصاميم لعرض نهاية الأسبوع", time: "قبل ٨ دقائق" },
    { icon: "pub", title: "نُشر «٥ فوائد للقهوة المختصة» على إكس", time: "قبل ٤٢ دقيقة" },
    { icon: "reply", title: "ردّ تلقائي على ٦ استفسارات في التعليقات", time: "قبل ساعة" },
    { icon: "sched", title: "جُدولت خطة الأسبوع القادم (١٤ منشوراً)", time: "قبل ٣ ساعات" },
    { icon: "insight", title: "توصية: الريلز المسائية تحقق تفاعلاً أعلى بـ٤٠٪", time: "أمس" },
  ];
  const FEED_ICONS = {
    gen: { bg: "var(--primary-soft)", color: "var(--primary)", svg: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 6.9L21 11.2l-6.6 2.3L12 20.5l-2.4-7L3 11.2l6.6-2.3z"/></svg>' },
    pub: { bg: "var(--teal-soft)", color: "#0F766E", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></svg>' },
    reply: { bg: "var(--accent-soft)", color: "var(--accent)", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-8.5 8.5 8.5 8.5 0 0 1-4-1L3 20l1-5.5a8.5 8.5 0 1 1 17-3z"/></svg>' },
    sched: { bg: "var(--amber-soft)", color: "#B45309", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>' },
    insight: { bg: "#EDE9FE", color: "#7C3AED", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15l4-6 4 4 5-8"/></svg>' },
  };
  const feedEl = document.getElementById("activityFeed");
  if (feedEl) {
    feedEl.innerHTML = FEED.map((f) => {
      const ic = FEED_ICONS[f.icon];
      return (
        '<div class="feed-item">' +
        '<span class="fi-icon" style="background:' + ic.bg + ";color:" + ic.color + ';">' + ic.svg + "</span>" +
        "<div><b>" + f.title + "</b><span>" + f.time + "</span></div></div>"
      );
    }).join("");
  }

  /* ---- AI composer (mock generation) ---- */
  const genBtn = document.getElementById("genBtn");
  const scheduleBtn = document.getElementById("scheduleBtn");
  const ideaInput = document.getElementById("ideaInput");
  const ppBody = document.getElementById("ppBody");
  const ppImg = document.getElementById("ppImg");

  const TEMPLATES = [
    (idea) => "✨ " + idea + "!\n\nجهّزنا لكم شيئاً مميزاً هذا الأسبوع… التفاصيل كاملة في المتجر. لا تفوتوا الفرصة 👀\n\n#عروض #جديدنا",
    (idea) => "خبر يسعدكم 🎉\n" + idea + " — ولأنكم تستاهلون، الكمية محدودة والأولوية للأسرع!\n\nاحجز الآن من الرابط في البايو.",
    (idea) => "هل سمعتم بالجديد؟ 👋\n\n" + idea + ".\nشاركونا رأيكم في التعليقات — وأفضل تعليق له مفاجأة 🎁",
  ];
  const GRADS = [
    "linear-gradient(140deg, #C4B5FD, #5B4DF5)",
    "linear-gradient(140deg, #FDA4AF, #F43F5E)",
    "linear-gradient(140deg, #FDE68A, #F59E0B)",
    "linear-gradient(140deg, #99F6E4, #14B8A6)",
  ];
  let genCount = 0;

  function typeInto(el, text, done) {
    if (reduceMotion) { el.textContent = text; if (done) done(); return; }
    el.textContent = "";
    let i = 0;
    const t = setInterval(() => {
      i += 2;
      el.textContent = text.slice(0, i);
      if (i >= text.length) { clearInterval(t); if (done) done(); }
    }, 18);
  }

  if (genBtn) {
    genBtn.addEventListener("click", () => {
      const idea = ideaInput.value.trim() || "إعلان مميز لجمهورنا الرائع";
      genBtn.disabled = true;
      ppImg.classList.add("loading");
      ppBody.textContent = "…يفكّر الوكيل";
      setTimeout(() => {
        const tone = profile && profile.tone ? " (بنبرة " + profile.tone + ")" : "";
        const text = TEMPLATES[genCount % TEMPLATES.length](idea);
        typeInto(ppBody, text, () => {
          genBtn.disabled = false;
          showToast("تم توليد المنشور" + tone + " — يمكنك جدولته الآن");
        });
        ppImg.style.background = GRADS[genCount % GRADS.length];
        ppImg.classList.remove("loading");
        genCount++;
      }, reduceMotion ? 150 : 1300);
    });
  }
  if (scheduleBtn) {
    scheduleBtn.addEventListener("click", () => {
      showToast("جُدول المنشور تلقائياً: الخميس ٧:٣٠ م — أفضل وقت لجمهورك ⏰");
    });
  }

  /* ---- composer tool chips ---- */
  const TOOL_MSGS = {
    image: "سيولّد الوكيل صورة بهوية علامتك مع المنشور 🎨",
    video: "أُضيف توليد فيديو قصير (١٥ ثانية) إلى هذا المنشور 🎬",
    hashtags: "أُضيفت ٨ وسوم رائجة في مجالك تلقائياً #",
    besttime: "أفضل وقت لجمهورك: الخميس ٧:٣٠ م — سيُجدول تلقائياً",
  };
  document.querySelectorAll(".tool-chip").forEach((chip) => {
    chip.addEventListener("click", () => showToast(TOOL_MSGS[chip.dataset.tool] || "تم"));
  });

  /* ---- new post button scrolls to composer ---- */
  const newPostBtn = document.getElementById("newPostBtn");
  if (newPostBtn) {
    newPostBtn.addEventListener("click", () => {
      document.getElementById("composerPanel").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      ideaInput.focus({ preventScroll: true });
    });
  }
})();
