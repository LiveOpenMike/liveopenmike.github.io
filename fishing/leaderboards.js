/* Live Open Mike Fishing leaderboards v1.0.9.
   Lightweight browser-only filtering and pagination; no data leaves the page. */
(function () {
  "use strict";
  var boards = Array.prototype.slice.call(document.querySelectorAll(".leaderboard-panel[data-board]"));
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-board-target]"));
  var search = document.getElementById("angler-search");
  if (!boards.length || !tabs.length || !search) return;
  var pageSize = 25;
  var active = boards.some(function (b) { return b.id === location.hash.slice(1); })
    ? location.hash.slice(1) : "monthly-catches";
  var page = 0;

  function update() {
    var term = search.value.trim().toLocaleLowerCase();
    boards.forEach(function (board) {
      var selected = board.id === active;
      board.hidden = !selected;
      if (!selected) return;
      var rows = Array.prototype.slice.call(board.querySelectorAll("tbody tr"));
      var matches = rows.filter(function (row) {
        var link = row.querySelector("td:nth-child(2)");
        return link && link.textContent.toLocaleLowerCase().indexOf(term) !== -1;
      });
      var pages = Math.max(1, Math.ceil(matches.length / pageSize));
      page = Math.min(page, pages - 1);
      var visibleIds = new Set(matches.slice(page * pageSize, (page + 1) * pageSize));
      rows.forEach(function (row) { row.hidden = !visibleIds.has(row); });
      var empty = board.querySelector(".leaderboard-no-matches");
      if (empty) {
        empty.hidden = matches.length !== 0;
        empty.textContent = rows.length === 0 ? "No catches recorded yet." : "No anglers match this search.";
      }
      var status = board.querySelector(".page-summary");
      if (status) {
        var first = matches.length ? page * pageSize + 1 : 0;
        var last = Math.min((page + 1) * pageSize, matches.length);
        status.textContent = "Showing " + first + "–" + last + " of " + matches.length + " anglers · Page " + (page + 1) + " of " + pages;
      }
      var prev = board.querySelector(".page-prev");
      var next = board.querySelector(".page-next");
      if (prev) prev.disabled = page === 0;
      if (next) next.disabled = page + 1 >= pages;
    });
    tabs.forEach(function (tab) { tab.setAttribute("aria-pressed", tab.getAttribute("data-board-target") === active ? "true" : "false"); });
  }
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      active = tab.getAttribute("data-board-target");
      page = 0;
      update();
    });
  });
  boards.forEach(function (board) {
    var prev = board.querySelector(".page-prev");
    var next = board.querySelector(".page-next");
    if (prev) prev.addEventListener("click", function () { if (board.id === active && page > 0) { page--; update(); } });
    if (next) next.addEventListener("click", function () { if (board.id === active) { page++; update(); } });
  });
  search.addEventListener("input", function () { page = 0; update(); });
  document.body.classList.add("leaderboards-enhanced");
  update();
}());
