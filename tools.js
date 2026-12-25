(function () {
  var form = document.getElementById("generator");
  if (!form) return;
  var BT = String.fromCharCode(96);

  var PRESETS = {
    next: {
      label: "Next.js / TypeScript",
      dev: "npm run dev", test: "npm test", lint: "npm run lint && npx tsc --noEmit", build: "npm run build",
      paths: ["app/ or src/app/: routes, layouts, and pages", "components/: shared UI components", "lib/: helpers and data access", "public/: static assets"]
    },
    ios: {
      label: "iOS / Swift",
      dev: "open the .xcodeproj or .xcworkspace in Xcode and run on a simulator",
      test: "xcodebuild test -scheme <Scheme> -destination 'platform=iOS Simulator,name=iPhone 16'",
      lint: "swiftlint",
      build: "xcodebuild build -scheme <Scheme> -destination 'platform=iOS Simulator,name=iPhone 16'",
      paths: ["<AppName>/: Swift sources, views, and models", "<AppName>/Assets.xcassets: images and colors", "<AppName>Tests/: unit tests", "<AppName>UITests/: UI tests"]
    },
    python: {
      label: "Python",
      dev: "python -m <package>", test: "pytest", lint: "ruff check . && ruff format --check .", build: "python -m build",
      paths: ["src/<package>/: package source", "tests/: pytest tests", "pyproject.toml: dependencies and tool settings"]
    },
    shopify: {
      label: "Shopify App",
      dev: "shopify app dev", test: "npm test", lint: "npm run lint", build: "npm run build",
      paths: ["app/routes/: app pages and API routes", "app/shopify.server.ts: Shopify app setup and auth", "extensions/: theme, checkout, or function extensions", "shopify.app.toml: app configuration"]
    },
    node: {
      label: "Node / TypeScript",
      dev: "npm run dev", test: "npm test", lint: "npm run lint && npx tsc --noEmit", build: "npm run build",
      paths: ["src/: application source", "src/index.ts: entry point", "tests/: tests", "package.json: scripts and dependencies"]
    },
    custom: { label: "Custom", dev: "", test: "", lint: "", build: "", paths: [] }
  };

  var GUARDS = {
    verify: "Run the test and lint commands before you say a task is finished. If either fails, fix it and run them again.",
    secrets: "Never commit secrets, .env files, API keys, or tokens. Keep them out of logs and output too.",
    destructive: "Ask before destructive git commands (force push, reset --hard, deleting branches) and before database drops, truncates, or destructive migrations.",
    plan: "If a change will touch more than 3 files, write a short plan and get agreement before editing.",
    diffs: "Keep diffs tight. Do not refactor, reformat, or rename code the task does not need.",
    steps: "Prefer small, verifiable steps over big rewrites. Check each step before starting the next."
  };

  var $ = function (id) { return document.getElementById(id); };
  var state = { preset: "next", active: "claude" };
  var output = $("output");
  var status = $("out-status");
  var statusTimer = null;

  function code(s) { return BT + s + BT; }
  function lines(text) {
    return (text || "").split("\n").map(function (l) { return l.trim(); }).filter(Boolean);
  }
  function projectName() { return $("project-name").value.trim() || "this project"; }
  function commands() {
    return [
      ["Dev / Run", $("cmd-dev").value.trim()],
      ["Test", $("cmd-test").value.trim()],
      ["Lint / Typecheck", $("cmd-lint").value.trim()],
      ["Build", $("cmd-build").value.trim()]
    ].filter(function (c) { return c[1]; });
  }
  function cmd(label) {
    var found = commands().filter(function (c) { return c[0] === label; })[0];
    return found ? found[1] : "";
  }
  function guardrails() {
    var out = [];
    Array.prototype.forEach.call(document.querySelectorAll("#guardrails input[data-guard]"), function (cb) {
      if (cb.checked) out.push(GUARDS[cb.getAttribute("data-guard")]);
    });
    return out.concat(lines($("extra-rules").value));
  }
  function bullets(items, empty) {
    if (!items.length) return "- " + empty;
    return items.map(function (i) { return "- " + i; }).join("\n");
  }
  function stackNote() {
    return state.preset !== "custom" ? " Stack: " + PRESETS[state.preset].label + "." : "";
  }

  function claudeMd() {
    var cmds = commands().map(function (c) { return "- " + c[0] + ": " + code(c[1]); });
    var paths = lines($("paths").value);
    var verify = [cmd("Lint / Typecheck"), cmd("Test")].filter(Boolean);
    var style = [
      "Read the files you plan to change before editing them.",
      "Match the patterns and naming already used in the surrounding code."
    ];
    if (verify.length) style.push("After a change, run " + verify.map(code).join(" and ") + " and read the output.");
    style.push("When you finish, summarize what changed, which files you touched, and the result of each check you ran.");
    var out = [];
    out.push("# " + projectName());
    out.push("");
    out.push("Instructions for Claude Code working in this repository." + stackNote());
    out.push("");
    out.push("## Commands");
    out.push("");
    out.push(cmds.length ? cmds.join("\n") : "- Add the commands used to run, test, lint, and build this project.");
    out.push("");
    out.push("## Architecture and paths");
    out.push("");
    out.push(bullets(paths, "Add the folders and files an agent should know about."));
    out.push("");
    out.push("## Guardrails");
    out.push("");
    out.push(bullets(guardrails(), "No guardrails selected."));
    out.push("");
    out.push("## Working style");
    out.push("");
    out.push(style.map(function (s) { return "- " + s; }).join("\n"));
    out.push("");
    return out.join("\n");
  }

  function agentsMd() {
    var cmds = commands().map(function (c) { return "- " + c[0] + ": " + code(c[1]); });
    var paths = lines($("paths").value);
    var lint = cmd("Lint / Typecheck");
    var test = cmd("Test");
    var build = cmd("Build");
    var out = [];
    out.push("# AGENTS.md: " + projectName());
    out.push("");
    out.push("Instructions for Codex CLI and other coding agents working in this repository." + stackNote());
    out.push("");
    out.push("## Setup and verify commands");
    out.push("");
    out.push(cmds.length ? cmds.join("\n") : "- Add the commands used to run, test, lint, and build this project.");
    out.push("");
    out.push("## Scope and rules");
    out.push("");
    if (paths.length) {
      out.push("Key paths:");
      out.push("");
      out.push(bullets(paths, ""));
      out.push("");
    }
    out.push("Rules:");
    out.push("");
    out.push(bullets(guardrails(), "No rules selected."));
    out.push("- Stay within the files the task needs. If the task is unclear, ask before guessing.");
    out.push("");
    out.push("## Verification checklist");
    out.push("");
    out.push("- [ ] " + (lint ? code(lint) + " passes" : "Lint and type checks pass"));
    out.push("- [ ] " + (test ? code(test) + " passes" : "Tests pass"));
    out.push("- [ ] " + (build ? code(build) + " succeeds" : "The project builds"));
    out.push("- [ ] The diff only contains changes the task asked for");
    out.push("- [ ] No secrets, .env files, or API keys are included in the diff");
    out.push("- [ ] The final report lists files changed, commands run, and anything left undone");
    out.push("");
    return out.join("\n");
  }

  function current() { return state.active === "claude" ? claudeMd() : agentsMd(); }
  function fileName() { return state.active === "claude" ? "CLAUDE.md" : "AGENTS.md"; }
  function render() { output.textContent = current(); }

  function say(msg) {
    status.textContent = msg;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(function () { status.textContent = ""; }, 2400);
  }

  function applyPreset(key) {
    var p = PRESETS[key];
    if (!p) return;
    state.preset = key;
    $("cmd-dev").value = p.dev;
    $("cmd-test").value = p.test;
    $("cmd-lint").value = p.lint;
    $("cmd-build").value = p.build;
    $("paths").value = p.paths.join("\n");
    Array.prototype.forEach.call(document.querySelectorAll("#presets .preset"), function (b) {
      b.setAttribute("aria-checked", b.getAttribute("data-preset") === key ? "true" : "false");
    });
    render();
  }

  Array.prototype.forEach.call(document.querySelectorAll("#presets .preset"), function (b) {
    b.addEventListener("click", function () { applyPreset(b.getAttribute("data-preset")); });
  });

  form.addEventListener("input", render);
  form.addEventListener("change", render);
  form.addEventListener("submit", function (e) { e.preventDefault(); });

  var tabs = Array.prototype.slice.call(document.querySelectorAll(".out-tab"));
  function selectTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
    state.active = tab.id === "out-tab-agents" ? "agents" : "claude";
    $("out-panel").setAttribute("aria-labelledby", tab.id);
    $("download-btn").textContent = "Download " + fileName();
    render();
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { selectTab(tab, false); });
    tab.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        selectTab(tabs[(i + 1) % tabs.length], true);
      }
    });
  });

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

  $("copy-btn").addEventListener("click", function () {
    var text = current();
    var name = fileName();
    var btn = $("copy-btn");
    function done(ok) {
      if (ok) {
        btn.textContent = "Copied";
        say(name + " copied to clipboard");
        setTimeout(function () { btn.textContent = "Copy"; }, 1600);
      } else {
        say("Copy failed. Select the text and copy it manually.");
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    } else {
      done(fallbackCopy(text));
    }
  });

  function download(name, text) {
    var blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  $("download-btn").addEventListener("click", function () {
    download(fileName(), current());
    say(fileName() + " downloaded");
  });
  $("download-both-btn").addEventListener("click", function () {
    download("CLAUDE.md", claudeMd());
    download("AGENTS.md", agentsMd());
    say("CLAUDE.md and AGENTS.md downloaded");
  });

  $("download-btn").textContent = "Download CLAUDE.md";
  applyPreset("next");
})();
