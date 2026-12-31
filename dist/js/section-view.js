// Loaded in the page head, before the page is drawn. Keep it there, without defer.
(function () {
  var names = { about: "About", experience: "Experience", testimonials: "Testimonials", highlights: "Highlights" };
  var m = /[?&]section=([a-z]+)/.exec(location.search);
  if (!m || !names.hasOwnProperty(m[1])) return;
  document.documentElement.setAttribute("data-only", m[1]);
  document.title = names[m[1]] + " | Sanjay Soni";
})();
