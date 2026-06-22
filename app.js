/* 참고서 공통 스크립트: 목차 검색 · 스크롤 동기화 · 이미지 라이트박스 */
(function () {
  "use strict";

  /* ---- 상단 네비바 + 사이드바 토글 (접기/펼치기 · 모바일 드로어) ---- */
  const layout = document.querySelector(".layout");
  const sidebar = document.querySelector(".sidebar");
  if (layout && sidebar) {
    const MQ = window.matchMedia("(max-width: 720px)");
    const KEY = "refbook-nav-collapsed";
    if (!sidebar.id) sidebar.id = "site-sidebar";

    const SVG = function (inner) {
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
        'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ' +
        'aria-hidden="true">' + inner + "</svg>";
    };
    const ICON = {
      menu: SVG('<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>'),
      prev: SVG('<polyline points="15 18 9 12 15 6"/>'),
      next: SVG('<polyline points="9 18 15 12 9 6"/>'),
      home: SVG('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>')
    };
    const mk = function (tag, cls, html) {
      const e = document.createElement(tag);
      e.className = cls;
      if (html) e.innerHTML = html;
      return e;
    };

    /* 네비바 데이터: 제목 / 이전·다음 / 홈 (기존 DOM 에서 추출) */
    const h1 = document.querySelector(".page-header h1");
    const pageTitle = (h1 ? h1.textContent : document.title).trim();
    const prevSrc = document.querySelector(".page-nav a:not(.next)");
    const nextSrc = document.querySelector(".page-nav a.next");
    const homeSrc = document.querySelector(".sidebar .brand, .sidebar .home-link");

    /* ── 네비바 조립 ── */
    const bar = mk("header", "topbar");

    const btn = mk("button", "topbar-btn topbar-toggle", ICON.menu);
    btn.type = "button";
    btn.setAttribute("aria-label", "목차 펼치기/접기");
    btn.setAttribute("aria-controls", sidebar.id);

    const prev = mk("a", "topbar-btn topbar-prev", ICON.prev);
    prev.setAttribute("aria-label", "이전 장");
    if (prevSrc && prevSrc.getAttribute("href")) prev.href = prevSrc.getAttribute("href");
    else prev.setAttribute("aria-disabled", "true");

    const titleEl = mk("div", "topbar-title");
    titleEl.textContent = pageTitle;
    titleEl.title = pageTitle;

    const next = mk("a", "topbar-btn topbar-next", ICON.next);
    next.setAttribute("aria-label", "다음 장");
    if (nextSrc && nextSrc.getAttribute("href")) next.href = nextSrc.getAttribute("href");
    else next.setAttribute("aria-disabled", "true");

    const home = mk("a", "topbar-btn topbar-home", ICON.home);
    home.setAttribute("aria-label", "홈 (전체 목차)");
    if (homeSrc && homeSrc.getAttribute("href")) home.href = homeSrc.getAttribute("href");
    else home.setAttribute("aria-disabled", "true");

    bar.append(btn, prev, titleEl, next, home);
    document.body.insertBefore(bar, document.body.firstChild);

    const overlay = mk("div", "nav-overlay");
    layout.appendChild(overlay);

    /* 데스크톱 접힘 상태 복원 */
    if (!MQ.matches && localStorage.getItem(KEY) === "1") {
      layout.classList.add("nav-collapsed");
    }

    function syncAria() {
      const open = MQ.matches
        ? layout.classList.contains("nav-open")
        : !layout.classList.contains("nav-collapsed");
      btn.setAttribute("aria-expanded", String(open));
    }
    syncAria();

    btn.addEventListener("click", function () {
      if (MQ.matches) {
        layout.classList.toggle("nav-open");
      } else {
        const collapsed = layout.classList.toggle("nav-collapsed");
        try { localStorage.setItem(KEY, collapsed ? "1" : "0"); } catch (e) {}
      }
      syncAria();
    });

    function closeDrawer() {
      if (layout.classList.contains("nav-open")) {
        layout.classList.remove("nav-open");
        syncAria();
      }
    }
    overlay.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && layout.classList.contains("nav-open")) {
        closeDrawer();
        btn.focus();
      }
    });
    /* 모바일: 목차 링크 누르면 드로어 닫기 */
    sidebar.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { if (MQ.matches) closeDrawer(); });
    });
    /* 뷰포트 전환 시 드로어 상태 초기화 */
    (MQ.addEventListener ? MQ.addEventListener.bind(MQ, "change") : MQ.addListener.bind(MQ))(function () {
      layout.classList.remove("nav-open");
      syncAria();
    });
  }

  /* ---- 목차 검색 필터 ---- */
  const search = document.querySelector(".toc-search");
  if (search) {
    const items = Array.from(document.querySelectorAll(".toc a"));
    search.addEventListener("input", function () {
      const q = this.value.trim().toLowerCase();
      items.forEach((a) => {
        const hit = a.textContent.toLowerCase().includes(q);
        a.classList.toggle("hidden", q && !hit);
      });
    });
  }

  /* ---- 스크롤 위치에 따라 목차 active 표시 ---- */
  const links = Array.from(document.querySelectorAll(".toc a[href^='#']"));
  const sections = links
    .map((a) => document.getElementById(a.getAttribute("href").slice(1)))
    .filter(Boolean);

  if (sections.length) {
    const byId = {};
    links.forEach((a) => (byId[a.getAttribute("href").slice(1)] = a));

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            links.forEach((l) => l.classList.remove("active"));
            const active = byId[e.target.id];
            if (active) {
              active.classList.add("active");
              active.scrollIntoView({ block: "nearest" });
            }
          }
        });
      },
      { rootMargin: "0px 0px -75% 0px", threshold: 0 }
    );
    sections.forEach((s) => io.observe(s));
  }

  /* ---- 슬라이드 이미지 라이트박스 ---- */
  let box = document.querySelector(".lightbox");
  if (!box) {
    box = document.createElement("div");
    box.className = "lightbox";
    box.innerHTML = '<img alt="확대 이미지">';
    document.body.appendChild(box);
  }
  const boxImg = box.querySelector("img");
  document.querySelectorAll("figure.slide img").forEach((img) => {
    img.addEventListener("click", () => {
      boxImg.src = img.currentSrc || img.src;
      box.classList.add("open");
    });
  });
  box.addEventListener("click", () => box.classList.remove("open"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") box.classList.remove("open");
  });

  /* ---- KaTeX 수식 자동 렌더 (auto-render 로드됐을 때) ---- */
  if (typeof renderMathInElement === "function") {
    renderMathInElement(document.body, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "\\[", right: "\\]", display: true },
        { left: "$", right: "$", display: false },
        { left: "\\(", right: "\\)", display: false },
      ],
      throwOnError: false,
      ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code"],
    });
  }
})();
