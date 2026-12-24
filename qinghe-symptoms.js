(() => {
  const parts = [
    { name: "头", labelX: 9, labelY: 17, pointX: 157, pointY: 134 },
    { name: "眼睛", labelX: 9, labelY: 26.5, pointX: 198, pointY: 211 },
    { name: "肩周", labelX: 9, labelY: 39.4, pointX: 145, pointY: 422 },
    { name: "腹", labelX: 9, labelY: 48.4, pointX: 234, pointY: 532 },
    { name: "背", labelX: 91, labelY: 38.9, pointX: 346, pointY: 456 },
    { name: "腰", labelX: 91, labelY: 54.3, pointX: 318, pointY: 599 },
    { name: "腿", labelX: 91, labelY: 77.8, pointX: 315, pointY: 860 },
    { name: "脚", labelX: 91, labelY: 95.0, pointX: 338, pointY: 1017 }
  ];
  const mapWidth = 760;
  const mapHeight = 1105;
  const mascotLeft = 130;

  function partLine(part) {
    const x = part.labelX * mapWidth / 100;
    const y = part.labelY * mapHeight / 100;
    const endX = mascotLeft + part.pointX;
    const dx = endX - x;
    return `M${x} ${y}C${x + dx * .47} ${y} ${x + dx * .72} ${part.pointY} ${endX} ${part.pointY}`;
  }

  const ranges = [
    ["点状", "针尖大小", 17],
    ["局部", "硬币大小", 25],
    ["片状", "手掌大小", 36],
    ["扩散", "向外放射", 50]
  ];

  const paths = {
    back: '<path d="m14 6-6 6 6 6"/>',
    upRight: '<path d="M6 18 18 6M8 6h10v10"/>',
    right: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    chat: '<path d="M20 11.5a8 8 0 0 1-8.4 8A9 9 0 0 1 8 18.6L4 20l1.5-3.9A8 8 0 1 1 20 11.5Z"/><circle cx="8.6" cy="11.7" r=".9" fill="currentColor" stroke="none"/><circle cx="12" cy="11.7" r=".9" fill="currentColor" stroke="none"/><circle cx="15.4" cy="11.7" r=".9" fill="currentColor" stroke="none"/>',
    area: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.2" opacity=".8"/><circle cx="12" cy="12" r="9" stroke-dasharray="1.3 3.3" opacity=".55"/>',
    measure: '<path d="M12 20C6 16.5 3.5 13 3.5 9.2a4.5 4.5 0 0 1 8.5-2 4.5 4.5 0 0 1 8.5 2c0 3.8-2.5 7.3-8.5 10.8Z"/><path d="M4.5 11.5h4l1.6-3 3.1 5.9 1.4-2.9h4.9"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="10" rx="2.4"/><path d="M8 10.5V8a4 4 0 1 1 8 0v2.5m-4 4v2"/>',
    bluetooth: '<path d="M12 3v18l5-4.7-10-8.6m5-4.7 5 4.7-10 8.6"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    spark: '<path d="M11 2.8c1.5 5 3.5 7 8.5 8.5-5 1.5-7 3.5-8.5 8.5-1.5-5-3.5-7-8.5-8.5C7.5 9.8 9.5 7.8 11 2.8ZM19 2v4m-2-2h4" fill="currentColor" stroke-width="1"/>'
  };

  const icon = name => '<svg class="qh-symptom-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
  const leaf = '<svg class="qh-symptom-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 19c-5.3.8-8-2.6-8.8-7.5 5.1-.1 8 2.3 8.8 7.5Zm0 0C11.6 12.4 15 6.7 21 4c.3 7.2-3.2 12.2-9 15Z"/></svg>';

  const scoreLabel = score => score === 0 ? "无痛" : score <= 3 ? "轻微疼痛" : score <= 5 ? "中等疼痛" : score <= 7 ? "明显疼痛" : "重度疼痛";
  const getPart = value => parts.find(part => part.name === value) || parts[2];
  const getRange = value => ranges.find(range => range[0] === value) || ranges[2];
  const getScore = value => Number.isInteger(value) && value >= 0 && value <= 10 ? value : 6;

  function renderBody(container, navigate, symptom) {
    const active = getPart(symptom.part).name;
    const bodyLines = parts.map(part => '<path d="' + partLine(part) + '" class="' + (part.name === active ? "is-current" : "") + '"/>').join("");
    const labels = parts.map((part, index) =>
      '<span class="qh-body-part' + (part.name === active ? ' is-current' : '') + '" style="--label-x:' + part.labelX + '%;--label-y:' + part.labelY + '%;--point-x:' + ((mascotLeft + part.pointX) * 100 / mapWidth) + '%;--point-y:' + (part.pointY * 100 / mapHeight) + '%">' +
        '<button type="button" class="qh-body-label" data-qh-part="' + index + '"><i aria-hidden="true"></i>' + part.name + '</button>' +
        '<span class="qh-body-point" data-qh-part="' + index + '" aria-hidden="true"></span>' +
      '</span>'
    ).join("");

    container.innerHTML =
      '<section class="qh-symptoms qh-body-screen" aria-labelledby="qh-body-title">' +
        '<div class="qh-body-brand"><span class="qh-body-mark">' + leaf + '</span><strong>MedAxis</strong><span class="qh-body-brand-note">小禾健康</span></div>' +
        '<header class="qh-body-intro"><h1 id="qh-body-title">你哪里<em>不舒服</em>？</h1><p>轻触身体的任一部位，告诉小禾你的感受</p></header>' +
        '<div class="qh-body-map" role="group" aria-label="选择不适部位">' +
          '<img class="qh-body-mascot" src="./qinghe-mascot.svg" alt="" draggable="false">' +
          '<svg class="qh-body-lines" viewBox="0 0 760 1105" aria-hidden="true">' + bodyLines + '</svg>' +
          labels +
        '</div>' +
        '<button class="qh-body-talk" type="button" data-qh-chat aria-label="直接告诉小禾，和小禾聊聊">' +
          '<span class="qh-talk-icon">' + icon("chat") + '</span><span><small>说不清楚也没关系</small><strong>直接告诉小禾</strong></span><span class="qh-talk-arrow">' + icon("upRight") + '</span>' +
        '</button>' +
      '</section>';

    container.querySelectorAll("[data-qh-part]").forEach(target => {
      target.addEventListener("click", () => {
        const part = parts[Number(target.dataset.qhPart)];
        if (symptom.part !== part.name) {
          Object.assign(symptom, { part: part.name, range: "片状", rangeDescription: "手掌大小", score: 6, saved: false });
        }
        navigate("symptom-detail");
      });
    });
    container.querySelector("[data-qh-chat]").addEventListener("click", () => navigate("chat"));
  }

  function renderDetails(container, navigate, symptom) {
    const part = getPart(symptom.part);
    const range = getRange(symptom.range);
    const initialScore = getScore(symptom.score);
    Object.assign(symptom, { part: part.name, range: range[0], rangeDescription: range[1], score: initialScore });
    const rangeChoices = ranges.map((option, index) =>
      '<label class="qh-range-choice"><input type="radio" name="qh-pain-range" value="' + index + '"' + (option === range ? ' checked' : '') + '>' +
      '<span class="qh-range-option"><strong>' + option[0] + '</strong><span>' + option[1] + '</span></span></label>'
    ).join("");
    const ticks = Array.from({ length: 11 }, (_, i) => '<span' + (i === initialScore ? ' class="is-current"' : '') + '>' + i + '</span>').join("");
    // The preview circle renders the 500×1105 mascot image at 80% width (left
    // 10%, top --preview-top), so a part point maps to x = 10 + pointX * .16 and
    // y = previewTop + pointY * .16 (percent of the circle). Lower-body points
    // would fall below the circle, so shift the image up just enough to keep the
    // marker visible without exposing empty space under the image.
    const previewTop = Math.round(Math.max(-76.8, Math.min(2, 72 - part.pointY * .16)) * 100) / 100;
    const previewX = Math.round((10 + part.pointX * .16) * 100) / 100;
    const previewY = Math.round((previewTop + part.pointY * .16) * 100) / 100;

    container.innerHTML =
      '<section class="qh-symptoms qh-details-screen" aria-labelledby="qh-detail-title">' +
        '<header class="qh-details-top"><button class="qh-symptom-back" type="button" data-qh-back aria-label="返回部位选择">' + icon("back") + '</button>' +
        '<span>添加不适详情</span><span class="qh-detail-progress" aria-hidden="true"><i></i><i></i></span></header>' +
        '<div class="qh-details-intro"><span class="qh-detail-selection"><i aria-hidden="true"></i>已选择 · ' + part.name + '</span>' +
        '<h1 id="qh-detail-title">把不适，说得再具体一点</h1><p>只需补充两项，小禾会慢慢听你说</p></div>' +
        '<form class="qh-details-form">' +
          '<section class="qh-detail-card qh-range-card" aria-labelledby="qh-range-title">' +
            '<header class="qh-card-head"><span class="qh-card-icon">' + icon("area") + '</span><div><h2 id="qh-range-title">疼痛范围</h2><p>不适覆盖了多大一片？</p></div>' +
            '<output class="qh-card-pill" data-qh-range>' + range[0] + ' · ' + range[1] + '</output></header>' +
            '<div class="qh-range-content">' +
              '<div class="qh-range-preview" aria-hidden="true" style="--preview-x:' + previewX + '%;--preview-y:' + previewY + '%;--preview-top:' + previewTop + '%;--preview-size:' + range[2] + '%"><img src="./qinghe-mascot.svg" alt=""><i></i></div>' +
              '<div class="qh-range-options" role="group" aria-labelledby="qh-range-title">' + rangeChoices + '</div>' +
            '</div>' +
          '</section>' +
          '<section class="qh-detail-card qh-score-card" aria-labelledby="qh-score-title">' +
            '<header class="qh-card-head"><span class="qh-card-icon">' + icon("measure") + '</span><div><h2 id="qh-score-title">疼痛测量</h2><p>此刻的疼痛有多明显？</p></div><span class="qh-card-pill">0–10 自评</span></header>' +
            '<div class="qh-score-display"><div class="qh-score-number" aria-hidden="true"><span data-qh-score>' + initialScore + '</span><small> / 10</small></div>' +
            '<div class="qh-score-summary"><strong data-qh-score-label>' + scoreLabel(initialScore) + '</strong><span>记录此刻最接近的感受</span></div></div>' +
            '<label class="qh-score-slider"><span class="qh-visually-hidden">疼痛程度（0 到 10 分）</span><input type="range" min="0" max="10" step="1" value="' + initialScore + '" aria-valuetext="' + initialScore + ' 分，' + scoreLabel(initialScore) + '"></label>' +
            '<div class="qh-score-ticks" aria-hidden="true">' + ticks + '</div><div class="qh-score-limits" aria-hidden="true"><span>无痛</span><span>剧痛难忍</span></div>' +
          '</section>' +
          '<p class="qh-detail-note">' + icon("lock") + '保存后可在此浏览器的健康分析中按日期查看或删除</p>' +
          '<p class="qh-detail-note" data-qh-save-error role="status" hidden></p>' +
          '<div class="qh-detail-actions"><button type="button" class="qh-detail-device" data-qh-device>' + icon("bluetooth") + '<span>连接颈部姿态监测设备</span>' + icon("chevron") + '</button>' +
          '<button type="submit" class="qh-detail-save">' + icon("spark") + '<span>保存，和小禾聊聊</span>' + icon("right") + '</button></div>' +
        '</form>' +
      '</section>';

    const form = container.querySelector("form");
    const slider = form.querySelector('input[type="range"]');
    const rangeOutput = form.querySelector("[data-qh-range]");
    const preview = form.querySelector(".qh-range-preview");
    const scoreOutput = form.querySelector("[data-qh-score]");
    const scoreMood = form.querySelector("[data-qh-score-label]");
    const scoreTicks = form.querySelectorAll(".qh-score-ticks span");
    form.querySelectorAll('input[type="radio"]').forEach(radio => radio.addEventListener("change", () => {
      const next = ranges[Number(radio.value)];
      Object.assign(symptom, { range: next[0], rangeDescription: next[1], saved: false });
      rangeOutput.value = next[0] + " · " + next[1];
      preview.style.setProperty("--preview-size", next[2] + "%");
    }));
    slider.addEventListener("input", () => {
      const score = Number(slider.value);
      Object.assign(symptom, { score, saved: false });
      scoreOutput.textContent = String(score);
      scoreMood.textContent = scoreLabel(score);
      slider.setAttribute("aria-valuetext", score + " 分，" + scoreLabel(score));
      scoreTicks.forEach((tick, index) => tick.classList.toggle("is-current", index === score));
    });
    container.querySelector("[data-qh-back]").addEventListener("click", () => navigate("body"));
    form.querySelector("[data-qh-device]").addEventListener("click", () => navigate("neck-device"));
    form.addEventListener("submit", event => {
      event.preventDefault();
      const submit = form.querySelector('button[type="submit"]');
      if (submit.disabled) return;
      // Already saved and unchanged (e.g. returned via browser back): reuse the
      // existing record instead of writing a duplicate. Any edit to the range or
      // score resets `saved`, so a changed symptom still creates a new record.
      if (symptom.saved && symptom.id) {
        navigate("chat");
        return;
      }
      const record = window.MedAxisRecords.save(symptom);
      if (!record) {
        const error = form.querySelector("[data-qh-save-error]");
        error.textContent = "此浏览器暂时无法保存记录，请检查存储权限或可用空间后重试。";
        error.hidden = false;
        return;
      }
      submit.disabled = true;
      Object.assign(symptom, { saved: true, id: record.id });
      navigate("chat");
    });
  }

  window.renderSymptoms = function renderSymptoms(container, { page, navigate, symptom }) {
    if (page === "body") renderBody(container, navigate, symptom);
    else if (page === "symptom-detail") renderDetails(container, navigate, symptom);
  };
})();
