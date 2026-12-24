(() => {
  "use strict";

  const storageKey = "medaxis-symptom-records-v1";
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;
  const parts = new Set(["头", "眼睛", "肩周", "腹", "背", "腰", "腿", "脚"]);
  const rangeDescriptions = new Map([
    ["点状", "针尖大小"],
    ["局部", "硬币大小"],
    ["片状", "手掌大小"],
    ["扩散", "向外放射"],
  ]);

  function localDateKey(date = new Date()) {
    if (!Number.isFinite(date.getTime())) return "";
    const pad = (value) => String(value).padStart(2, "0");
    return [String(date.getFullYear()).padStart(4, "0"), pad(date.getMonth() + 1), pad(date.getDate())].join("-");
  }

  function validSymptom(value) {
    return value && parts.has(value.part) && rangeDescriptions.has(value.range) &&
      Number.isInteger(value.score) && value.score >= 0 && value.score <= 10;
  }

  function read() {
    const content = window.localStorage.getItem(storageKey);
    if (content === null) return [];
    const records = JSON.parse(content);
    if (!Array.isArray(records)) throw new TypeError("Invalid symptom records");
    return records.filter((value) => validSymptom(value) && typeof value.id === "string" &&
      datePattern.test(value.date) && typeof value.recordedAt === "string" &&
      Number.isFinite(Date.parse(value.recordedAt)));
  }

  function write(records) {
    if (records.length === 0) window.localStorage.removeItem(storageKey);
    else window.localStorage.setItem(storageKey, JSON.stringify(records));
  }

  function save(symptom) {
    if (!validSymptom(symptom)) return null;
    try {
      const records = read();
      const now = new Date();
      const id = window.crypto?.randomUUID?.() ??
        now.getTime().toString(36) + "-" + Math.random().toString(36).slice(2);
      const record = {
        id, date: localDateKey(now), recordedAt: now.toISOString(),
        part: symptom.part, range: symptom.range,
        rangeDescription: rangeDescriptions.get(symptom.range),
        score: symptom.score,
      };
      write([...records, record]);
      return record;
    } catch {
      return null;
    }
  }

  function forDate(date) {
    try {
      return read().filter((record) => record.date === date)
        .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
    } catch {
      return [];
    }
  }

  function remove(id) {
    try {
      const records = read();
      const remaining = records.filter((record) => record.id !== id);
      if (remaining.length === records.length) return false;
      write(remaining);
      return true;
    } catch {
      return false;
    }
  }

  window.MedAxisRecords = { localDateKey, save, forDate, remove };
})();
