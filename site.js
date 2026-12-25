(function () {
  var form = document.getElementById("waitlist-form");
  if (!form) return;
  var input = form.querySelector("input[type=email]");
  var btn = form.querySelector("button[type=submit]");
  var status = document.getElementById("waitlist-status");
  var starterUrl = "https://jordanales5.gumroad.com/l/starter-claude-agents-md";

  function showSuccess(already) {
    status.className = "form-status";
    status.textContent = "";
    var prefix = already
      ? "You're already on the list. Grab the free Starter Pack here: "
      : "You're on the list. Grab the free Starter Pack here: ";
    status.appendChild(document.createTextNode(prefix));
    var a = document.createElement("a");
    a.href = starterUrl;
    a.rel = "noopener";
    a.textContent = "Starter CLAUDE.md & AGENTS.md Pack";
    status.appendChild(a);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var value = (input.value || "").trim();
    var ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    if (!ok) {
      status.textContent = "Enter a valid email address.";
      status.className = "form-status err";
      input.focus();
      return;
    }
    var origText = btn ? btn.textContent : "Notify me";
    if (btn) { btn.disabled = true; btn.textContent = "Saving..."; }
    status.className = "form-status";
    status.textContent = "Saving your email...";

    var source = form.getAttribute("data-source") || "home";
    fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: value, source: source })
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          return { ok: res.ok && data && data.ok, data: data };
        });
      })
      .then(function (result) {
        if (result.ok) {
          showSuccess(Boolean(result.data && result.data.alreadySubscribed));
          form.reset();
        } else {
          status.className = "form-status err";
          status.textContent = (result.data && result.data.error) || "Could not save your email right now. Try again shortly.";
        }
      })
      .catch(function () {
        status.className = "form-status err";
        status.textContent = "Network error. Try again shortly.";
      })
      .finally(function () {
        if (btn) { btn.disabled = false; btn.textContent = origText; }
      });
  });
})();

(function () {
  var root = document.getElementById("kit-preview");
  if (!root) return;
  var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute("aria-controls"));
      if (panel) panel.hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { select(tab, false); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) { e.preventDefault(); select(next, true); }
    });
  });
})();

(function () {
  var buttons = document.querySelectorAll(".wf-copy");
  if (!buttons.length) return;
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }
  Array.prototype.forEach.call(buttons, function (btn) {
    btn.addEventListener("click", function () {
      var target = document.getElementById(btn.getAttribute("data-copy-target"));
      if (!target) return;
      var text = target.textContent || "";
      var orig = "Copy prompt";
      function done(ok) {
        btn.textContent = ok ? "Copied" : "Copy failed";
        setTimeout(function () { btn.textContent = orig; }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else {
        done(fallbackCopy(text));
      }
    });
  });
})();
