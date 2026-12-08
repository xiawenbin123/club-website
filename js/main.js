/* ============================================================
   全站交互脚本：导航、轮播、列表渲染、筛选、表单校验、弹窗
   ============================================================ */
(function () {
  "use strict";

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  const getParam = (key) => new URLSearchParams(window.location.search).get(key) || "";
  const esc = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  /* ---------- 通用：移动端菜单 / 当前导航 / 年份 ---------- */
  function setupCommon() {
    const toggle = $(".menu-toggle");
    const nav = $(".nav");
    if (toggle && nav) {
      toggle.addEventListener("click", () => {
        nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", nav.classList.contains("open") ? "true" : "false");
      });
      $$("a", nav).forEach((a) => a.addEventListener("click", () => nav.classList.remove("open")));
    }

    const page = document.body.dataset.page || "";
    const navMap = { "club-detail": "clubs", "news-detail": "news" };
    const activeKey = navMap[page] || page;
    $$(".nav a[data-nav]").forEach((a) => {
      if (a.dataset.nav === activeKey) {
        a.classList.add("active");
        a.setAttribute("aria-current", "page");
      }
    });

    $$("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });
  }

  /* ---------- 首页轮播 ---------- */
  function initCarousel() {
    const root = $("#heroCarousel");
    if (!root) return;
    const slides = $$(".slide", root);
    const dotsBox = $(".dots", root);
    const visual = $(".hero-visual img", root);
    const images = ["assets/hero/hero-1.svg", "assets/hero/hero-2.svg", "assets/hero/hero-3.svg"];
    let index = 0;
    let timer = null;

    slides.forEach((_, i) => {
      const b = document.createElement("button");
      b.className = "dot" + (i === 0 ? " active" : "");
      b.type = "button";
      b.setAttribute("aria-label", "切换到第 " + (i + 1) + " 张");
      b.addEventListener("click", () => go(i));
      dotsBox.appendChild(b);
    });

    function go(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("active", i === index));
      $$(".dot", root).forEach((d, i) => d.classList.toggle("active", i === index));
      if (visual) visual.setAttribute("src", images[index]);
    }
    function play() { timer = setInterval(() => go(index + 1), 5200); }
    function stop() { clearInterval(timer); }

    $(".next", root).addEventListener("click", () => go(index + 1));
    $(".prev", root).addEventListener("click", () => go(index - 1));
    root.addEventListener("mouseenter", stop);
    root.addEventListener("mouseleave", play);
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : play());
    play();
  }

  /* ---------- 卡片模板 ---------- */
  function clubCard(c) {
    return `<article class="card">
      <a class="card-cover" href="club-detail.html?id=${esc(c.id)}">
        <img src="${esc(c.cover)}" alt="${esc(c.name)}封面" loading="lazy">
        <span class="card-badge">${esc(c.category)}</span>
      </a>
      <div class="card-body">
        <h3>${esc(c.name)}</h3>
        <p>${esc(c.desc)}</p>
        <div class="card-meta">
          <span>${esc(c.members)} 名成员 · ${esc(c.tags[0])}</span>
          <a class="go" href="club-detail.html?id=${esc(c.id)}">查看详情 →</a>
        </div>
      </div>
    </article>`;
  }

  function newsItem(n) {
    return `<a class="news-item" href="news-detail.html?id=${esc(n.id)}">
      <img class="news-thumb" src="${esc(n.cover)}" alt="${esc(n.title)}" loading="lazy">
      <div>
        <h3>${esc(n.title)}</h3>
        <p>${esc(n.summary)}</p>
      </div>
      <time datetime="${esc(n.date)}">${esc(n.date)}</time>
    </a>`;
  }

  /* ---------- 首页内容 ---------- */
  function initHome() {
    if (document.body.dataset.page !== "home") return;

    const clubBox = $("#homeClubs");
    const categories = ["全部", "文艺", "科技", "体育", "公益"];
    const bar = $("#homeFilters");
    if (clubBox && bar) {
      categories.forEach((cat, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "filter-pill" + (i === 0 ? " active" : "");
        b.textContent = cat;
        b.addEventListener("click", () => {
          $$(".filter-pill", bar).forEach((x) => x.classList.remove("active"));
          b.classList.add("active");
          const list = cat === "全部" ? window.CLUBS : window.CLUBS.filter((c) => c.category === cat);
          clubBox.innerHTML = list.map(clubCard).join("");
        });
        bar.appendChild(b);
      });
      clubBox.innerHTML = window.CLUBS.map(clubCard).join("");
    }

    const eventBox = $("#homeEvents");
    if (eventBox) {
      eventBox.innerHTML = window.EVENTS.map((e) => `<article class="event">
        <div class="event-date"><strong>${esc(e.day)}</strong><span>${esc(e.month)}</span></div>
        <div><h3>${esc(e.title)}</h3><p>${esc(e.desc)}</p></div>
      </article>`).join("");
    }

    const newsBox = $("#homeNews");
    if (newsBox) newsBox.innerHTML = window.NEWS.slice(0, 3).map(newsItem).join("");
  }

  /* ---------- 社团列表页 ---------- */
  function initClubsPage() {
    if (document.body.dataset.page !== "clubs") return;
    const box = $("#clubList");
    const search = $("#clubSearch");
    const bar = $("#clubFilters");
    const tip = $("#clubResultTip");
    let current = "全部";

    function render() {
      const kw = (search ? search.value : "").trim().toLowerCase();
      const list = window.CLUBS.filter((c) => {
        const okCat = current === "全部" || c.category === current;
        const okKw = !kw || (c.name + c.desc + c.tags.join(" ")).toLowerCase().indexOf(kw) > -1;
        return okCat && okKw;
      });
      box.innerHTML = list.length ? list.map(clubCard).join("")
        : `<div class="empty-state" style="grid-column:1/-1">没有找到相关社团，换个关键词试试吧～</div>`;
      if (tip) tip.textContent = "共找到 " + list.length + " 个社团";
    }

    ["全部", "文艺", "科技", "体育", "公益"].forEach((cat, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "filter-pill" + (i === 0 ? " active" : "");
      b.textContent = cat;
      b.addEventListener("click", () => {
        $$(".filter-pill", bar).forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        current = cat;
        render();
      });
      bar.appendChild(b);
    });
    if (search) search.addEventListener("input", render);
    render();
  }

  /* ---------- 新闻列表页 ---------- */
  function initNewsPage() {
    if (document.body.dataset.page !== "news") return;
    const box = $("#newsList");
    const bar = $("#newsFilters");
    const tip = $("#newsResultTip");
    let current = "全部";

    function render() {
      const list = current === "全部" ? window.NEWS : window.NEWS.filter((n) => n.category === current);
      box.innerHTML = list.length ? list.map(newsItem).join("")
        : `<div class="empty-state">该分类暂无内容。</div>`;
      if (tip) tip.textContent = "共 " + list.length + " 篇动态";
    }

    const cats = ["全部"].concat(window.NEWS.map((n) => n.category)
      .filter((v, i, a) => a.indexOf(v) === i));
    cats.forEach((cat, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "filter-pill" + (i === 0 ? " active" : "");
      b.textContent = cat;
      b.addEventListener("click", () => {
        $$(".filter-pill", bar).forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        current = cat;
        render();
      });
      bar.appendChild(b);
    });
    render();
  }

  /* ---------- 社团详情页 ---------- */
  function initClubDetail() {
    if (document.body.dataset.page !== "club-detail") return;
    const id = getParam("id");
    const c = window.CLUBS.find((x) => x.id === id) || window.CLUBS[0];
    document.title = c.name + " - 荆州学院社团星河";

    $("#detailTitle").textContent = c.name;
    $("#detailSubtitle").textContent = c.slogan;
    $("#detailIntro").textContent = c.desc;
    $("#detailCover").style.backgroundImage = "linear-gradient(0deg, rgba(25,20,60,.55), rgba(25,20,60,.05)), url('" + c.cover + "')";
    $("#detailTags").innerHTML = c.tags.map((t) => "<span>" + esc(t) + "</span>").join("");
    $("#detailFeatures").innerHTML = c.features.map((f) =>
      `<li><span class="tick">✓</span><span>${esc(f)}</span></li>`).join("");
    $("#detailActivities").innerHTML = c.activities.map((a, i) =>
      `<li><span class="tick">${i + 1}</span><span>${esc(a)}</span></li>`).join("");
    $("#detailSide").innerHTML = `
      <div class="side-row"><span>成立时间</span><strong>${esc(c.founded)}</strong></div>
      <div class="side-row"><span>现有成员</span><strong>${esc(c.members)} 人</strong></div>
      <div class="side-row"><span>活动地点</span><strong>${esc(c.place)}</strong></div>
      <div class="side-row"><span>所属类别</span><strong>${esc(c.category)}</strong></div>`;
    $("#detailJoin").href = "join.html?club=" + encodeURIComponent(c.id);

    const more = window.CLUBS.filter((x) => x.id !== c.id).slice(0, 3);
    $("#moreClubs").innerHTML = more.map(clubCard).join("");
  }

  /* ---------- 新闻详情页 ---------- */
  function initNewsDetail() {
    if (document.body.dataset.page !== "news-detail") return;
    const id = getParam("id");
    const n = window.NEWS.find((x) => x.id === id) || window.NEWS[0];
    document.title = n.title + " - 荆州学院社团星河";

    $("#articleTitle").textContent = n.title;
    $("#articleMeta").textContent = n.category + " · " + n.date + " · 社团联合会";
    $("#articleCover").src = n.cover;
    $("#articleBody").innerHTML = n.body.map((p) => "<p>" + esc(p) + "</p>").join("");

    const more = window.NEWS.filter((x) => x.id !== n.id).slice(0, 3);
    $("#moreNews").innerHTML = more.map(newsItem).join("");
  }

  /* ---------- 报名表单 ---------- */
  function initJoinForm() {
    if (document.body.dataset.page !== "join") return;
    const form = $("#joinForm");
    const clubSelect = $("#fclub");
    window.CLUBS.forEach((c) => {
      const o = document.createElement("option");
      o.value = c.id;
      o.textContent = c.name;
      clubSelect.appendChild(o);
    });
    const preset = getParam("club");
    if (preset) clubSelect.value = preset;
    let lastFocused = null;

    const rules = {
      fname: (v) => v.trim() ? "" : "请填写你的姓名",
      fsid: (v) => /^\d{8,14}$/.test(v.trim()) ? "" : "学号应为 8-14 位数字",
      fphone: (v) => /^1[3-9]\d{9}$/.test(v.trim()) ? "" : "请输入正确的 11 位手机号",
      femail: (v) => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "邮箱格式不正确",
      fclub: (v) => v ? "" : "请选择想加入的社团",
      freason: (v) => v.trim().length >= 5 ? "" : "请至少写 5 个字介绍自己"
    };

    function checkField(input) {
      const rule = rules[input.id];
      if (!rule) return true;
      const msg = rule(input.value);
      const wrap = input.closest(".field");
      wrap.classList.toggle("invalid", !!msg);
      $(".error", wrap).textContent = msg;
      return !msg;
    }

    Object.keys(rules).forEach((id) => {
      const input = $("#" + id);
      input.addEventListener("blur", () => checkField(input));
      input.addEventListener("input", () => {
        if (input.closest(".field").classList.contains("invalid")) checkField(input);
      });
    });

    const reason = $("#freason");
    const counter = $("#reasonCounter");
    if (reason && counter) {
      const updateCounter = () => { counter.textContent = reason.value.length + " / 500"; };
      reason.addEventListener("input", updateCounter);
      updateCounter();
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = true;
      Object.keys(rules).forEach((id) => {
        const input = $("#" + id);
        if (!checkField(input)) ok = false;
      });
      if (!ok) {
        showToast("还有信息没填对，请检查一下红色提示");
        const firstBad = $(".field.invalid input, .field.invalid select, .field.invalid textarea");
        if (firstBad) firstBad.focus();
        return;
      }

      const data = {
        name: $("#fname").value.trim(),
        sid: $("#fsid").value.trim(),
        phone: $("#fphone").value.trim(),
        email: $("#femail").value.trim(),
        club: $("#fclub").value,
        reason: $("#freason").value.trim(),
        time: new Date().toLocaleString("zh-CN")
      };
      try {
        const saved = JSON.parse(localStorage.getItem("clubJoinApplications") || "[]");
        saved.push(data);
        localStorage.setItem("clubJoinApplications", JSON.stringify(saved));
      } catch (err) { /* 浏览器禁用存储时忽略 */ }

      form.reset();
      if (preset) clubSelect.value = preset;
      $$(".field.invalid", form).forEach((f) => f.classList.remove("invalid"));
      $$(".error", form).forEach((e) => e.textContent = "");
      const clubName = (window.CLUBS.find((c) => c.id === data.club) || {}).name || "社团";
      $("#successText").textContent = data.name + " 同学，你申请加入「" + clubName + "」的信息已提交，我们会尽快联系你！";
      lastFocused = document.activeElement;
      $("#successModal").classList.add("show");
      $("#closeModal").focus();
    });

    function closeModal() {
      $("#successModal").classList.remove("show");
      if (lastFocused && lastFocused.focus) lastFocused.focus();
    }
    $("#closeModal").addEventListener("click", closeModal);
    $("#successModal").addEventListener("click", (e) => {
      if (e.target.id === "successModal") closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && $("#successModal").classList.contains("show")) closeModal();
    });
  }

  /* ---------- 轻提示 ---------- */
  function showToast(msg) {
    let el = $(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove("show"), 2600);
  }
  window.showToast = showToast;

  /* ---------- 滚动反馈：顶栏阴影 + 回到顶部 ---------- */
  function initBackToTop() {
    if ($("#toTop")) return;
    const btn = document.createElement("button");
    btn.id = "toTop";
    btn.type = "button";
    btn.className = "to-top";
    btn.setAttribute("aria-label", "回到页面顶部");
    btn.textContent = "↑";
    btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
    document.body.appendChild(btn);
  }

  function initScrollUI() {
    const header = $(".site-header");
    const top = $("#toTop");
    let ticking = false;
    function update() {
      if (header) header.classList.toggle("scrolled", window.scrollY > 12);
      if (top) top.classList.toggle("show", window.scrollY > 420);
      ticking = false;
    }
    window.addEventListener("scroll", () => {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  /* ---------- 滚动出现动画 ---------- */
  function initReveal() {
    if (!("IntersectionObserver" in window)) return;
    const targets = $$(".section-head, .stat, .card, .event, .news-item, .panel, .cta-banner, .info-card");
    if (!targets.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

    targets.forEach((el, i) => {
      el.classList.add("reveal");
      el.style.setProperty("--delay", Math.min(i % 6, 5) * 60 + "ms");
      io.observe(el);
    });
  }

  /* ---------- 启动 ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    setupCommon();
    initCarousel();
    initHome();
    initClubsPage();
    initNewsPage();
    initClubDetail();
    initNewsDetail();
    initJoinForm();
    initBackToTop();
    initScrollUI();
    initReveal();
  });
})();
