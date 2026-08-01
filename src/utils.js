/* ============================================================
   EasyGraph — utils.js
   Pure helpers: parsing, validation, palette, theme storage.
   Exposed on window.EG so plain scripts can share them.
   ============================================================ */
(function (global) {
  "use strict";

  var THEME_KEY = "easygraph:theme";

  /** Brand palette used for chart datasets. */
  var PALETTE = ["#1f7ae0", "#45c057", "#17b3b0", "#f39a1f", "#16305c", "#8e6fe0", "#e0537a", "#5ac8fa"];

  /** Repeat the palette so every row gets a color. */
  function colorsFor(count) {
    var out = [];
    for (var i = 0; i < count; i++) out.push(PALETTE[i % PALETTE.length]);
    return out;
  }

  /** Split a CSV line honouring simple quoted fields. */
  function splitLine(line) {
    var out = [], cur = "", quoted = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line[i];
      if (ch === '"') {
        if (quoted && line[i + 1] === '"') { cur += '"'; i++; }
        else quoted = !quoted;
      } else if ((ch === "," || ch === ";" || ch === "\t") && !quoted) {
        out.push(cur); cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur);
    return out.map(function (s) { return s.trim(); });
  }

  /** Is this value a usable number? */
  function toNumber(raw) {
    if (raw === null || raw === undefined) return NaN;
    var cleaned = String(raw).replace(/[\s,]/g, "").replace(/[%$€₹]/g, "");
    return cleaned === "" ? NaN : Number(cleaned);
  }

  /**
   * Turn rows ([label, value] pairs) into validated chart data.
   * Throws an Error with a friendly message when the data is unusable.
   */
  function normalizeRows(rows) {
    if (!rows || !rows.length) throw new Error("No data found — the input is empty.");

    var labels = [], values = [], skipped = 0, headerSkipped = false;

    rows.forEach(function (row, index) {
      if (!row || row.length === 0) return;
      var label = row[0] === undefined || row[0] === null ? "" : String(row[0]).trim();
      var value = toNumber(row[1]);

      if (label === "" && isNaN(value)) return; // blank line

      if (index === 0 && isNaN(value)) { headerSkipped = true; return; } // header row
      if (isNaN(value)) { skipped++; return; }
      if (label === "") label = "Item " + (labels.length + 1);

      labels.push(label);
      values.push(value);
    });

    if (!labels.length) {
      throw new Error(
        "No numeric values found. Use two columns: a text label and a number (e.g. \"A,10\")."
      );
    }

    return { labels: labels, values: values, skipped: skipped, headerSkipped: headerSkipped };
  }

  /** Parse pasted/typed text in `Label,Value` form. */
  function parseText(text) {
    if (!text || !text.trim()) throw new Error("Please type some data first.");
    var rows = text
      .split(/\r?\n/)
      .filter(function (l) { return l.trim() !== ""; })
      .map(splitLine);
    return normalizeRows(rows);
  }

  /** Parse a .csv file's raw text. */
  function parseCsv(text) {
    return parseText(text);
  }

  /** Parse an .xlsx/.xls ArrayBuffer using SheetJS. */
  function parseWorkbook(arrayBuffer) {
    if (typeof global.XLSX === "undefined") throw new Error("Excel parser failed to load.");
    var wb = global.XLSX.read(arrayBuffer, { type: "array" });
    var first = wb.SheetNames[0];
    if (!first) throw new Error("The workbook has no sheets.");
    var rows = global.XLSX.utils.sheet_to_json(wb.Sheets[first], { header: 1, blankrows: false });
    return normalizeRows(rows);
  }

  /** Escape user text before injecting into the preview table. */
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  /** Format a number for the preview table. */
  function formatNumber(n) {
    return Number.isInteger(n) ? String(n) : String(Math.round(n * 1000) / 1000);
  }

  /* ------------------------- theme ------------------------- */
  function getStoredTheme() {
    try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; }
  }
  function storeTheme(theme) {
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* private mode */ }
  }
  function preferredTheme() {
    var stored = getStoredTheme();
    if (stored === "light" || stored === "dark") return stored;
    return global.matchMedia && global.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  global.EG = {
    PALETTE: PALETTE,
    colorsFor: colorsFor,
    splitLine: splitLine,
    normalizeRows: normalizeRows,
    parseText: parseText,
    parseCsv: parseCsv,
    parseWorkbook: parseWorkbook,
    escapeHtml: escapeHtml,
    formatNumber: formatNumber,
    storeTheme: storeTheme,
    preferredTheme: preferredTheme,
  };
})(window);
