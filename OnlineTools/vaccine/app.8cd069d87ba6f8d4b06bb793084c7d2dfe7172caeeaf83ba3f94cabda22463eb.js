(function () {
  "use strict";

  var DAY = 86400000;
  var config = window.VACCINE_CONFIG;

  var els = {
    birthday: document.getElementById("birthday"),
    region: document.getElementById("region"),
    category: document.getElementById("category"),
    origin: document.getElementById("origin"),
    ageText: document.getElementById("ageText"),
    summary: document.getElementById("summary"),
    availableList: document.getElementById("availableList"),
    availableEmpty: document.getElementById("availableEmpty"),
    availableCount: document.getElementById("availableCount"),
    overduePanel: document.getElementById("overduePanel"),
    overdueIntro: document.getElementById("overdueIntro"),
    overdueList: document.getElementById("overdueList"),
    overdueCount: document.getElementById("overdueCount"),
    upcomingList: document.getElementById("upcomingList"),
    upcomingEmpty: document.getElementById("upcomingEmpty"),
    upcomingCount: document.getElementById("upcomingCount"),
    tableBody: document.getElementById("tableBody"),
    tableEmpty: document.getElementById("tableEmpty"),
    regionNote: document.getElementById("regionNote")
  };

  var state = {
    regionKey: config.defaultRegion,
    birthMs: null,
    category: "all",
    origin: "all",
    doneMap: {}
  };

  var STORAGE_KEY = "baby-vaccine-prefs";

  function loadPrefs() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var obj = JSON.parse(raw);
      return obj && typeof obj === "object" ? obj : null;
    } catch (e) {
      return null;
    }
  }

  function savePrefs() {
    try {
      var done = {};
      Object.keys(state.doneMap).forEach(function (k) {
        var ids = state.doneMap[k];
        if (ids && ids.length) done[k] = ids.slice();
      });
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        birthday: els.birthday.value,
        region: state.regionKey,
        category: state.category,
        origin: state.origin,
        done: done
      }));
    } catch (e) {
      return;
    }
  }

  function doneKey() {
    return (els.birthday.value || "") + "|" + state.regionKey;
  }

  function currentDoneIds() {
    var key = doneKey();
    if (!state.doneMap[key]) state.doneMap[key] = [];
    return state.doneMap[key];
  }

  function setDone(id, checked) {
    var key = doneKey();
    var ids = currentDoneIds();
    var idx = ids.indexOf(id);
    if (checked && idx === -1) ids.push(id);
    if (!checked && idx !== -1) ids.splice(idx, 1);
    if (ids.length === 0) delete state.doneMap[key];
    savePrefs();
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function todayMs() {
    var now = new Date();
    return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function parseISO(str) {
    if (!str) return null;
    var parts = str.split("-").map(Number);
    if (parts.length !== 3 || parts.some(function (n) { return Number.isNaN(n); })) {
      return null;
    }
    return Date.UTC(parts[0], parts[1] - 1, parts[2]);
  }

  function addMonths(ms, months) {
    var d = new Date(ms);
    var y = d.getUTCFullYear();
    var m = d.getUTCMonth();
    var day = d.getUTCDate();
    var target = new Date(Date.UTC(y, m + months, 1));
    var lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
    return Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), Math.min(day, lastDay));
  }

  function addAge(birthMs, months, days) {
    return addMonths(birthMs, months || 0) + (days || 0) * DAY;
  }

  function formatDate(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + "年" + (d.getUTCMonth() + 1) + "月" + d.getUTCDate() + "日";
  }

  function diffDays(fromMs, toMs) {
    return Math.round((toMs - fromMs) / DAY);
  }

  function ageText(birthMs, nowMs) {
    if (nowMs < birthMs) return "生日不能晚于今天";

    var days = diffDays(birthMs, nowMs);
    var b = new Date(birthMs);
    var t = new Date(nowMs);
    var years = t.getUTCFullYear() - b.getUTCFullYear();
    var months = t.getUTCMonth() - b.getUTCMonth();
    var day = t.getUTCDate() - b.getUTCDate();

    if (day < 0) {
      months -= 1;
      day += new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), 0)).getUTCDate();
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    if (years === 0 && months === 0) {
      return "出生 " + days + " 天";
    }

    var text = "";
    if (years > 0) text += years + " 岁 ";
    if (months > 0) text += months + " 个月 ";
    if (day > 0 && years === 0) text += day + " 天";

    return text.trim() + "（" + days + " 天）";
  }

  function evaluate(vaccine, birthMs, nowMs) {
    var minMs = addAge(birthMs, vaccine.minAgeMonths, vaccine.minAgeDays);
    var maxMs = vaccine.maxAgeMonths == null ? null : addAge(birthMs, vaccine.maxAgeMonths, vaccine.maxAgeDays);
    var catchUpMs = vaccine.catchUpUntilMonths == null && vaccine.catchUpUntilDays == null
      ? null
      : addAge(birthMs, vaccine.catchUpUntilMonths, vaccine.catchUpUntilDays);

    var status;
    if (nowMs < minMs) status = "upcoming";
    else if (maxMs === null || nowMs <= maxMs) status = "available";
    else if (catchUpMs !== null && nowMs > catchUpMs) status = "expired";
    else status = "overdue";

    return Object.assign({}, vaccine, { minMs: minMs, maxMs: maxMs, catchUpMs: catchUpMs, status: status });
  }

  function statusMeta(item, nowMs) {
    if (item.done) {
      return { label: "已接种", cls: "done", detail: "已标记完成，无需再安排" };
    }

    if (item.status === "available") {
      if (item.maxMs === null) {
        return { label: "现在可接种", cls: "green", detail: "没有最晚限制" };
      }
      var left = diffDays(nowMs, item.maxMs);
      return {
        label: "现在可接种",
        cls: "green",
        detail: left === 0 ? "今天是建议的最后一天" : "最晚还剩 " + left + " 天"
      };
    }

    if (item.status === "upcoming") {
      return {
        label: "未到时间",
        cls: "amber",
        detail: "还有 " + diffDays(nowMs, item.minMs) + " 天"
      };
    }

    if (item.status === "expired") {
      return {
        label: "不可补种",
        cls: "gray",
        detail: "已超过该疫苗可接种年龄"
      };
    }

    return {
      label: "已超建议时间",
      cls: "red",
      detail: item.catchUpMs === null
        ? "仍可补种，请咨询接种门诊"
        : "仍可补种至 " + formatDate(item.catchUpMs)
    };
  }

  function categoryLabel(category) {
    return category === "free" ? "免费" : "自费";
  }

  function originMeta(origin) {
    if (origin === "imported") return { label: "进口", cls: "imported" };
    if (origin === "optional") return { label: "国产/进口", cls: "optional" };
    if (origin === "domestic") return { label: "国产", cls: "domestic" };
    return { label: "未标注", cls: "unknown" };
  }

  function matchesOrigin(item) {
    if (state.origin === "all") return true;
    return (item.origin || "unknown") === state.origin;
  }

  function doseText(item, compact) {
    if (item.totalDoses === 1) return "共 1 剂";
    return compact
      ? "第 " + item.dose + " / " + item.totalDoses + " 剂"
      : "第 " + item.dose + " 剂 / 共 " + item.totalDoses + " 剂";
  }

  function canToggle(item) {
    return item.done || item.status === "available" || item.status === "overdue";
  }

  function checkHTML(item) {
    if (!canToggle(item)) return "";
    return (
      '<label class="vac-check' + (item.done ? " on" : "") + '">' +
        '<input type="checkbox" class="vac-check-input" data-vac-id="' + item.id + '"' + (item.done ? " checked" : "") + ">" +
        "<span>" + (item.done ? "已接种（取消勾选可撤销）" : "标记为已接种") + "</span>" +
      "</label>"
    );
  }

  function cardHTML(item, nowMs) {
    var meta = statusMeta(item, nowMs);
    var om = originMeta(item.origin);
    return (
      '<article class="vac-card ' + meta.cls + '">' +
        '<div class="vac-top">' +
          "<h3>" + item.name + "</h3>" +
          '<div class="badges">' +
            '<span class="badge ' + item.category + '">' + categoryLabel(item.category) + "</span>" +
            '<span class="badge origin ' + om.cls + '">' + om.label + "</span>" +
          "</div>" +
        "</div>" +
        '<p class="dose">' + doseText(item, false) + "</p>" +
        '<div class="dates">' +
          "<span><em>最早</em>" + formatDate(item.minMs) + "</span>" +
          "<span><em>最晚</em>" + (item.maxMs === null ? "不限" : formatDate(item.maxMs)) + "</span>" +
          (item.catchUpMs === null
            ? ""
            : "<span><em>可补种至</em>" + formatDate(item.catchUpMs) + "</span>") +
        "</div>" +
        '<p class="hint ' + meta.cls + '">' + meta.label + " · " + meta.detail + "</p>" +
        (item.brands ? '<p class="brands"><em>厂家</em>' + item.brands + "</p>" : "") +
        (item.note ? '<p class="note">' + item.note + "</p>" : "") +
        checkHTML(item) +
      "</article>"
    );
  }

  function rowHTML(item, nowMs) {
    var meta = statusMeta(item, nowMs);
    var om = originMeta(item.origin);
    return (
      "<tr>" +
        '<td class="cell-name">' + item.name + "</td>" +
        "<td>" + doseText(item, true) + "</td>" +
        '<td><span class="badge ' + item.category + '">' + categoryLabel(item.category) + "</span></td>" +
        '<td><span class="badge origin ' + om.cls + '">' + om.label + "</span></td>" +
        "<td>" + formatDate(item.minMs) + "</td>" +
        "<td>" + (item.maxMs === null ? "不限" : formatDate(item.maxMs)) + "</td>" +
        "<td>" + (item.catchUpMs === null ? "—" : formatDate(item.catchUpMs)) + "</td>" +
        '<td><span class="status ' + meta.cls + '">' + meta.label + "</span><small>" + meta.detail + "</small></td>" +
        '<td class="cell-note">' + (item.brands ? "<b>厂家：</b>" + item.brands + "<br>" : "") + (item.note || "—") + "</td>" +
      "</tr>"
    );
  }

  function byLatest(a, b) {
    if (a.maxMs === null && b.maxMs === null) return a.minMs - b.minMs;
    if (a.maxMs === null) return 1;
    if (b.maxMs === null) return -1;
    return a.maxMs - b.maxMs;
  }

  function showPlaceholder(message) {
    els.ageText.textContent = message;
    els.summary.innerHTML = "";
    els.availableList.innerHTML = "";
    els.overdueList.innerHTML = "";
    els.upcomingList.innerHTML = "";
    els.tableBody.innerHTML = "";
    els.availableCount.textContent = "";
    els.overdueCount.textContent = "";
    els.overdueIntro.textContent = "";
    els.upcomingCount.textContent = "";
    els.availableEmpty.hidden = true;
    els.upcomingEmpty.hidden = true;
    els.overduePanel.hidden = true;
    els.tableEmpty.textContent = message;
    els.tableEmpty.hidden = false;
  }

  function render() {
    var region = config.regions[state.regionKey];
    els.regionNote.textContent =
      "数据来源：" + region.name + " · " + region.dataVersion + "。" + region.note;

    var now = todayMs();

    if (state.birthMs === null) {
      showPlaceholder("请先选择宝宝生日");
      return;
    }
    if (state.birthMs > now) {
      showPlaceholder("生日不能晚于今天");
      return;
    }

    els.ageText.textContent = ageText(state.birthMs, now);

    var doneIds = currentDoneIds();
    var items = region.vaccines.map(function (v) {
      var item = evaluate(v, state.birthMs, now);
      item.done = doneIds.indexOf(item.id) !== -1;
      return item;
    });

    var filtered = items.filter(function (i) {
      var okCategory = state.category === "all" || i.category === state.category;
      return okCategory && matchesOrigin(i);
    });

    var available = filtered
      .filter(function (i) { return i.status === "available" && !i.done; })
      .sort(byLatest);

    var doneItems = filtered
      .filter(function (i) { return i.done; })
      .sort(function (a, b) {
        return a.minMs - b.minMs || a.name.localeCompare(b.name, "zh");
      });

    var overdue = filtered
      .filter(function (i) { return i.status === "overdue" && !i.done; })
      .sort(function (a, b) {
        if (a.catchUpMs !== null && b.catchUpMs !== null) return a.catchUpMs - b.catchUpMs;
        if (a.catchUpMs !== null) return -1;
        if (b.catchUpMs !== null) return 1;
        return a.maxMs - b.maxMs;
      });

    var expired = filtered
      .filter(function (i) { return i.status === "expired" && !i.done; })
      .sort(function (a, b) { return a.maxMs - b.maxMs; });

    var upcoming = filtered
      .filter(function (i) {
        return !i.done && i.status === "upcoming" && diffDays(now, i.minMs) <= 30;
      })
      .sort(function (a, b) { return a.minMs - b.minMs; });

    var rows = filtered.slice().sort(function (a, b) {
      return a.minMs - b.minMs || a.name.localeCompare(b.name, "zh");
    });

    els.summary.innerHTML =
      '<div class="stat"><span class="stat-num green">' + available.length + '</span><span class="stat-label">现在可接种</span></div>' +
      '<div class="stat"><span class="stat-num done">' + doneItems.length + '</span><span class="stat-label">已接种</span></div>' +
      '<div class="stat"><span class="stat-num red">' + overdue.length + '</span><span class="stat-label">已超期，仍可补种</span></div>' +
      '<div class="stat"><span class="stat-num gray">' + expired.length + '</span><span class="stat-label">已超期，不可补种</span></div>' +
      '<div class="stat"><span class="stat-num amber">' + upcoming.length + '</span><span class="stat-label">30 天内可接种</span></div>' +
      '<div class="stat"><span class="stat-num">' + filtered.length + '</span><span class="stat-label">疫苗剂次总数</span></div>';

    els.availableList.innerHTML = available.map(function (i) { return cardHTML(i, now); }).join("");
    els.availableEmpty.hidden = available.length > 0;
    els.availableCount.textContent = "（" + available.length + " 项）";

    var merged = overdue.concat(expired, doneItems);
    els.overdueList.innerHTML = merged.map(function (i) { return cardHTML(i, now); }).join("");
    els.overdueCount.textContent = "（" + merged.length + " 项）";
    els.overduePanel.hidden = merged.length === 0;
    els.overdueIntro.textContent = overdueIntroText(doneItems.length, overdue.length, expired.length);

    els.upcomingList.innerHTML = upcoming.map(function (i) { return cardHTML(i, now); }).join("");
    els.upcomingEmpty.hidden = upcoming.length > 0;
    els.upcomingCount.textContent = "（" + upcoming.length + " 项）";

    els.tableBody.innerHTML = rows.map(function (i) { return rowHTML(i, now); }).join("");
    els.tableEmpty.textContent = "没有符合条件的疫苗。";
    els.tableEmpty.hidden = rows.length > 0;
  }

  function overdueIntroText(doneCount, overdueCount, expiredCount) {
    var parts = [];
    if (doneCount > 0) parts.push("已完成 " + doneCount + " 项接种");
    if (overdueCount > 0) parts.push(overdueCount + " 项已超过建议接种时间，仍可补种");
    if (expiredCount > 0) parts.push(expiredCount + " 项已超过该疫苗的可接种年龄，无法补种");
    if (parts.length === 0) return "";
    var text = parts.join("；") + "。";
    if (overdueCount > 0) text += "补种方案请以接种门诊意见为准。";
    return text;
  }

  function init() {
    var keys = Object.keys(config.regions);
    els.region.innerHTML = keys
      .map(function (k) {
        return '<option value="' + k + '">' + config.regions[k].name + "</option>";
      })
      .join("");

    if (!config.regions[state.regionKey]) state.regionKey = keys[0];

    var now = new Date();
    var todayISO = now.getFullYear() + "-" + pad2(now.getMonth() + 1) + "-" + pad2(now.getDate());
    els.birthday.max = todayISO;

    var prefs = loadPrefs();
    if (prefs) {
      if (prefs.region && config.regions[prefs.region]) state.regionKey = prefs.region;
      if (prefs.category === "all" || prefs.category === "free" || prefs.category === "paid") {
        state.category = prefs.category;
      }
      if (prefs.origin === "all" || prefs.origin === "domestic" || prefs.origin === "imported" || prefs.origin === "optional") {
        state.origin = prefs.origin;
      }
      if (prefs.done && typeof prefs.done === "object") {
        Object.keys(prefs.done).forEach(function (k) {
          var ids = prefs.done[k];
          if (!Array.isArray(ids)) return;
          state.doneMap[k] = ids.filter(function (id) { return typeof id === "string"; });
        });
      }
    }

    els.region.value = state.regionKey;
    els.category.value = state.category;
    els.origin.value = state.origin;

    var savedBirthMs = prefs ? parseISO(prefs.birthday) : null;
    if (savedBirthMs !== null && savedBirthMs <= todayMs()) {
      els.birthday.value = prefs.birthday;
      state.birthMs = savedBirthMs;
    } else {
      els.birthday.value = todayISO;
      state.birthMs = parseISO(todayISO);
    }

    els.birthday.addEventListener("change", function () {
      state.birthMs = parseISO(els.birthday.value);
      savePrefs();
      render();
    });

    els.region.addEventListener("change", function () {
      state.regionKey = els.region.value;
      savePrefs();
      render();
    });

    els.category.addEventListener("change", function () {
      state.category = els.category.value;
      savePrefs();
      render();
    });

    els.origin.addEventListener("change", function () {
      state.origin = els.origin.value;
      savePrefs();
      render();
    });

    var root = document.querySelector(".vaccine-tool");
    if (root) {
      root.addEventListener("change", function (e) {
        var input = e.target;
        if (!input || !input.classList || !input.classList.contains("vac-check-input")) return;
        var id = input.getAttribute("data-vac-id");
        if (!id) return;
        setDone(id, input.checked);
        render();
      });
    }

    render();
  }

  init();
})();