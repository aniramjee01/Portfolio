
/* Engineering Notebook - JavaScript */

(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

  const store = {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
        return true;
      } catch {
        return false;
      }
    }
  };

  // DARK AND LIGHT MODE
  const savedTheme = store.get("theme");

  if (savedTheme === "light") {
    document.body.classList.add("light-mode");
  }

  const themeBtn = $("#themeToggle");

  function updateTheme() {
    if (!themeBtn) return;
    themeBtn.textContent =
      document.body.classList.contains("light-mode")
        ? "🌙 Dark"
        : "☀️ Light";
  }

  updateTheme();

  themeBtn?.addEventListener("click", () => {
    const light = document.body.classList.toggle("light-mode");
    store.set("theme", light ? "light" : "dark");
    updateTheme();
  });

  // MOBILE NAVIGATION
  const menuBtn = $("#menuToggle");
  const nav = $("#siteNav");

  menuBtn?.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });

  // FOOTER YEAR
  if ($("#year")) {
    $("#year").textContent = new Date().getFullYear();
  }

  // JOURNAL SEARCH
  const searchJournal = $("#journalSearch");

  searchJournal?.addEventListener("input", () => {
    let visible = 0;

    $$(".journal-card").forEach((card) => {
      const query = searchJournal.value.toLowerCase().trim();
      const show = card.textContent.toLowerCase().includes(query);

      card.hidden = !show;

      if (show) visible++;
    });

    $("#journalEmpty").hidden = visible !== 0;
  });

  // PROJECT FILTERS
  let filter = "All";
  const projectSearch = $("#projectSearch");

  function updateProjects() {
    let visible = 0;

    $$(".project-card").forEach((card) => {
      const showCategory =
        filter === "All" || card.dataset.category === filter;

      const query = (projectSearch?.value || "")
        .toLowerCase()
        .trim();

      const showText =
        card.textContent.toLowerCase().includes(query);

      card.hidden = !(showCategory && showText);

      if (!card.hidden) visible++;
    });

    if ($("#projectEmpty")) {
      $("#projectEmpty").hidden = visible !== 0;
    }
  }

  $$(".filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      filter = btn.dataset.filter;

      $$(".filter").forEach((button) => {
        const active = button === btn;

        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
      });

      updateProjects();
    });
  });

  projectSearch?.addEventListener("input", updateProjects);

  // EXPANDABLE PROJECT INFORMATION
  $$(".details-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const detail = btn.closest(".project-card")
        .querySelector(".project-details");

      detail.hidden = !detail.hidden;

      btn.setAttribute("aria-expanded", String(!detail.hidden));
      btn.textContent = detail.hidden ? "Details ↓" : "Close ↑";
    });
  });

  // COPY PROJECT NAME
  $$(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.project);

        btn.textContent = "Copied ✓";

        setTimeout(() => {
          btn.textContent = "Copy name";
        }, 1400);
      } catch {
        btn.textContent = "Copy unavailable";
      }
    });
  });

  // FUN INTERACTIVE BUTTON
  const messages = [
    "You pressed it. The robot is now awake. 🤖",
    "WARNING: Too much engineering detected! ⚠️",
    "The gears are spinning faster!",
    "Purdue application mode activated! 🚂",
    "Achievement unlocked: Professional Button Presser.",
    "Okay... that is enough clicking."
  ];

  let clicks = 0;

  $("#labButton")?.addEventListener("click", () => {
    clicks++;

    $("#secretMessage").textContent =
      messages[(clicks - 1) % messages.length];

    document.body.classList.toggle("robot-mode");

    $("#labButton").textContent =
      clicks >= 5
        ? "YOU REALLY LIKE BUTTONS"
        : "PRESS AGAIN?";
  });

  // AI LOG
  const form = $("#aiForm");

  // Only run the remaining code on the AI Log page
  if (!form) return;

  const key = "ani-ai-log-v2";
  let entries = [];

  try {
    const saved = JSON.parse(store.get(key) || "[]");

    if (Array.isArray(saved)) {
      entries = saved;
    }
  } catch {
    entries = [];
  }

  // WEEK 7 - AI REDESIGN ENTRY
  const redesignEntry = {
    id: "redesign-week7-2026",
    date: "2026-10-14",

    goal:
      "Improve my Engineering Notebook website and fix the missing parts",

    prompt:
      `I asked ChatGPT to look through my Engineering Notebook
      website using the grading feedback I received.

      I explained that I wanted a cleaner and more modern
      engineering-style website but still wanted to keep
      my original pages and weekly updates.

      I asked it to review my HTML, CSS, and JavaScript
      and help figure out why some features were not working.

      I specifically asked about fixing the navigation,
      making the dark and light mode work correctly,
      adding project filters, improving the project section,
      and making the AI Log function properly.

      I also asked for help organizing the code and making
      the website work on different screen sizes.

      I wanted the updated files to be easy to copy into
      VS Code so I could continue editing the website.`,

    recommendation:
      `ChatGPT suggested improving how the HTML, CSS,
      and JavaScript files work together.

      It recommended using shared styling across the
      different pages to keep everything consistent.

      It also suggested adding JavaScript filters,
      expandable project details, and local browser
      storage for the AI Log.

      Another suggestion was to test each individual
      feature instead of assuming everything would work
      just because the code looked correct.`,

    action:
      `I reviewed the changes ChatGPT suggested and used
      the updated code to continue working on the website.

      I also worked on setting up GitHub and connecting
      parts of my website to Firebase.

      I looked through the updated layouts and continued
      checking which features were working and which ones
      still needed more testing.`,

    correct: "Partially",

    learned:
      `I learned that the more details I give AI, the
      easier it is to get useful answers.

      Instead of asking it to just fix my website,
      giving it the grading feedback and explaining
      the problems helped make the suggestions more useful.

      I also learned more about how HTML, CSS, and
      JavaScript connect and why testing is important.

      Even if AI generates code, I still need to review
      it and make sure it works correctly.`
  };

  // ADD THE ENTRY ONLY ONCE
  if (!entries.some((entry) => entry.id === redesignEntry.id)) {
    entries.push(redesignEntry);

    store.set(key, JSON.stringify(entries));
  }

  // CREATE SAFE TEXT ELEMENTS
  function safeText(tag, value, className) {
    const element = document.createElement(tag);

    element.textContent = value ?? "";

    if (className) {
      element.className = className;
    }

    return element;
  }

  function addField(parent, label, value) {
    if (!value) return;

    const paragraph = safeText("p", "", "entry-field");

    paragraph.append(
      safeText("strong", label + ": "),
      document.createTextNode(value)
    );

    parent.append(paragraph);
  }

  // DISPLAY SAVED ENTRIES
  const search = $("#entrySearch");

  function render() {
    const container = $("#entries");

    container.replaceChildren();

    const query = (search?.value || "")
      .toLowerCase()
      .trim();

    const shown = entries.filter((entry) =>
      Object.values(entry)
        .join(" ")
        .toLowerCase()
        .includes(query)
    );

    $("#entryCount").textContent = String(entries.length);
    $("#entryEmpty").hidden = shown.length > 0;

    $("#entryEmpty").textContent = entries.length
      ? "No entries match your search."
      : "No entries yet. Add your first one above!";

    for (const entry of shown) {
      const article = safeText("article", "", "entry-card");
      const header = safeText("div", "", "entry-header");

      header.append(
        safeText("small", entry.date || "No date")
      );

      // DELETE BUTTON
      const remove = safeText("button", "Delete", "delete-btn");

      remove.type = "button";
      remove.setAttribute(
        "aria-label",
        "Delete entry " + entry.goal
      );

      remove.addEventListener("click", () => {
        if (!confirm("Delete this AI log entry?")) return;

        entries = entries.filter((item) => item.id !== entry.id);

        store.set(key, JSON.stringify(entries));
        render();
      });

      header.append(remove);

      article.append(
        header,
        safeText("h3", entry.goal)
      );

      addField(article, "AI prompt", entry.prompt);
      addField(article, "AI recommendation", entry.recommendation);
      addField(article, "What I did", entry.action);
      addField(article, "Was AI correct", entry.correct);
      addField(article, "What I learned", entry.learned);

      container.append(article);
    }
  }

  // DEFAULT DATE
  const date = $("#logDate");

  function today() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  date.value = today();

  // SAVE NEW ENTRIES
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const val = (id) => $("#" + id).value.trim();
    const goal = val("goal");

    if (!goal) {
      $("#logStatus").textContent = "Please enter a goal.";
      return;
    }

    entries.unshift({
      id: typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : Date.now() + "-" + Math.random(),

      date: val("logDate"),
      goal,
      prompt: val("prompt"),
      recommendation: val("recommendation"),
      action: val("action"),
      correct: val("correct"),
      learned: val("learned")
    });

    const saved = store.set(key, JSON.stringify(entries));

    $("#logStatus").textContent = saved
      ? "Entry saved in this browser."
      : "Browser storage unavailable. Export entries to keep a copy.";

    form.reset();
    date.value = today();

    render();
  });

  // SEARCH AI LOG
  search?.addEventListener("input", render);

  // EXPORT ENTRIES
  $("#exportEntries")?.addEventListener("click", () => {
    const blob = new Blob(
      [JSON.stringify(entries, null, 2)],
      { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "ani-ai-log.json";

    document.body.append(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  render();
})();
