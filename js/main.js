// EDIT THIS: the address that receives messages and email list sign-ups.
// Every form uses it except membership, which saves to Google Forms.
var CONTACT_EMAIL = "hello@mayfieldwestresidents.ca";

(function () {
  var root = document.documentElement;

  function save(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  function load(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }

  // Mobile menu
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  menuBtn.addEventListener("click", function () {
    menuBtn.setAttribute("aria-expanded", String(nav.classList.toggle("open")));
  });

  // Accessibility menu: text size and contrast, remembered between pages
  var sizes = ["", "text-lg", "text-xl"];
  var size = Math.min(2, Math.max(0, parseInt(load("mw-size"), 10) || 0));
  function setSize(n) {
    size = Math.min(2, Math.max(0, n));
    root.classList.remove("text-lg", "text-xl");
    if (sizes[size]) root.classList.add(sizes[size]);
    save("mw-size", size);
  }
  function setContrast(on) {
    root.classList.toggle("contrast", on);
    save("mw-contrast", on ? "1" : "0");
  }
  setSize(size);
  setContrast(load("mw-contrast") === "1");

  var access = document.querySelector(".access");
  access.addEventListener("click", function (e) {
    var action = e.target.getAttribute("data-a11y");
    if (action === "larger") setSize(size + 1);
    if (action === "smaller") setSize(size - 1);
    if (action === "contrast") setContrast(!root.classList.contains("contrast"));
    if (action === "reset") { setSize(0); setContrast(false); }
  });
  document.addEventListener("click", function (e) {
    if (!access.contains(e.target)) access.open = false;
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && access.open) { access.open = false; access.querySelector("summary").focus(); }
  });

  // Home page video: pause button, and no autoplay for people who prefer less motion
  var video = document.querySelector(".hero video");
  if (video) {
    var pause = document.querySelector(".pause");
    var show = function () {
      pause.setAttribute("aria-label", video.paused ? "Play background video" : "Pause background video");
      pause.querySelector("path").setAttribute("d", video.paused ? "M6 4l14 8-14 8z" : "M5 4h5v16H5zM14 4h5v16h-5z");
    };
    video.addEventListener("play", show);
    video.addEventListener("pause", show);
    pause.addEventListener("click", function () { if (video.paused) video.play(); else video.pause(); });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { video.removeAttribute("autoplay"); video.pause(); }
    show();
  }

  // Forms open the visitor's email app with the message filled in. No server needed.
  document.querySelectorAll("form[data-subject]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var note = form.parentNode.querySelector(".form-note");
      if (/@example\./.test(CONTACT_EMAIL)) {
        note.textContent = "Sorry, our email address isn't set up yet, so this wasn't sent. Please check back soon.";
        return;
      }
      var subject = form.getAttribute("data-subject");
      var lines = [];
      Array.prototype.forEach.call(form.elements, function (field) {
        if (!field.name || !field.value || (field.type === "checkbox" && !field.checked)) return;
        if (field.name === "Topic") subject += ": " + field.value;
        lines.push(field.name + ": " + field.value);
      });
      location.href = "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n\n"));
      note.textContent = "Your email app should open with the message ready. Press send there to finish.";
    });
  });

  // The membership form saves to Google Forms. Field names (entry.123) match the questions there,
  // so if a question is deleted and remade in Google Forms, update its name in membership.html.
  document.querySelectorAll("form[data-google-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var note = form.parentNode.querySelector(".form-note");
      var button = form.querySelector("button");
      var data = new URLSearchParams();
      new FormData(form).forEach(function (value, name) { data.append(name, value.trim()); });
      button.disabled = true;
      note.textContent = "Sending...";
      fetch(form.getAttribute("data-google-form"), { method: "POST", mode: "no-cors", body: data }).then(function () {
        form.reset();
        note.textContent = form.getAttribute("data-success") || "Thank you for joining! We'll be in touch by email.";
      }).catch(function () {
        note.textContent = "Sorry, that didn't go through. Please check your connection and try again.";
      }).then(function () { button.disabled = false; });
    });
  });

  // Links such as contact.html?topic=issue choose the matching topic in the form
  var topic = new URLSearchParams(location.search).get("topic");
  document.querySelectorAll("option[data-topic]").forEach(function (option) {
    if (option.getAttribute("data-topic") === topic) option.selected = true;
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
