(() => {
  "use strict";

  const weekDays = ["日", "一", "二", "三", "四", "五", "六"];
  const dateText = new Intl.DateTimeFormat("zh-CN", { dateStyle: "full" });
  const timeText = new Intl.DateTimeFormat("zh-CN", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const paths = {
    calendar: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3.5v4m8-4v4M3.5 10h17"/>',
    prev: '<path d="m15 6-6 6 6 6"/>',
    next: '<path d="m9 6 6 6-6 6"/>',
    history: '<path d="M8 5H5v3m0-1a9 9 0 1 1-1 8m8-8v5l3 2"/>',
  };

  function icon(name) {
    return '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
  }

  function offsetDate(date, amount) {
    const shifted = new Date(date);
    shifted.setDate(shifted.getDate() + amount);
    return shifted;
  }

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  window.mountQingheAnalysis = function mountQingheAnalysis(container) {
    const records = window.MedAxisRecords;
    const dateKey = (date) => records.localDateKey(date);
    const currentDate = () => new Date();
    const root = make("section", "qh-analysis");
    root.setAttribute("aria-labelledby", "qh-analysis-title");
    root.innerHTML =
      '<header class="qh-analysis-head">' +
        '<button class="qh-analysis-control" type="button" data-date-picker aria-label="打开日历选择日期" aria-expanded="false" aria-controls="qh-analysis-picker">' + icon("calendar") + '</button>' +
        '<h1 id="qh-analysis-title">健康分析</h1>' +
        '<button class="qh-analysis-control qh-analysis-today" type="button" data-today>今天</button>' +
      '</header>' +
      '<form class="qh-analysis-picker" id="qh-analysis-picker" hidden>' +
        '<label for="qh-analysis-date">选择日期</label>' +
        '<input id="qh-analysis-date" name="date" type="date" required>' +
        '<button type="submit">查看</button>' +
      '</form>' +
      '<section class="qh-analysis-dates" aria-label="按日期查看健康记录">' +
        '<div class="qh-analysis-strip" role="group" aria-label="日期，可左右滑动"></div>' +
        '<div class="qh-analysis-date-bar">' +
          '<button class="qh-analysis-control qh-analysis-step" type="button" data-step="-1" aria-label="前一天">' + icon("prev") + '</button>' +
          '<time class="qh-analysis-selected-date" aria-live="polite"></time>' +
          '<button class="qh-analysis-control qh-analysis-step" type="button" data-step="1" aria-label="后一天">' + icon("next") + '</button>' +
        '</div>' +
      '</section>' +
      '<section class="qh-analysis-card qh-analysis-records" aria-labelledby="qh-analysis-records">' +
        '<div class="qh-analysis-card-head">' +
          '<span class="qh-analysis-card-icon">' + icon("history") + '</span>' +
          '<div><h2 id="qh-analysis-records">不适记录</h2><p>来自你在此浏览器保存的记录</p></div>' +
          '<span class="qh-analysis-count"></span>' +
        '</div>' +
        '<div class="qh-analysis-record-content"></div>' +
        '<p class="qh-analysis-feedback" role="status" hidden></p>' +
      '</section>' +
      '<section class="qh-analysis-card" aria-labelledby="qh-analysis-device-title">' +
        '<h2 id="qh-analysis-device-title">设备测量</h2>' +
        '<p class="qh-analysis-device-note">该日期没有设备测量数据。</p>' +
        '<dl class="qh-analysis-device-grid">' +
          '<div><dt>平均心率</dt><dd>暂无数据</dd></div>' +
          '<div><dt>心率变异性</dt><dd>暂无数据</dd></div>' +
          '<div><dt>压力水平</dt><dd>暂无数据</dd></div>' +
          '<div><dt>肩颈姿态</dt><dd>暂无数据</dd></div>' +
        '</dl>' +
      '</section>';

    container.append(root);
    const strip = root.querySelector(".qh-analysis-strip");
    const picker = root.querySelector(".qh-analysis-picker");
    const pickerButton = root.querySelector("[data-date-picker]");
    const dateInput = root.querySelector("#qh-analysis-date");
    const displayedDate = root.querySelector(".qh-analysis-selected-date");
    const count = root.querySelector(".qh-analysis-count");
    const content = root.querySelector(".qh-analysis-record-content");
    const feedback = root.querySelector(".qh-analysis-feedback");
    const listeners = new AbortController();
    const on = (target, type, fn, options) => target.addEventListener(type, fn, { ...options, signal: listeners.signal });
    let dates = [];
    let selected = currentDate();
    let selectedIndex = 60;
    let finishScrolling;
    let drag;
    let suppressClick = false;
    const center = (node) => node.offsetLeft + (node.offsetWidth - strip.clientWidth) / 2;

    function readRecords() {
      const entries = records.forDate(dateKey(selected));
      feedback.hidden = true;
      count.textContent = entries.length ? entries.length + " 条" : "";
      if (!entries.length) {
        const empty = make("p", "qh-analysis-empty", "这一天还没有保存的不适记录。");
        content.replaceChildren(empty);
        return;
      }
      const list = make("ul", "qh-analysis-record-list");
      for (const record of entries) {
        const row = make("li", "qh-analysis-record");
        const text = make("div", "qh-analysis-record-text");
        text.append(make("strong", "", record.part));
        const details = [record.range, record.rangeDescription].filter(Boolean);
        if (record.recordedAt) {
          const date = new Date(record.recordedAt);
          if (!Number.isNaN(date.getTime())) {
            details.unshift(timeText.format(date));
          }
        }
        text.append(make("span", "", details.join(" · ")));
        row.append(text, make("span", "qh-analysis-score", "疼痛 " + record.score + " 分"));
        const remove = make("button", "qh-analysis-remove", "删除");
        remove.type = "button";
        remove.setAttribute("aria-label", "删除这条" + record.part + "不适记录");
        remove.addEventListener("click", () => {
          if (!window.confirm("删除这条不适记录？删除后无法恢复。")) return;
          if (!records.remove(record.id)) {
            feedback.textContent = "暂时无法删除这条记录，请重试。";
            feedback.hidden = false;
            return;
          }
          readRecords();
          feedback.textContent = "已删除该条不适记录。";
          feedback.hidden = false;
          (content.querySelector("button") || pickerButton).focus({ preventScroll: true });
        });
        row.append(remove);
        list.append(row);
      }
      content.replaceChildren(list);
    }

    function fillStrip(day) {
      const today = dateKey(currentDate());
      dates = Array.from({ length: 121 }, (_, index) => offsetDate(day, index - 60));
      const fragment = document.createDocumentFragment();
      for (const date of dates) {
        const item = make("button", "qh-analysis-day");
        item.type = "button";
        item.dataset.date = dateKey(date);
        item.tabIndex = -1;
        item.setAttribute("aria-label", dateText.format(date));
        item.append(
          make("span", "qh-analysis-day-num", String(date.getDate())),
          make("span", "qh-analysis-weekday", item.dataset.date === today ? "今天" : "周" + weekDays[date.getDay()])
        );
        fragment.append(item);
      }
      strip.replaceChildren(fragment);
    }

    function select(day, { align = true, focus = false } = {}) {
      const key = dateKey(day);
      let index = dates.findIndex((date) => dateKey(date) === key);
      const previous = strip.children[selectedIndex];
      if (previous) {
        previous.removeAttribute("aria-current");
        previous.tabIndex = -1;
      }
      if (index < 4 || index > dates.length - 5) {
        fillStrip(day);
        index = 60;
        align = true;
      }
      selected = day;
      selectedIndex = index;
      const active = strip.children[index];
      active.setAttribute("aria-current", "date");
      active.tabIndex = 0;
      if (align) strip.scrollLeft = center(active);
      if (focus) active.focus({ preventScroll: true });
      displayedDate.dateTime = key;
      displayedDate.textContent = dateText.format(selected);
      dateInput.value = key;
      readRecords();
    }

    function selectFromScroll(align = false) {
      let closest = selectedIndex;
      let distance = Math.abs(center(strip.children[closest]) - strip.scrollLeft);
      for (let i = 0; i < dates.length; i++) {
        const diff = Math.abs(center(strip.children[i]) - strip.scrollLeft);
        if (diff < distance) {
          closest = i;
          distance = diff;
        }
      }
      if (closest !== selectedIndex) select(dates[closest], { align });
      else if (align) strip.scrollLeft = center(strip.children[closest]);
    }

    function togglePicker(open) {
      picker.hidden = !open;
      pickerButton.setAttribute("aria-expanded", String(open));
      if (open) {
        dateInput.value = dateKey(selected);
        dateInput.focus({ preventScroll: true });
        try { dateInput.showPicker?.(); } catch { /* The date field is still available. */ }
      }
    }

    function chooseInputDate() {
      const day = dateInput.valueAsDate;
      if (!day) return;
      const local = new Date(0);
      local.setHours(12, 0, 0, 0);
      local.setFullYear(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate());
      select(local);
    }

    on(pickerButton, "click", () => togglePicker(picker.hidden));
    on(dateInput, "change", chooseInputDate);
    on(picker, "submit", (event) => {
      event.preventDefault();
      chooseInputDate();
      togglePicker(false);
      pickerButton.focus();
    });
    on(picker, "keydown", (event) => {
      if (event.key !== "Escape") return;
      togglePicker(false);
      pickerButton.focus();
    });
    on(root.querySelector("[data-today]"), "click", () => select(currentDate()));
    root.querySelectorAll("[data-step]").forEach((button) => {
      on(button, "click", () => select(offsetDate(selected, Number(button.dataset.step))));
    });
    on(strip, "click", (event) => {
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      const button = event.target.closest("[data-date]");
      if (!button) return;
      const index = Array.prototype.indexOf.call(strip.children, button);
      if (index >= 0) select(dates[index], { focus: true });
    });
    on(strip, "keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      select(offsetDate(selected, event.key === "ArrowLeft" ? -1 : 1), { focus: true });
    });
    on(strip, "scroll", () => {
      clearTimeout(finishScrolling);
      if (!drag?.moved) finishScrolling = setTimeout(selectFromScroll, 130);
    }, { passive: true });

    // Native touch scrolling and trackpad gestures use horizontal scroll snapping.
    // A mouse can drag the strip directly, while Shift + wheel works without dragging.
    on(strip, "wheel", (event) => {
      if (!event.shiftKey || event.deltaX || !event.deltaY) return;
      event.preventDefault();
      const distance = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? strip.clientWidth : 1);
      strip.scrollLeft += distance;
    }, { passive: false });
    on(strip, "pointerdown", (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      suppressClick = false;
      drag = { x: event.clientX, left: strip.scrollLeft, id: event.pointerId, moved: false };
    });
    on(strip, "pointermove", (event) => {
      if (!drag || drag.id !== event.pointerId || !(event.buttons & 1)) return;
      const delta = event.clientX - drag.x;
      if (!drag.moved && Math.abs(delta) < 6) return;
      if (!drag.moved) {
        drag.moved = true;
        strip.setPointerCapture(event.pointerId);
        strip.classList.add("is-dragging");
      }
      strip.scrollLeft = drag.left - delta;
    });
    function endDrag(event) {
      if (!drag || drag.id !== event.pointerId) return;
      const moved = drag.moved;
      drag = null;
      if (!moved) return;
      suppressClick = true;
      selectFromScroll(true);
      strip.classList.remove("is-dragging");
      if (strip.hasPointerCapture(event.pointerId)) strip.releasePointerCapture(event.pointerId);
    }
    on(strip, "pointerup", endDrag);
    on(strip, "pointercancel", endDrag);
    on(strip, "pointerleave", (event) => {
      if (!drag?.moved) endDrag(event);
    });

    select(selected);
    const resize = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
      strip.scrollLeft = center(strip.children[selectedIndex]);
    }) : null;
    resize?.observe(strip);
    on(window, "storage", readRecords);
    return () => {
      listeners.abort();
      resize?.disconnect();
      clearTimeout(finishScrolling);
      root.remove();
    };
  };
})();
