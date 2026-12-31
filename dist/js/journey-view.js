// Loaded in the page head, before the page is drawn. Keep it there, without defer.
if (/[?&]view=demos\b/.test(location.search)) {
  document.documentElement.setAttribute("data-view", "demos");
  document.title = "Demos Journey | Sanjay Soni";
}
