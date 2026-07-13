/* رواج — landing page interactions */
(function () {
  "use strict";

  /* Mobile nav */
  const burger = document.getElementById("navBurger");
  const mobileNav = document.getElementById("navMobile");
  if (burger && mobileNav) {
    burger.addEventListener("click", () => {
      const open = mobileNav.classList.toggle("open");
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
    });
    mobileNav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        mobileNav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      })
    );
  }

  /* Reveal on scroll */
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealEls = document.querySelectorAll(".reveal");
  if (reduceMotion) {
    revealEls.forEach((el) => el.classList.add("in"));
  } else if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* Hero typing effect */
  const typingEl = document.getElementById("heroTyping");
  if (typingEl) {
    const lines = [
      "عرض نهاية الأسبوع وصل! خصم ٢٥٪ على كل المنتجات — لا تفوّت الفرصة 🔥 اطلب الآن والتوصيل مجاني…",
      "٥ أسرار لبشرة مشرقة في الشتاء ❄️ السر الثالث سيفاجئك! التفاصيل كاملة في المنشور…",
      "وراء كل قهوة مثالية قصة ☕ تعرّفوا على رحلة حبوبنا من المزرعة إلى فنجانك…",
    ];
    let li = 0, ci = 0, deleting = false;

    const tick = () => {
      const line = lines[li];
      if (reduceMotion) {
        typingEl.textContent = line;
        return;
      }
      if (!deleting) {
        ci++;
        typingEl.textContent = line.slice(0, ci);
        if (ci === line.length) {
          deleting = true;
          setTimeout(tick, 2600);
          return;
        }
        setTimeout(tick, 38);
      } else {
        ci -= 4;
        if (ci <= 0) {
          ci = 0;
          deleting = false;
          li = (li + 1) % lines.length;
        }
        typingEl.textContent = line.slice(0, Math.max(ci, 0));
        setTimeout(tick, 14);
      }
    };
    tick();
  }

  /* Autopilot live log */
  const apLog = document.getElementById("apLog");
  if (apLog) {
    const ICONS = {
      ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
      gen: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.4 6.9L21 11.2l-6.6 2.3L12 20.5l-2.4-7L3 11.2l6.6-2.3z"/></svg>',
      sched: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/></svg>',
    };
    const events = [
      { t: "gen", text: "توليد فيديو ريلز: «وصفة اليوم» لإنستغرام", time: "الآن" },
      { t: "ok", text: "نُشر منشور على إكس — تفاعل مبكر مرتفع", time: "قبل دقيقتين" },
      { t: "sched", text: "جُدول منشور تيك توك ليوم الخميس ٧:٣٠ م", time: "قبل ٥ دقائق" },
      { t: "gen", text: "كتابة سلسلة لينكد إن: «دروس من عملائنا»", time: "قبل ٩ دقائق" },
      { t: "ok", text: "ردّ تلقائي على ١٢ تعليقاً جديداً", time: "قبل ١٥ دقيقة" },
      { t: "sched", text: "خطة الأسبوع القادم جاهزة للمراجعة", time: "قبل ٢٢ دقيقة" },
      { t: "gen", text: "توليد ٤ تصاميم لعرض نهاية الأسبوع", time: "قبل ٣١ دقيقة" },
    ];

    const render = (start) => {
      apLog.innerHTML = "";
      for (let i = 0; i < 5; i++) {
        const ev = events[(start + i) % events.length];
        const div = document.createElement("div");
        div.className = "ap-log-item " + ev.t;
        div.innerHTML = ICONS[ev.t] + "<span>" + ev.text + "</span><time>" + ev.time + "</time>";
        apLog.appendChild(div);
      }
    };
    let offset = 0;
    render(offset);
    if (!reduceMotion) {
      setInterval(() => {
        offset = (offset + 1) % events.length;
        render(offset);
      }, 3500);
    }
  }

  /* Pricing toggle */
  const toggle = document.querySelectorAll(".price-toggle button[data-cycle]");
  const AR_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
  const toArabic = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[+d]);
  toggle.forEach((btn) => {
    btn.addEventListener("click", () => {
      toggle.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const cycle = btn.dataset.cycle;
      document.querySelectorAll(".price-num b").forEach((el) => {
        el.textContent = toArabic(el.dataset[cycle]);
      });
    });
  });
})();
