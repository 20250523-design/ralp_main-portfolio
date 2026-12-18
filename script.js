const STORAGE_KEY = "rrl_activities_v4";
const THEME_KEY = "rrl_theme";

const DEFAULT_ACTIVITIES = [
  {
    id: 1,
    title: "Activity 1",
    description: "Personal portfolio intro page — Ralph Roger Larano.",
    type: "code",
    content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
      background: #f8fafc;
      color: #0f172a;
      display: grid;
      place-items: center;
      min-height: 100vh;
      margin: 0;
      padding: 24px;
    }
    .card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 32px;
      max-width: 480px;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.06);
      text-align: center;
    }
    .tag {
      color: #0d9488;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }
    h1 { margin: 8px 0; font-size: 28px; }
    p { color: #64748b; line-height: 1.6; }
  </style>
</head>
<body>
  <div class="card">
    <div class="tag">Activity 1</div>
    <h1>Ralph Roger Larano</h1>
    <p>20 years old • Student &amp; Developer<br/>"Always Trust The Process"</p>
  </div>
</body>
</html>`
  }
];

// Load & Save Helpers
function getActivities() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : DEFAULT_ACTIVITIES;
}

function saveActivities(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

// Section Navigation
function showSection(sectionId) {
  document.querySelectorAll(".page").forEach((page) => page.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.section === sectionId);
  });
  const target = document.getElementById(sectionId);
  if (target) target.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-section]").forEach((el) => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    showSection(el.dataset.section);
  });
});

document.querySelectorAll("[data-goto]").forEach((el) => {
  el.addEventListener("click", () => showSection(el.dataset.goto));
});

// Dark Mode Toggle (Saved in localStorage)
const themeToggle = document.getElementById("themeToggle");

function applyTheme(mode) {
  document.body.classList.toggle("dark", mode === "dark");
  themeToggle.textContent = mode === "dark" ? "☀️" : "🌙";
}

applyTheme(localStorage.getItem(THEME_KEY) || "light");

themeToggle.addEventListener("click", () => {
  const nextMode = document.body.classList.contains("dark") ? "light" : "dark";
  localStorage.setItem(THEME_KEY, nextMode);
  applyTheme(nextMode);
});

// Open Activity inside the In-Page Viewer
const activityFrame = document.getElementById("activityFrame");
const viewerTitle = document.getElementById("viewerTitle");
const viewerBadge = document.getElementById("viewerBadge");
const viewerExternalLink = document.getElementById("viewerExternalLink");

function openActivity(act) {
  viewerTitle.textContent = act.title;

  if (act.type === "url") {
    activityFrame.removeAttribute("srcdoc");
    activityFrame.src = act.content;
    viewerBadge.textContent = "External / Local";
    viewerExternalLink.href = act.content;
    viewerExternalLink.classList.remove("hidden");
  } else {
    activityFrame.removeAttribute("src");
    activityFrame.srcdoc = act.content;
    viewerBadge.textContent = "Live Preview";
    viewerExternalLink.classList.add("hidden");
  }

  showSection("viewer");
}

document.getElementById("backToActivitiesBtn").addEventListener("click", () => {
  activityFrame.removeAttribute("srcdoc");
  activityFrame.src = "about:blank";
  showSection("activities");
});

// Render Activity Cards
function renderActivities() {
  const grid = document.getElementById("activitiesGrid");
  const activities = getActivities();
  grid.innerHTML = "";

  if (activities.length === 0) {
    grid.innerHTML = `<div class="card"><p class="body-text">No activities yet. Click <strong>+ Add Activity</strong> to add one.</p></div>`;
    return;
  }

  activities.forEach((act, index) => {
    const num = String(index + 1).padStart(2, "0");
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <p class="eyebrow">${num}</p>
      <h3>${act.title}</h3>
      <p class="body-text" style="margin-top:0.35rem;">${act.description}</p>
      <div class="card-actions">
        <button class="btn-primary open-btn" data-id="${act.id}">Open →</button>
        <button class="btn-danger delete-btn" data-id="${act.id}">Delete</button>
      </div>
    `;
    grid.appendChild(card);
  });

  grid.querySelectorAll(".open-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const act = getActivities().find((item) => item.id === id);
      if (act) openActivity(act);
    });
  });

  grid.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const updated = getActivities().filter((item) => item.id !== id);
      saveActivities(updated);
      renderActivities();
    });
  });
}

// Add Activity Modal
const modal = document.getElementById("activityModal");
const actType = document.getElementById("actType");
const codeField = document.getElementById("codeField");
const urlField = document.getElementById("urlField");

function openModal() {
  modal.classList.remove("hidden");
}

function closeModal() {
  modal.classList.add("hidden");
}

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

// Initialize
renderActivities();