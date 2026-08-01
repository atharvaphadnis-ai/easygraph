/* ============================================================
   EasyGraph — script.js
   Wires the UI: file upload, manual input, chart rendering,
   theme toggle, PNG export and the data preview table.
   ============================================================ */
(function () {
  "use strict";

  var U = window.EG;

  /* ---------------- element refs ---------------- */
  var dropzone = document.getElementById("dropzone");
  var fileInput = document.getElementById("fileInput");
  var manualInput = document.getElementById("manualInput");
  var chartType = document.getElementById("chartType");
  var generateBtn = document.getElementById("generateBtn");
  var sampleBtn = document.getElementById("sampleBtn");
  var clearBtn = document.getElementById("clearBtn");
  var downloadBtn = document.getElementById("downloadBtn");
  var message = document.getElementById("message");
  var loader = document.getElementById("loader");
  var canvas = document.getElementById("chartCanvas");
  var chartEmpty = document.getElementById("chartEmpty");
  var previewCard = document.getElementById("previewCard");
  var previewBody = document.getElementById("previewBody");
  var rowCount = document.getElementById("rowCount");

  var chart = null;      // Chart.js instance
  var dataset = null;    // { labels, values }

  /* ---------------- theme ---------------- */
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    U.storeTheme(theme);
    var label = document.getElementById("themeLabel");
    if (label) label.textContent = theme === "dark" ? "Light mode" : "Dark mode";
    if (chart) { applyChartTheme(); chart.update(); }
  }

  function themeColors() {
    var styles = getComputedStyle(document.documentElement);
    return {
      text: styles.getPropertyValue("--text").trim() || "#16233b",
      muted: styles.getPropertyValue("--text-muted").trim() || "#5d6b83",
      border: styles.getPropertyValue("--border").trim() || "#dfe6f0",
    };
  }

  function applyChartTheme() {
    if (!chart) return;
    var c = themeColors();
    Chart.defaults.color = c.muted;
    if (chart.options.scales && chart.options.scales.x) {
      ["x", "y"].forEach(function (axis) {
        var s = chart.options.scales[axis];
        if (!s) return;
        s.ticks.color = c.muted;
        s.grid.color = c.border;
      });
    }
    if (chart.options.plugins.legend.labels) chart.options.plugins.legend.labels.color = c.text;
  }

  /* ---------------- feedback helpers ---------------- */
  function say(text, kind) {
    message.textContent = text || "";
    message.className = "message" + (kind ? " is-" + kind : "");
  }
  function setLoading(on) {
    loader.hidden = !on;
    generateBtn.disabled = on;
  }

  /* ---------------- preview table ---------------- */
  function renderPreview(data) {
    previewBody.innerHTML = data.labels
      .map(function (label, i) {
        return (
          "<tr><td>" + (i + 1) + "</td><td>" + U.escapeHtml(label) + "</td><td>" +
          U.formatNumber(data.values[i]) + "</td></tr>"
        );
      })
      .join("");
    rowCount.textContent = data.labels.length + " rows";
    previewCard.hidden = false;
  }

  /* ---------------- chart rendering ---------------- */
  function buildConfig(type, data) {
    var colors = U.colorsFor(data.labels.length);
    var isCircular = type === "pie";
    var c = themeColors();

    return {
      type: type,
      data: {
        labels: data.labels,
        datasets: [
          {
            label: "Value",
            data: data.values,
            backgroundColor: isCircular
              ? colors
              : type === "line"
                ? "rgba(31, 122, 224, 0.16)"
                : colors,
            borderColor: type === "line" ? "#1f7ae0" : isCircular ? "transparent" : colors,
            borderWidth: type === "line" ? 3 : 0,
            borderRadius: type === "bar" ? 10 : 0,
            pointBackgroundColor: "#1f7ae0",
            pointRadius: 4,
            pointHoverRadius: 7,
            tension: 0.35,
            fill: type === "line",
            hoverOffset: isCircular ? 10 : 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 800, easing: "easeOutQuart" },
        plugins: {
          legend: {
            display: isCircular,
            position: "bottom",
            labels: { color: c.text, usePointStyle: true, padding: 16 },
          },
          tooltip: {
            backgroundColor: "#16305c",
            padding: 12,
            cornerRadius: 10,
            displayColors: false,
          },
        },
        scales: isCircular
          ? {}
          : {
              x: { ticks: { color: c.muted }, grid: { color: "transparent" } },
              y: { beginAtZero: true, ticks: { color: c.muted }, grid: { color: c.border } },
            },
      },
    };
  }

  function renderChart() {
    if (!dataset) return;
    if (chart) chart.destroy();
    chart = new Chart(canvas.getContext("2d"), buildConfig(chartType.value, dataset));
    chartEmpty.hidden = true;
    downloadBtn.disabled = false;
  }

  /** Accept a parsed dataset and refresh every dependent view. */
  function useData(data, sourceLabel) {
    dataset = data;
    renderPreview(data);
    renderChart();
    var extra = data.skipped ? " (" + data.skipped + " non-numeric row(s) skipped)" : "";
    say("Loaded " + data.labels.length + " rows from " + sourceLabel + "." + extra, "success");
  }

  /* ---------------- file handling ---------------- */
  function handleFile(file) {
    if (!file) return;
    var name = file.name.toLowerCase();
    var isCsv = /\.csv$/.test(name);
    var isXls = /\.xlsx?$/.test(name);

    if (!isCsv && !isXls) {
      say("Unsupported file type. Please upload a .csv or .xlsx file.", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      say("That file is larger than 5 MB. Please upload a smaller file.", "error");
      return;
    }

    setLoading(true);
    say("");

    var reader = new FileReader();
    reader.onerror = function () {
      setLoading(false);
      say("Could not read that file. Please try again.", "error");
    };
    reader.onload = function (e) {
      try {
        var parsed = isCsv
          ? U.parseCsv(String(e.target.result))
          : U.parseWorkbook(e.target.result);
        useData(parsed, file.name);
        manualInput.value = parsed.labels
          .map(function (l, i) { return l + "," + parsed.values[i]; })
          .join("\n");
      } catch (err) {
        say(err.message || "Could not parse that file.", "error");
      } finally {
        setLoading(false);
      }
    };

    if (isCsv) reader.readAsText(file);
    else reader.readAsArrayBuffer(file);
  }

  /* ---------------- events ---------------- */
  dropzone.addEventListener("click", function () { fileInput.click(); });
  dropzone.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fileInput.click(); }
  });
  ["dragenter", "dragover"].forEach(function (evt) {
    dropzone.addEventListener(evt, function (e) {
      e.preventDefault(); dropzone.classList.add("is-drag");
    });
  });
  ["dragleave", "drop"].forEach(function (evt) {
    dropzone.addEventListener(evt, function (e) {
      e.preventDefault(); dropzone.classList.remove("is-drag");
    });
  });
  dropzone.addEventListener("drop", function (e) {
    if (e.dataTransfer && e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener("change", function (e) {
    handleFile(e.target.files[0]);
    e.target.value = ""; // allow re-uploading the same file
  });

  generateBtn.addEventListener("click", function () {
    try {
      dataset = U.parseText(manualInput.value);
      renderPreview(dataset);
      renderChart();
      say("Chart generated from " + dataset.labels.length + " rows.", "success");
    } catch (err) {
      say(err.message, "error");
    }
  });

  // Switching type re-renders instantly with the existing data.
  chartType.addEventListener("change", function () {
    if (dataset) renderChart();
  });

  sampleBtn.addEventListener("click", function () {
    manualInput.value = "Label,Value\nMon,12\nTue,19\nWed,7\nThu,24\nFri,18\nSat,9\nSun,15";
    generateBtn.click();
  });

  clearBtn.addEventListener("click", function () {
    manualInput.value = "";
    dataset = null;
    if (chart) { chart.destroy(); chart = null; }
    chartEmpty.hidden = false;
    previewCard.hidden = true;
    downloadBtn.disabled = true;
    say("");
  });

  downloadBtn.addEventListener("click", function () {
    if (!chart) return;
    // Paint a solid background so the PNG is not transparent.
    var exportCanvas = document.createElement("canvas");
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;
    var ctx = exportCanvas.getContext("2d");
    ctx.fillStyle = getComputedStyle(document.documentElement)
      .getPropertyValue("--surface").trim() || "#ffffff";
    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
    ctx.drawImage(canvas, 0, 0);

    var link = document.createElement("a");
    link.download = "easygraph-" + chartType.value + "-" + Date.now() + ".png";
    link.href = exportCanvas.toDataURL("image/png");
    link.click();
    say("Chart downloaded as PNG.", "success");
  });

  /* ---------------- boot ---------------- */
  window.EGApp = { applyTheme: applyTheme };
  applyTheme(U.preferredTheme());
})();
