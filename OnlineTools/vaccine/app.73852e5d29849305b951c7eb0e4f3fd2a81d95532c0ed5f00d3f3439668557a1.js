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
    doneMap: {},
    pendingDates: {}
  };

  var TODAY = { ms: 0, iso: "" };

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
        var rec = state.doneMap[k];
        if (!rec) return;
        var out = {};
        Object.keys(rec).forEach(function (id) {
          var mark = rec[id];
          if (!mark) return;
          var one = {};
          if (mark.date) one.date = mark.date;
          if (mark.skip) one.skip = true;
          if (one.date || one.skip) out[id] = one;
        });
        if (Object.keys(out).length) done[k] = out;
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

  function currentDone() {
    var key = doneKey();
    if (!state.doneMap[key]) state.doneMap[key] = {};
    return state.doneMap[key];
  }

  function getMark(id) {
    var rec = state.doneMap[doneKey()];
    return rec && rec[id] ? rec[id] : null;
  }

  function dropPending(id) {
    if (state.pendingDates[id]) delete state.pendingDates[id];
  }

  function markDone(id, dateISO) {
    currentDone()[id] = { date: dateISO || "" };
    dropPending(id);
    savePrefs();
  }

  function markSkip(id) {
    currentDone()[id] = { skip: true };
    dropPending(id);
    savePrefs();
  }

  function clearMark(id) {
    var key = doneKey();
    var rec = state.doneMap[key];
    if (rec) {
      delete rec[id];
      if (Object.keys(rec).length === 0) delete state.doneMap[key];
    }
    dropPending(id);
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

  function toISO(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + "-" + pad2(d.getUTCMonth() + 1) + "-" + pad2(d.getUTCDate());
  }

  function readMark(rec) {
    if (!rec || typeof rec !== "object") return null;
    if (rec.skip) return { skip: true, dateISO: "", dateMs: null };
    var dateISO = typeof rec.date === "string" ? rec.date : "";
    var dateMs = parseISO(dateISO);
    if (dateMs === null) dateISO = "";
    return { skip: false, dateISO: dateISO, dateMs: dateMs };
  }

  function buildItems(vaccines, birthMs, nowMs, doneRec) {
    var groups = {};
    vaccines.forEach(function (v) {
      (groups[v.name] = groups[v.name] || []).push(v);
    });

    var byId = {};

    Object.keys(groups).forEach(function (name) {
      var list = groups[name].slice().sort(function (a, b) { return a.dose - b.dose; });
      var prevBaseMs = null;
      var prevMonths = 0;
      var prevDays = 0;
      var hasPrev = false;

      list.forEach(function (v) {
        var ageMinMs = addAge(birthMs, v.minAgeMonths, v.minAgeDays);
        var maxMs = v.maxAgeMonths == null ? null : addAge(birthMs, v.maxAgeMonths, v.maxAgeDays);
        var catchUpMs = v.catchUpUntilMonths == null && v.catchUpUntilDays == null
          ? null
          : addAge(birthMs, v.catchUpUntilMonths, v.catchUpUntilDays);

        var minMs = ageMinMs;
        if (prevBaseMs !== null && hasPrev) {
          var monthsGap = Math.max(0, (v.minAgeMonths || 0) - prevMonths);
          var daysGap = (v.minAgeDays || 0) - prevDays;
          if (daysGap < 0) {
            if (monthsGap > 0) {
              monthsGap -= 1;
              daysGap += 30;
            } else {
              daysGap = 0;
            }
          }
          minMs = Math.max(ageMinMs, addAge(prevBaseMs, monthsGap, daysGap));
        }

        var mark = readMark(doneRec[v.id]);
        var status;
        if (mark && mark.skip) status = "skipped";
        else if (mark) status = "done";
        else if (nowMs < minMs) status = "upcoming";
        else if (maxMs === null || nowMs <= maxMs) status = "available";
        else if (catchUpMs !== null && nowMs > catchUpMs) status = "expired";
        else status = "overdue";

        byId[v.id] = Object.assign({}, v, {
          minMs: minMs,
          ageMinMs: ageMinMs,
          maxMs: maxMs,
          catchUpMs: catchUpMs,
          status: status,
          mark: mark,
          shifted: minMs > ageMinMs,
          nextItem: null
        });

        if (mark && mark.skip) prevBaseMs = null;
        else prevBaseMs = mark && mark.dateMs !== null ? mark.dateMs : minMs;
        prevMonths = v.minAgeMonths || 0;
        prevDays = v.minAgeDays || 0;
        hasPrev = true;
      });
    });

    Object.keys(groups).forEach(function (name) {
      var list = groups[name].slice().sort(function (a, b) { return a.dose - b.dose; });
      list.forEach(function (v, i) {
        if (list[i + 1]) byId[v.id].nextItem = byId[list[i + 1].id];
      });
    });

    return vaccines.map(function (v) { return byId[v.id]; });
  }

  function statusMeta(item, nowMs) {
    if (item.status === "done") {
      return {
        label: "已接种",
        cls: "done",
        detail: item.mark && item.mark.dateMs !== null
          ? "接种日期 " + formatDate(item.mark.dateMs)
          : "已标记完成，未记录接种日期"
      };
    }

    if (item.status === "skipped") {
      return { label: "已放弃", cls: "skip", detail: "已标记为不接种，可取消勾选恢复" };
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

  function actionsHTML(item) {
    var isDone = item.status === "done";
    var isSkip = item.status === "skipped";
    var dateVal = isDone && item.mark && item.mark.dateISO
      ? item.mark.dateISO
      : state.pendingDates[item.id] || TODAY.iso;
    var birthISO = els.birthday.value || "";

    return (
      '<div class="vac-actions">' +
        '<label class="vac-act done' + (isDone ? " on" : "") + '">' +
          '<input type="checkbox" class="vac-mark-done" data-vac-id="' + item.id + '"' +
            (isDone ? " checked" : "") + (isSkip ? " disabled" : "") + ">" +
          "<span>已接种</span>" +
        "</label>" +
        '<input type="date" class="vac-mark-date" data-vac-id="' + item.id + '" value="' + dateVal + '"' +
          (birthISO ? ' min="' + birthISO + '"' : "") + ' max="' + TODAY.iso + '"' +
          (isSkip ? " disabled" : "") + ">" +
        '<label class="vac-act skip' + (isSkip ? " on" : "") + '">' +
          '<input type="checkbox" class="vac-mark-skip" data-vac-id="' + item.id + '"' +
            (isSkip ? " checked" : "") + ">" +
          "<span>放弃接种</span>" +
        "</label>" +
      "</div>"
    );
  }

  function shiftHTML(item) {
    if (!item.shifted) return "";
    return '<p class="shift">上一剂已接种，本剂最早时间按上一剂实际接种日期顺延</p>';
  }

  function nextHTML(item) {
    if (item.status !== "done") return "";
    if (!item.nextItem) {
      return '<p class="next all">该疫苗全程接种已完成</p>';
    }
    var next = item.nextItem;
    var warn = "";
    if (next.status === "expired") {
      warn = "，已超过该剂的可接种年龄，可能无法补种";
    } else if (next.maxMs !== null && next.minMs > next.maxMs) {
      warn = "，已超过该剂建议最晚时间 " + formatDate(next.maxMs) + "，请尽快咨询接种门诊";
    }
    return (
      '<p class="next' + (warn ? " late" : "") + '">下一剂：第 ' + next.dose + " 剂 / 共 " + next.totalDoses +
        " 剂，最早 " + formatDate(next.minMs) + " 可接种" + warn + "</p>"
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
        shiftHTML(item) +
        '<p class="hint ' + meta.cls + '">' + meta.label + " · " + meta.detail + "</p>" +
        nextHTML(item) +
        (item.brands ? '<p class="brands"><em>厂家</em>' + item.brands + "</p>" : "") +
        (item.note ? '<p class="note">' + item.note + "</p>" : "") +
        actionsHTML(item) +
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
    TODAY.ms = now;
    TODAY.iso = toISO(now);

    if (state.birthMs === null) {
      showPlaceholder("请先选择宝宝生日");
      return;
    }
    if (state.birthMs > now) {
      showPlaceholder("生日不能晚于今天");
      return;
    }

    els.ageText.textContent = ageText(state.birthMs, now);

    var doneRec = state.doneMap[doneKey()] || {};
    var items = buildItems(region.vaccines, state.birthMs, now, doneRec);

    var filtered = items.filter(function (i) {
      var okCategory = state.category === "all" || i.category === state.category;
      return okCategory && matchesOrigin(i);
    });

    var available = filtered
      .filter(function (i) { return i.status === "available"; })
      .sort(byLatest);

    var doneItems = filtered
      .filter(function (i) { return i.status === "done"; })
      .sort(function (a, b) {
        if (a.mark && a.mark.dateMs !== null && b.mark && b.mark.dateMs !== null) {
          return b.mark.dateMs - a.mark.dateMs;
        }
        return a.minMs - b.minMs || a.name.localeCompare(b.name, "zh");
      });

    var skipped = filtered
      .filter(function (i) { return i.status === "skipped"; })
      .sort(function (a, b) { return a.minMs - b.minMs || a.name.localeCompare(b.name, "zh"); });

    var overdue = filtered
      .filter(function (i) { return i.status === "overdue"; })
      .sort(function (a, b) {
        if (a.catchUpMs !== null && b.catchUpMs !== null) return a.catchUpMs - b.catchUpMs;
        if (a.catchUpMs !== null) return -1;
        if (b.catchUpMs !== null) return 1;
        return a.maxMs - b.maxMs;
      });

    var expired = filtered
      .filter(function (i) { return i.status === "expired"; })
      .sort(function (a, b) { return a.maxMs - b.maxMs; });

    var upcoming = filtered
      .filter(function (i) {
        return i.status === "upcoming" && diffDays(now, i.minMs) <= 30;
      })
      .sort(function (a, b) { return a.minMs - b.minMs; });

    var rows = filtered.slice().sort(function (a, b) {
      return a.minMs - b.minMs || a.name.localeCompare(b.name, "zh");
    });

    els.summary.innerHTML =
      '<div class="stat"><span class="stat-num green">' + available.length + '</span><span class="stat-label">现在可接种</span></div>' +
      '<div class="stat"><span class="stat-num done">' + doneItems.length + '</span><span class="stat-label">已接种</span></div>' +
      '<div class="stat"><span class="stat-num skip">' + skipped.length + '</span><span class="stat-label">已放弃接种</span></div>' +
      '<div class="stat"><span class="stat-num red">' + overdue.length + '</span><span class="stat-label">已超期，仍可补种</span></div>' +
      '<div class="stat"><span class="stat-num gray">' + expired.length + '</span><span class="stat-label">已超期，不可补种</span></div>' +
      '<div class="stat"><span class="stat-num amber">' + upcoming.length + '</span><span class="stat-label">30 天内可接种</span></div>' +
      '<div class="stat"><span class="stat-num">' + filtered.length + '</span><span class="stat-label">疫苗剂次总数</span></div>';

    els.availableList.innerHTML = available.map(function (i) { return cardHTML(i, now); }).join("");
    els.availableEmpty.hidden = available.length > 0;
    els.availableCount.textContent = "（" + available.length + " 项）";

    var merged = overdue.concat(expired, doneItems, skipped);
    els.overdueList.innerHTML = merged.map(function (i) { return cardHTML(i, now); }).join("");
    els.overdueCount.textContent = "（" + merged.length + " 项）";
    els.overduePanel.hidden = merged.length === 0;
    els.overdueIntro.textContent = overdueIntroText(doneItems.length, skipped.length, overdue.length, expired.length);

    els.upcomingList.innerHTML = upcoming.map(function (i) { return cardHTML(i, now); }).join("");
    els.upcomingEmpty.hidden = upcoming.length > 0;
    els.upcomingCount.textContent = "（" + upcoming.length + " 项）";

    els.tableBody.innerHTML = rows.map(function (i) { return rowHTML(i, now); }).join("");
    els.tableEmpty.textContent = "没有符合条件的疫苗。";
    els.tableEmpty.hidden = rows.length > 0;
  }

  function overdueIntroText(doneCount, skipCount, overdueCount, expiredCount) {
    var parts = [];
    if (doneCount > 0) parts.push("已接种 " + doneCount + " 项");
    if (skipCount > 0) parts.push("已放弃 " + skipCount + " 项");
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
          var src = prefs.done[k];
          if (!src) return;
          var rec = {};
          if (Array.isArray(src)) {
            src.forEach(function (id) {
              if (typeof id === "string") rec[id] = { date: "" };
            });
          } else if (typeof src === "object") {
            Object.keys(src).forEach(function (id) {
              var mark = src[id];
              if (!mark || typeof mark !== "object") return;
              var one = {};
              if (typeof mark.date === "string" && mark.date) one.date = mark.date;
              if (mark.skip) one.skip = true;
              if (one.date || one.skip) rec[id] = one;
            });
          }
          if (Object.keys(rec).length) state.doneMap[k] = rec;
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
      state.pendingDates = {};
      savePrefs();
      render();
    });

    els.region.addEventListener("change", function () {
      state.regionKey = els.region.value;
      state.pendingDates = {};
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
        if (!input || !input.classList) return;
        var id = input.getAttribute("data-vac-id");
        if (!id) return;

        if (input.classList.contains("vac-mark-done")) {
          if (input.checked) {
            var row = input.closest ? input.closest(".vac-actions") : null;
            var dateEl = row ? row.querySelector(".vac-mark-date") : null;
            var dateISO = dateEl && dateEl.value ? dateEl.value : TODAY.iso;
            markDone(id, dateISO);
            if (els.overduePanel) els.overduePanel.open = true;
          } else {
            clearMark(id);
          }
          render();
          return;
        }

        if (input.classList.contains("vac-mark-skip")) {
          if (input.checked) {
            markSkip(id);
            if (els.overduePanel) els.overduePanel.open = true;
          } else {
            clearMark(id);
          }
          render();
          return;
        }

        if (input.classList.contains("vac-mark-date")) {
          if (!input.value) return;
          var mark = getMark(id);
          if (mark && !mark.skip) {
            markDone(id, input.value);
            render();
          } else {
            state.pendingDates[id] = input.value;
          }
        }
      });
    }

    render();
  }

  init();
})();