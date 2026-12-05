/* 个人主页：数据渲染 + 20 击进入后台 + 宝塔式面板编辑。纯静态，本地保存于 localStorage。 */
(function () {
  "use strict";

  const STORAGE_KEY = "personal_h5_data_v1";
  const CLICK_TARGET = 20;
  let data = null;
  let clickCount = 0;

  const $ = (id) => document.getElementById(id);

  const FALLBACK_DATA = {
    profile: { name: "snq360", avatar: "", tagline: "移动端应用开发者 / 全栈爱好者", location: "中国 菏泽", bio: "喜欢折腾 App、工具链和自动化；日常在 GitHub 上迭代自己的小项目。", version: "v1.0.0" },
    social: [
      { label: "GitHub", value: "https://github.com/snq360", kind: "github", handle: "snq360" },
      { label: "邮箱", value: "3786014360@qq.com", kind: "email", handle: "3786014360@qq.com" },
      { label: "QQ", value: "tencent://message/?uin=3786014360", kind: "qq", handle: "3786014360" },
      { label: "Telegram", value: "", kind: "telegram", handle: "@username（后台填写链接）" }
    ],
    skills: ["Python", "Android", "Flutter", "Git", "AI 工具链"],
    projects: [{ name: "工具类 App", desc: "各类效率小工具与自动化脚本。", link: "" }],
    details: { age: "14", device: "vivo Y200 GT（12G / 256G）", note: "页面所有文字都可在后台编辑；版本号徽章始终固定在最上层。" },
    labels: { skills: "技能", projects: "项目", social: "社交", details: "关于我", projectLink: "查看链接" },
    theme: { accent: "#5fd3cd", bgGradient: ["#0d1c24", "#162a33", "#1f444c"], glassOpacity: 0.16, radius: 28, showAvatar: true }
  };

  function normalize(d) {
    const base = JSON.parse(JSON.stringify(FALLBACK_DATA));
    if (!d || typeof d !== "object") return base;
    const out = base;
    out.profile = Object.assign({}, base.profile, d.profile || {});
    out.skills = Array.isArray(d.skills) ? d.skills.filter((x) => typeof x === "string") : base.skills;
    out.projects = Array.isArray(d.projects) ? d.projects.filter((x) => x && typeof x === "object") : base.projects;
    out.social = Array.isArray(d.social)
      ? d.social.map((s) => Object.assign({ label: "", value: "", kind: "", handle: "" }, s || {}))
      : base.social;
    out.details = Object.assign({}, base.details, d.details || {});
    out.labels = Object.assign({}, base.labels, d.labels || {});
    out.theme = Object.assign({}, base.theme, d.theme || {});
    if (!Array.isArray(out.theme.bgGradient) || out.theme.bgGradient.length !== 3) {
      out.theme.bgGradient = base.theme.bgGradient;
    }
    return out;
  }

  async function loadData() {
    const local = localStorage.getItem(STORAGE_KEY);
    if (local) {
      try { return normalize(JSON.parse(local)); } catch (e) { /* 损坏则回退远端 */ }
    }
    try {
      const res = await fetch("data.json");
      return normalize(await res.json());
    } catch (e) {
      return JSON.parse(JSON.stringify(FALLBACK_DATA));
    }
  }

  function applyTheme(theme) {
    if (!theme) return;
    const root = document.documentElement.style;
    if (theme.accent) root.setProperty("--accent", theme.accent);
    if (Array.isArray(theme.bgGradient) && theme.bgGradient.length === 3) {
      root.setProperty("--bg1", theme.bgGradient[0]);
      root.setProperty("--bg2", theme.bgGradient[1]);
      root.setProperty("--bg3", theme.bgGradient[2]);
    }
    if (typeof theme.glassOpacity === "number") root.setProperty("--glass", theme.glassOpacity);
    if (typeof theme.radius === "number") root.setProperty("--radius", theme.radius + "px");
  }

  /* ---------- 社交链接工具 ---------- */
  function visibleSocial(items) {
    return (items || []).filter((item) => item && (item.value || "").trim());
  }

  function hrefFor(item) {
    const v = (item.value || "").trim();
    if (!v) return "#";
    if (!/^(https?:|mailto:|tencent:|tg:|tel:)/.test(v) && v.indexOf("@") !== -1) return "mailto:" + v;
    return v;
  }

  function kindIcon(kind, label) {
    switch (kind) {
      case "github": return "GH";
      case "qq": return "QQ";
      case "telegram": return "TG";
      case "email": return "✉";
      case "website": return "↗";
      default: return (label || "·").slice(0, 2).toUpperCase();
    }
  }

  function bindTarget(a) {
    if (/^https?:/.test(a.href)) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
  }

  function buildSocialCard(item) {
    const a = document.createElement("a");
    a.className = "social-btn " + (item.kind || "");
    a.href = hrefFor(item);
    bindTarget(a);
    const icon = document.createElement("span");
    icon.className = "sb-icon";
    icon.textContent = kindIcon(item.kind, item.label);
    const text = document.createElement("span");
    text.className = "sb-text";
    const lb = document.createElement("span");
    lb.className = "sb-label";
    lb.textContent = item.label || "";
    const hd = document.createElement("span");
    hd.className = "sb-handle";
    hd.textContent = item.handle || "";
    text.append(lb, hd);
    a.append(icon, text);
    return a;
  }

  function buildRailButton(item) {
    const a = document.createElement("a");
    a.className = "rail-btn " + (item.kind || "");
    a.href = hrefFor(item);
    a.title = item.label || "";
    bindTarget(a);
    const icon = document.createElement("span");
    icon.className = "rail-icon";
    icon.textContent = kindIcon(item.kind, item.label);
    a.appendChild(icon);
    return a;
  }

  function render() {
    const p = data.profile, t = data.theme || {}, lb = data.labels || {};
    const L = (k) => lb[k] || DEFAULT_LABELS[k];
    applyTheme(t);

    $("titleSkills").textContent = L("skills");
    $("titleProjects").textContent = L("projects");
    $("titleSocial").textContent = L("social");
    $("titleDetails").textContent = L("details");

    $("name").textContent = p.name || "";
    $("tagline").textContent = p.tagline || "";
    $("location").textContent = p.location || "";
    $("bio").textContent = p.bio || "";
    $("versionBadge").textContent = p.version || "v1.0.0";

    const wrap = $("avatarWrap");
    wrap.style.display = t.showAvatar === false ? "none" : "";
    const avatar = $("avatar"), placeholder = $("avatarPlaceholder");
    if (p.avatar) {
      avatar.src = p.avatar; avatar.style.display = "block"; placeholder.style.display = "none";
    } else {
      avatar.style.display = "none"; placeholder.style.display = "flex";
      placeholder.textContent = (p.name || "S").slice(0, 1);
    }

    renderList($("skills"), data.skills || [], (el, s) => { el.textContent = s; });

    renderList($("projects"), data.projects || [], (el, proj) => {
      el.innerHTML = "";
      const title = document.createElement("div"); title.textContent = proj.name || "";
      const desc = document.createElement("div"); desc.className = "desc"; desc.textContent = proj.desc || "";
      el.append(title, desc);
      if (proj.link) {
        const a = document.createElement("a"); a.href = proj.link; a.textContent = L("projectLink");
        a.style.display = "block"; a.style.marginTop = "6px"; el.appendChild(a);
      }
    });

    const socialItems = visibleSocial(data.social);
    renderList($("social"), socialItems, (el, item) => {
      el.className = "social-item";
      el.appendChild(buildSocialCard(item));
    });

    const rail = $("socialRail");
    rail.innerHTML = "";
    if (socialItems.length) {
      rail.style.display = "";
      socialItems.forEach((item) => {
        const li = document.createElement("li");
        li.appendChild(buildRailButton(item));
        rail.appendChild(li);
      });
    } else {
      rail.style.display = "none";
    }

    const details = $("details"); details.innerHTML = "";
    Object.entries(data.details || {}).forEach(([k, v]) => {
      const row = document.createElement("div");
      const dt = document.createElement("dt"); dt.textContent = k;
      const dd = document.createElement("dd"); dd.textContent = v;
      row.append(dt, dd); details.appendChild(row);
    });
  }

  function renderList(ul, items, fill) {
    ul.innerHTML = "";
    items.forEach((item) => {
      const li = document.createElement("li"); fill(li, item); ul.appendChild(li);
    });
  }

  /* ---------- 后台：面板导航 ---------- */
  const NAV_TITLES = {
    overview: "概览", profile: "个人资料", skills: "技能标签", projects: "项目管理",
    social: "社交链接", details: "附加信息", labels: "页面文案", theme: "外观主题", data: "数据管理"
  };

  const DEFAULT_LABELS = { skills: "技能", projects: "项目", social: "社交", details: "关于我", projectLink: "查看链接" };

  function openAdmin() {
    fillAdmin();
    $("adminOverlay").classList.remove("hidden");
  }
  function closeAdmin() { $("adminOverlay").classList.add("hidden"); }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".nav-btn");
    if (!btn) return;
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll(".tab-pane").forEach((p) => p.classList.remove("active"));
    $("tab-" + btn.dataset.tab).classList.add("active");
    $("adminTitle").textContent = NAV_TITLES[btn.dataset.tab] || "";
  });

  const ROW_PLACEHOLDERS = {
    label: "名称", value: "链接 / 账号", kind: "类型 github / qq / telegram / email / website", handle: "副标题（可选）"
  };

  function fillAdmin() {
    const p = data.profile, t = data.theme || {};
    $("edit-name").value = p.name || "";
    $("edit-avatar").value = p.avatar || "";
    $("edit-tagline").value = p.tagline || "";
    $("edit-location").value = p.location || "";
    $("edit-bio").value = p.bio || "";
    $("edit-version").value = p.version || "";
    $("edit-skills").value = (data.skills || []).join(", ");

    renderRows($("editProjects"), data.projects || [], ["name", "desc", "link"], "project");
    renderRows($("editSocial"), data.social || [], ["label", "value", "kind", "handle"], "social");
    renderDetailRows($("editDetails"), data.details || {});

    const lb = data.labels || {};
    $("edit-label-skills").value = lb.skills || DEFAULT_LABELS.skills;
    $("edit-label-projects").value = lb.projects || DEFAULT_LABELS.projects;
    $("edit-label-social").value = lb.social || DEFAULT_LABELS.social;
    $("edit-label-details").value = lb.details || DEFAULT_LABELS.details;
    $("edit-label-link").value = lb.projectLink || DEFAULT_LABELS.projectLink;

    $("edit-accent").value = t.accent || "#5fd3cd";
    const g = t.bgGradient || ["#0d1c24", "#162a33", "#1f444c"];
    $("edit-bg1").value = g[0]; $("edit-bg2").value = g[1]; $("edit-bg3").value = g[2];
    $("edit-glass").value = t.glassOpacity != null ? t.glassOpacity : 0.18;
    $("edit-radius").value = t.radius != null ? t.radius : 24;
    $("edit-showAvatar").checked = t.showAvatar !== false;

    $("statName").textContent = p.name || "—";
    $("statSkills").textContent = (data.skills || []).length;
    $("statProjects").textContent = (data.projects || []).length;
    $("statSocial").textContent = visibleSocial(data.social).length;
  }

  function renderRows(container, items, fields, kind) {
    container.innerHTML = "";
    items.forEach((item, i) => addRow(container, fields, item, kind, i));
  }

  function addRow(container, fields, item, kind, index) {
    const row = document.createElement("div"); row.className = "row";
    const fieldsWrap = document.createElement("div"); fieldsWrap.className = "row-fields";
    fields.forEach((f) => {
      const input = document.createElement("input");
      input.dataset.field = f; input.dataset.kind = kind; input.dataset.index = index;
      input.value = item ? (item[f] || "") : "";
      input.placeholder = ROW_PLACEHOLDERS[f] || "";
      fieldsWrap.appendChild(input);
    });
    const del = document.createElement("button"); del.type = "button"; del.className = "btn-danger"; del.textContent = "删";
    del.addEventListener("click", () => { row.remove(); });
    row.append(fieldsWrap, del); container.appendChild(row);
  }

  function renderDetailRows(container, details) {
    container.innerHTML = "";
    Object.entries(details).forEach(([k, v], i) => addDetailRow(container, k, v, i));
  }
  function addDetailRow(container, k, v) {
    const row = document.createElement("div"); row.className = "row";
    const wrap = document.createElement("div"); wrap.className = "row-fields";
    const kIn = document.createElement("input"); kIn.dataset.detailKey = "1"; kIn.placeholder = "字段名"; kIn.value = k || "";
    const vIn = document.createElement("input"); vIn.dataset.detailValue = "1"; vIn.placeholder = "内容"; vIn.value = v || "";
    const del = document.createElement("button"); del.type = "button"; del.className = "btn-danger"; del.textContent = "删";
    del.addEventListener("click", () => row.remove());
    wrap.append(kIn, vIn); row.append(wrap, del); container.appendChild(row);
  }

  function collectAdmin() {
    const p = data.profile;
    p.name = $("edit-name").value.trim();
    p.avatar = $("edit-avatar").value.trim();
    p.tagline = $("edit-tagline").value.trim();
    p.location = $("edit-location").value.trim();
    p.bio = $("edit-bio").value.trim();
    p.version = $("edit-version").value.trim() || "v1.0.0";

    data.skills = $("edit-skills").value.split(",").map((s) => s.trim()).filter(Boolean);

    data.projects = readRows($("editProjects"), ["name", "desc", "link"]);
    data.social = readRows($("editSocial"), ["label", "value", "kind", "handle"]);

    const details = {};
    document.querySelectorAll("#editDetails .row").forEach((row) => {
      const k = row.querySelector("[data-detail-key]").value.trim();
      const v = row.querySelector("[data-detail-value]").value.trim();
      if (k) details[k] = v;
    });
    data.details = details;

    data.labels = {
      skills: $("edit-label-skills").value.trim() || DEFAULT_LABELS.skills,
      projects: $("edit-label-projects").value.trim() || DEFAULT_LABELS.projects,
      social: $("edit-label-social").value.trim() || DEFAULT_LABELS.social,
      details: $("edit-label-details").value.trim() || DEFAULT_LABELS.details,
      projectLink: $("edit-label-link").value.trim() || DEFAULT_LABELS.projectLink
    };

    const t = data.theme || {};
    t.accent = $("edit-accent").value;
    t.bgGradient = [$("edit-bg1").value, $("edit-bg2").value, $("edit-bg3").value];
    t.glassOpacity = parseFloat($("edit-glass").value) || 0.18;
    t.radius = parseInt($("edit-radius").value, 10) || 24;
    t.showAvatar = $("edit-showAvatar").checked;
    data.theme = t;
  }

  function readRows(container, fields) {
    const out = [];
    container.querySelectorAll(".row").forEach((row) => {
      const obj = {};
      fields.forEach((f) => {
        const input = row.querySelector(`[data-field="${f}"]`);
        obj[f] = input ? input.value.trim() : "";
      });
      if (Object.values(obj).some(Boolean)) out.push(obj);
    });
    return out;
  }

  /* ---------- 事件绑定 ---------- */
  $("versionBadge").addEventListener("click", () => {
    clickCount += 1;
    if (clickCount >= CLICK_TARGET) { clickCount = 0; openAdmin(); }
  });
  $("adminClose").addEventListener("click", closeAdmin);
  $("adminHeadClose").addEventListener("click", closeAdmin);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAdmin(); });

  $("addProject").addEventListener("click", () => addRow($("editProjects"), ["name", "desc", "link"], null, "project", -1));
  $("addSocial").addEventListener("click", () => addRow($("editSocial"), ["label", "value", "kind", "handle"], null, "social", -1));
  $("addDetail").addEventListener("click", () => addDetailRow($("editDetails"), "", ""));

  $("saveBtn").addEventListener("click", () => {
    collectAdmin();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    render();
    $("saveHint").textContent = "已保存到本机";
    setTimeout(() => { $("saveHint").textContent = ""; }, 2000);
  });

  $("exportBtn").addEventListener("click", () => {
    collectAdmin();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "data.json"; a.click();
    URL.revokeObjectURL(a.href);
  });

  $("importBtn").addEventListener("click", () => $("importFile").click());
  $("importFile").addEventListener("change", (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        data = normalize(JSON.parse(reader.result));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        render(); fillAdmin();
      } catch (err) { alert("JSON 格式不正确"); }
    };
    reader.readAsText(file);
  });

  $("resetBtn").addEventListener("click", () => {
    if (!confirm("确定恢复默认数据？本机当前修改会被清除。")) return;
    localStorage.removeItem(STORAGE_KEY);
    fetch("data.json").then((r) => r.json()).then((fresh) => { data = normalize(fresh); render(); fillAdmin(); })
      .catch(() => { data = JSON.parse(JSON.stringify(FALLBACK_DATA)); render(); fillAdmin(); });
  });

  loadData().then((d) => { data = d; render(); });
})();
