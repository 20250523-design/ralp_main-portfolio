const STORAGE_KEY = "rrl_activities_v5";
const THEME_KEY = "rrl_theme";

// 1. DARK MODE (Runs on every page)
const themeToggle = document.getElementById("themeToggle");

function applyTheme(mode) {
  document.body.classList.toggle("dark", mode === "dark");
  if (themeToggle) {
    themeToggle.textContent = mode === "dark" ? "☀️" : "🌙";
  }
}

applyTheme(localStorage.getItem(THEME_KEY) || "light");

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextMode = document.body.classList.contains("dark") ? "light" : "dark";
    localStorage.setItem(THEME_KEY, nextMode);
    applyTheme(nextMode);
  });
}

// 2. ACTIVITIES PAGE LOGIC
const activitiesGrid = document.getElementById("activitiesGrid");

if (activitiesGrid) {
  // Directly linked to your "activity 1" folder
  const DEFAULT_ACTIVITIES = [
    {
      id: 1,
      title: "Activity 1",
      description: "Includes Weather App, Weather Map, Weather Forecast, Campus Map, and To-Do List.",
      type: "url",
      content: "activity 1/index.html"
    }
  ];

  function getActivities() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : DEFAULT_ACTIVITIES;
  }

  function saveActivities(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  function renderActivities() {
    const activities = getActivities();
    activitiesGrid.innerHTML = "";

    if (activities.length === 0) {
      activitiesGrid.innerHTML = `<div class="card"><p class="body-text">No activities yet. Click <strong>+ Add Activity</strong> to add one.</p></div>`;
      return;
    }

    activities.forEach((act, index) => {
      const num = String(index + 1).padStart(2, "0");
      const card = document.createElement("div");
      card.className = "card";

      // If it's a folder path / URL, use a direct <a> link so it opens the page normally
      const openButton =
        act.type === "url"
          ? `<a href="${encodeURI(act.content)}" class="btn-primary">Open →</a>`
          : `<button class="btn-primary open-code-btn" data-id="${act.id}">Open →</button>`;

      card.innerHTML = `
        <p class="eyebrow">${num}</p>
        <h3>${act.title}</h3>
        <p class="body-text" style="margin-top:0.35rem;">${act.description}</p>
        <div class="card-actions">
          ${openButton}
          <button class="btn-danger delete-btn" data-id="${act.id}">Delete</button>
        </div>
      `;
      activitiesGrid.appendChild(card);
    });

    // Only needed if you add a pasted-code activity later
    const listSection = document.getElementById("activitiesListSection");
    const viewerSection = document.getElementById("viewerSection");
    const activityFrame = document.getElementById("activityFrame");
    const viewerTitle = document.getElementById("viewerTitle");
    const viewerBadge = document.getElementById("viewerBadge");
    const viewerExternalLink = document.getElementById("viewerExternalLink");

    activitiesGrid.querySelectorAll(".open-code-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.id);
        const act = getActivities().find((item) => item.id === id);
        if (!act) return;
        viewerTitle.textContent = act.title;
        activityFrame.removeAttribute("src");
        activityFrame.srcdoc = act.content;
        viewerBadge.textContent = "Live Preview";
        viewerExternalLink.classList.add("hidden");
        listSection.classList.add("hidden");
        viewerSection.classList.remove("hidden");
      });
    });

    activitiesGrid.querySelectorAll(".delete-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.id);
        const updated = getActivities().filter((item) => item.id !== id);
        saveActivities(updated);
        renderActivities();
      });
    });
  }

  const backBtn = document.getElementById("backToActivitiesBtn");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      const activityFrame = document.getElementById("activityFrame");
      activityFrame.removeAttribute("srcdoc");
      activityFrame.src = "about:blank";
      document.getElementById("viewerSection").classList.add("hidden");
      document.getElementById("activitiesListSection").classList.remove("hidden");
    });
  }

  // Modal Controls
  const modal = document.getElementById("activityModal");
  const actType = document.getElementById("actType");
  const codeField = document.getElementById("codeField");
  const urlField = document.getElementById("urlField");

  const openModal = () => modal.classList.remove("hidden");
  const closeModal = () => modal.classList.add("hidden");

  document.getElementById("openModalBtn").addEventListener("click", openModal);
  document.getElementById("closeModalBtn").addEventListener("click", closeModal);
  document.getElementById("closeModalIcon").addEventListener("click", closeModal);

  actType.addEventListener("change", () => {
    const isUrl = actType.value === "url";
    codeField.classList.toggle("hidden", isUrl);
    urlField.classList.toggle("hidden", !isUrl);
  });

  document.getElementById("activityForm").addEventListener("submit", (e) => {
    e.preventDefault();

    const title = document.getElementById("actTitle").value.trim();
    const description = document.getElementById("actDesc").value.trim();
    const type = actType.value;
    const content =
      type === "url"
        ? document.getElementById("actUrl").value.trim()
        : document.getElementById("actCode").value.trim();

    if (!content) {
      alert(type === "url" ? "Please enter a URL or file path." : "Please paste your HTML code.");
      return;
    }

    const activities = getActivities();
    activities.push({ id: Date.now(), title, description, type, content });
    saveActivities(activities);
    renderActivities();

    e.target.reset();
    codeField.classList.remove("hidden");
    urlField.classList.add("hidden");
    closeModal();
  });

  renderActivities();
}