/* 个人 H5 主页：data.json 渲染；连续点版本号 20 次进入后台；改动存 localStorage，可导出 data.json。 */
(function () {
  "use strict";

  const STORE_KEY = "personal_h5_data_v1";
  const CLICK_TARGET = 20;
  let clickCount = 0;

  const $ = (id) => document.getElementById(id);
  const els = {
    badge: $("versionBadge"), name: $("name"), avatar: $("avatar"), tagline: $("tagline"),
    location: $("location"), bio: $("bio"), skills: $("skills"), projects: $("projects"),
    social: $("social"), details: $("details"), overlay: $("adminOverlay"),
    close: $("adminClose"), save: $("saveBtn"), hint: $("saveHint"),
    editName: $("edit-name"), editAvatar: $("edit-avatar"), editTagline: $("edit-tagline"),
    editLocation: $("edit-location"), editBio: $("edit-bio"), editVersion: $("edit-version"),
    editSkills: $("edit-skills"), editProjects: $("editProjects"), editSocial: $("editSocial"),
    editDetails: $("editDetails"), addProject: $("addProject"), addSocial: $("addSocial"),
    addDetail: $("addDetail"),
  };

  let data = null;

  async function loadData() {
    const local = localStorage.getItem(STORE_KEY);
    if (local) {
      try { data = JSON.parse(local); return; } catch (e) { /* fall through to fetch */ }
    }
    const res = await fetch("data.json");
    data = await res.json();
  }

  function render() {
    const p = data.profile;
    els.badge.textContent = p.version || "v1.0.0";
    els.name.textContent = p.name || "";
    els.tagline.textContent = p.tagline || "";
    els.location.textContent = p.location || "";
    els.bio.textContent = p.bio || "";
    els.avatar.src = p.avatar || "";
    els.avatar.style.display = p.avatar ? "block" : "none";

    els.skills.innerHTML = "";
    (data.skills || []).forEach((s) => {
      const li = document.createElement("li"); li.textContent = s; els.skills.appendChild(li);
    });

    els.projects.innerHTML = "";
    (data.projects || []).forEach((pr) => {
      const li = document.createElement("li");
      const title = document.createElement("div"); title.textContent = pr.name;
      const desc = document.createElement("div"); desc.className = "desc"; desc.textContent = pr.desc || "";
      li.append(title, desc);
      if (pr.link) {
        const a = document.createElement("a"); a.href = pr.link; a.textContent = "查看"; li.appendChild(a);
      }
      els.projects.appendChild(li);
    });

    els.social.innerHTML = "";
    (data.social || []).forEach((so) => {
      const li = document.createElement("li");
      const a = document.createElement("a"); a.href = so.value; a.textContent = `${so.label}: ${so.value}`;
      li.appendChild(a); els.social.appendChild(li);
    });

    els.details.innerHTML = "";
    Object.entries(data.details || {}).forEach(([k, v]) => {
      const row = document.createElement("div");
      const dt = document.createElement("dt"); dt.textContent = k;
      const dd = document.createElement("dd"); dd.textContent = v;
      row.append(dt, dd); els.details.appendChild(row);
    });
  }

  /* ---------- 后台表单 ---------- */
  function row(prefix, label, value, onRemove) {
    const div = document.createElement("div"); div.className = "row";
    const lab = document.createElement("input"); lab.placeholder = label; lab.value = value || "";
    const val = document.createElement("input"); val.placeholder = "内容"; val.value = value && value.label === undefined ? "" : (value.value || "");
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "btn-ghost"; btn.textContent = "删";
    btn.addEventListener("click", () => { div.remove(); onRemove(); });
    div.append(lab, val, btn);
    return { div, lab, val };
  }

  function fillAdmin() {
    const p = data.profile;
    els.editName.value = p.name || "";
    els.editAvatar.value = p.avatar || "";
    els.editTagline.value = p.tagline || "";
    els.editLocation.value = p.location || "";
    els.editBio.value = p.bio || "";
    els.editVersion.value = p.version || "";
    els.editSkills.value = (data.skills || []).join(", ");

    els.editProjects.innerHTML = "";
    data.projects.forEach((pr, i) => {
      const r = row("proj", "名称", pr.name);
      r.val.value = pr.desc || "";
      r.lab.dataset.field = "name"; r.val.dataset.field = "desc";
      els.editProjects.appendChild(r.div);
    });

    els.editSocial.innerHTML = "";
    data.social.forEach((so) => {
      const r = row("social", "标签", so.label);
      r.val.value = so.value || "";
      r.lab.dataset.field = "label"; r.val.dataset.field = "value";
      els.editSocial.appendChild(r.div);
    });

    els.editDetails.innerHTML = "";
    Object.entries(data.details || {}).forEach(([k, v]) => {
      const r = row("detail", "键", k); r.val.value = v;
      r.lab.dataset.field = "key"; r.val.dataset.field = "value";
      els.editDetails.appendChild(r.div);
    });
  }

  function collect() {
    const p = data.profile;
    p.name = els.editName.value.trim();
    p.avatar = els.editAvatar.value.trim();
    p.tagline = els.editTagline.value.trim();
    p.location = els.editLocation.value.trim();
    p.bio = els.editBio.value.trim();
    p.version = els.editVersion.value.trim() || "v1.0.0";
    data.skills = els.editSkills.value.split(",").map((s) => s.trim()).filter(Boolean);

    data.projects = [...els.editProjects.children].map((div) => {
      const [name, desc] = div.querySelectorAll("input");
      return { name: name.value.trim(), desc: desc.value.trim(), link: "" };
    });
    data.social = [...els.editSocial.children].map((div) => {
      const [label, value] = div.querySelectorAll("input");
      return { label: label.value.trim(), value: value.value.trim() };
    });
    const details = {};
    [...els.editDetails.children].forEach((div) => {
      const [k, v] = div.querySelectorAll("input");
      if (k.value.trim()) details[k.value.trim()] = v.value.trim();
    });
    data.details = details;
  }

  els.addProject.addEventListener("click", () => {
    const r = row("proj", "名称", "");
    r.lab.dataset.field = "name"; r.val.dataset.field = "desc";
    els.editProjects.appendChild(r.div);
  });
  els.addSocial.addEventListener("click", () => {
    const r = row("social", "标签", "");
    r.lab.dataset.field = "label"; r.val.dataset.field = "value";
    els.editSocial.appendChild(r.div);
  });
  els.addDetail.addEventListener("click", () => {
    const r = row("detail", "键", "");
    r.lab.dataset.field = "key"; r.val.dataset.field = "value";
    els.editDetails.appendChild(r.div);
  });

  els.close.addEventListener("click", () => els.overlay.classList.add("hidden"));

  els.save.addEventListener("click", () => {
    collect();
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
    render();
    els.hint.textContent = "已保存到本机浏览器；导出 JSON 可替换仓库 data.json 实现线上更新。";
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "data.json"; a.click();
    setTimeout(() => els.overlay.classList.add("hidden"), 400);
  });

  els.badge.addEventListener("click", () => {
    clickCount += 1;
    if (clickCount >= CLICK_TARGET) {
      clickCount = 0;
      fillAdmin();
      els.overlay.classList.remove("hidden");
    }
  });

  loadData().then(render).catch((err) => {
    document.body.textContent = "data.json 加载失败：" + err.message;
  });
})();
