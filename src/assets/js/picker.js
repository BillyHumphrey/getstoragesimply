// Stay picker: updates the bars and the one-line result when the reader picks a length of stay.
// The page is fully readable without this script (the default state is rendered by the template).
(function () {
  var root = document.querySelector("[data-picker]");
  if (!root) return;
  var unit = root.getAttribute("data-unit") || "months";
  var rows = Array.prototype.slice.call(root.querySelectorAll(".picker-row"));
  var result = root.querySelector("[data-picker-result]");

  function update(n) {
    var locked = [];
    rows.forEach(function (row) {
      var covered = Number(row.getAttribute("data-covered")) || 0;
      var shown = Math.min(covered, n);
      var pct = n > 0 ? Math.round((shown / n) * 100) : 0;
      row.querySelector(".picker-fill").style.width = pct + "%";
      row.querySelector("[data-picker-num]").textContent = shown;
      row.querySelector("[data-picker-total]").textContent = n;
      var bar = row.querySelector(".picker-bar");
      bar.setAttribute("aria-label", shown + " of " + n + " " + unit + " locked");
      if (covered > 0) {
        locked.push({ name: row.querySelector(".picker-name").textContent.trim(), shown: shown, covered: covered });
      }
    });
    var total = rows.length;
    if (!locked.length) {
      result.textContent = "At " + n + " " + unit + ", a published lock: 0 of " + total + " operators.";
    } else {
      var best = locked.reduce(function (a, b) { return b.shown > a.shown ? b : a; });
      var text =
        "At " + n + " " + unit + ", a published lock: " + locked.length + " of " + total + " operators. " +
        best.name + " covers " + best.shown + " of your " + n + ".";
      result.textContent = text;
    }
  }

  var inputs = root.querySelectorAll('input[name="picker-n"]');
  Array.prototype.forEach.call(inputs, function (input) {
    input.addEventListener("change", function () {
      if (input.checked) update(Number(input.value));
    });
  });
  var checked = root.querySelector('input[name="picker-n"]:checked');
  update(checked ? Number(checked.value) : 12);
})();
