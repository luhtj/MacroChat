const STORAGE_KEY = "macrochat-tracker-v1";

const state = loadState();

const selectedDateInput = document.querySelector("#selected-date");
const goalsForm = document.querySelector("#goals-form");
const mealForm = document.querySelector("#meal-form");
const aiForm = document.querySelector("#ai-form");
const aiAddToLogButton = document.querySelector("#ai-add-to-log");
const clearDayButton = document.querySelector("#clear-day");
const calendarPrevButton = document.querySelector("#calendar-prev");
const calendarNextButton = document.querySelector("#calendar-next");
const calendarTitle = document.querySelector("#calendar-title");
const calendarWeekdays = document.querySelector("#calendar-weekdays");
const calendarGrid = document.querySelector("#calendar-grid");
const topMetrics = document.querySelector("#top-metrics");
const progressStack = document.querySelector("#progress-stack");
const dailyInsight = document.querySelector("#daily-insight");
const mealList = document.querySelector("#meal-list");
const historyList = document.querySelector("#history-list");
const aiResult = document.querySelector("#ai-result");
const tabButtons = document.querySelectorAll(".tab-button");
const tabPanels = document.querySelectorAll(".tab-panel");
const metricCardTemplate = document.querySelector("#metric-card-template");
const progressItemTemplate = document.querySelector("#progress-item-template");

const AI_FOOD_LIBRARY = {
  chicken: { calories: 165, protein: 31, carbs: 0, fats: 4, water: 0 },
  steak: { calories: 271, protein: 25, carbs: 0, fats: 19, water: 0 },
  beef: { calories: 250, protein: 26, carbs: 0, fats: 15, water: 0 },
  salmon: { calories: 208, protein: 20, carbs: 0, fats: 13, water: 0 },
  tuna: { calories: 132, protein: 28, carbs: 0, fats: 1, water: 0 },
  egg: { calories: 78, protein: 6, carbs: 0.6, fats: 5, water: 0 },
  eggs: { calories: 156, protein: 12, carbs: 1.2, fats: 10, water: 0 },
  rice: { calories: 205, protein: 4, carbs: 45, fats: 0.4, water: 0 },
  "white rice": { calories: 205, protein: 4, carbs: 45, fats: 0.4, water: 0 },
  "brown rice": { calories: 216, protein: 5, carbs: 45, fats: 1.8, water: 0 },
  beans: { calories: 114, protein: 8, carbs: 20, fats: 0.5, water: 0 },
  "black beans": { calories: 114, protein: 8, carbs: 20, fats: 0.5, water: 0 },
  oatmeal: { calories: 150, protein: 5, carbs: 27, fats: 3, water: 0 },
  oats: { calories: 150, protein: 5, carbs: 27, fats: 3, water: 0 },
  banana: { calories: 105, protein: 1, carbs: 27, fats: 0.4, water: 0 },
  apple: { calories: 95, protein: 0.5, carbs: 25, fats: 0.3, water: 0 },
  avocado: { calories: 240, protein: 3, carbs: 12, fats: 22, water: 0 },
  guacamole: { calories: 110, protein: 1, carbs: 6, fats: 10, water: 0 },
  tortilla: { calories: 140, protein: 4, carbs: 24, fats: 4, water: 0 },
  bread: { calories: 80, protein: 3, carbs: 15, fats: 1, water: 0 },
  bagel: { calories: 250, protein: 10, carbs: 50, fats: 1.5, water: 0 },
  yogurt: { calories: 140, protein: 17, carbs: 6, fats: 4, water: 0 },
  "greek yogurt": { calories: 140, protein: 17, carbs: 6, fats: 4, water: 0 },
  cheese: { calories: 110, protein: 7, carbs: 1, fats: 9, water: 0 },
  "peanut butter": { calories: 190, protein: 7, carbs: 7, fats: 16, water: 0 },
  almonds: { calories: 170, protein: 6, carbs: 6, fats: 15, water: 0 },
  pasta: { calories: 220, protein: 8, carbs: 43, fats: 1.3, water: 0 },
  potato: { calories: 160, protein: 4, carbs: 37, fats: 0.2, water: 0 },
  "sweet potato": { calories: 180, protein: 4, carbs: 41, fats: 0.3, water: 0 },
  broccoli: { calories: 55, protein: 4, carbs: 11, fats: 0.6, water: 0 },
  salad: { calories: 80, protein: 2, carbs: 10, fats: 4, water: 0 },
  "olive oil": { calories: 120, protein: 0, carbs: 0, fats: 14, water: 0 },
  milk: { calories: 120, protein: 8, carbs: 12, fats: 5, water: 0 },
  "protein shake": { calories: 160, protein: 30, carbs: 6, fats: 3, water: 12 },
  shake: { calories: 160, protein: 30, carbs: 6, fats: 3, water: 12 },
  "burrito bowl": { calories: 540, protein: 35, carbs: 52, fats: 20, water: 0 },
  pizza: { calories: 285, protein: 12, carbs: 36, fats: 10, water: 0 },
  burger: { calories: 520, protein: 28, carbs: 40, fats: 28, water: 0 },
  fries: { calories: 365, protein: 4, carbs: 48, fats: 17, water: 0 },
  soda: { calories: 150, protein: 0, carbs: 39, fats: 0, water: 0 },
  coffee: { calories: 5, protein: 0, carbs: 0, fats: 0, water: 8 },
  water: { calories: 0, protein: 0, carbs: 0, fats: 0, water: 16 }
};

const PORTION_HINTS = [
  { pattern: /\bdouble\b/, multiplier: 2 },
  { pattern: /\bextra\b/, multiplier: 1.35 },
  { pattern: /\blight\b/, multiplier: 0.75 },
  { pattern: /\bsmall\b/, multiplier: 0.85 },
  { pattern: /\bmedium\b/, multiplier: 1 },
  { pattern: /\blarge\b/, multiplier: 1.3 },
  { pattern: /\bhalf\b/, multiplier: 0.5 }
];

let latestEstimate = null;

initialize();

function initialize() {
  selectedDateInput.value = state.selectedDate;
  hydrateGoalForm();
  setActiveTab(state.activeTab || "dashboard");
  render();
  renderAiResult();

  selectedDateInput.addEventListener("change", () => {
    state.selectedDate = selectedDateInput.value;
    saveState();
    render();
  });

  tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      setActiveTab(button.dataset.tab);
      saveState();
    });
  });

  goalsForm.addEventListener("submit", handleGoalsSubmit);
  mealForm.addEventListener("submit", handleMealSubmit);
  aiForm.addEventListener("submit", handleAiEstimate);
  aiAddToLogButton.addEventListener("click", applyEstimateToLog);
  clearDayButton.addEventListener("click", clearSelectedDay);
  calendarPrevButton.addEventListener("click", () => changeCalendarMonth(-1));
  calendarNextButton.addEventListener("click", () => changeCalendarMonth(1));
  renderCalendarWeekdays();
}

function setActiveTab(tabName) {
  const hasMatch = Array.from(tabPanels).some((panel) => panel.dataset.panel === tabName);
  const resolvedTab = hasMatch ? tabName : "dashboard";
  state.activeTab = resolvedTab;
  tabButtons.forEach((button) => {
    button.classList.toggle("is-active", button.dataset.tab === resolvedTab);
  });
  tabPanels.forEach((panel) => {
    panel.classList.toggle("is-active", panel.dataset.panel === resolvedTab);
  });
}

function handleGoalsSubmit(event) {
  event.preventDefault();

  state.goals = {
    focus: document.querySelector("#goal-focus").value,
    calories: readNumber("#goal-calories"),
    protein: readNumber("#goal-protein"),
    carbs: readNumber("#goal-carbs"),
    fats: readNumber("#goal-fats"),
    water: readNumber("#goal-water")
  };

  saveState();
  render();
}

function handleMealSubmit(event) {
  event.preventDefault();

  const entry = {
    id: crypto.randomUUID(),
    date: state.selectedDate,
    name: document.querySelector("#meal-name").value.trim(),
    type: document.querySelector("#meal-type").value,
    calories: readNumber("#meal-calories"),
    protein: readNumber("#meal-protein"),
    carbs: readNumber("#meal-carbs"),
    fats: readNumber("#meal-fats"),
    water: readNumber("#meal-water"),
    notes: document.querySelector("#meal-notes").value.trim(),
    createdAt: new Date().toISOString()
  };

  if (!entry.name || !entry.calories) {
    return;
  }

  state.entries.push(entry);
  mealForm.reset();
  saveState();
  render();
}

function handleAiEstimate(event) {
  event.preventDefault();

  const description = document.querySelector("#ai-meal-input").value.trim();
  latestEstimate = estimateMeal(description);
  renderAiResult();
}

function applyEstimateToLog() {
  if (!latestEstimate) {
    return;
  }

  document.querySelector("#meal-name").value = latestEstimate.name;
  document.querySelector("#meal-calories").value = latestEstimate.calories;
  document.querySelector("#meal-protein").value = latestEstimate.protein;
  document.querySelector("#meal-carbs").value = latestEstimate.carbs;
  document.querySelector("#meal-fats").value = latestEstimate.fats;
  document.querySelector("#meal-water").value = latestEstimate.water;
  document.querySelector("#meal-notes").value = `AI estimate: ${latestEstimate.reason}`;
  document.querySelector("#meal-name").focus();
  setActiveTab("dashboard");
  saveState();
}

function clearSelectedDay() {
  const dayEntries = getEntriesForDate(state.selectedDate);

  if (!dayEntries.length) {
    return;
  }

  const shouldClear = window.confirm(`Delete ${dayEntries.length} entr${dayEntries.length === 1 ? "y" : "ies"} for ${formatDateLong(state.selectedDate)}?`);
  if (!shouldClear) {
    return;
  }

  state.entries = state.entries.filter((entry) => entry.date !== state.selectedDate);
  saveState();
  render();
}

function deleteEntry(entryId) {
  state.entries = state.entries.filter((entry) => entry.id !== entryId);
  saveState();
  render();
}

function render() {
  const entries = getEntriesForDate(state.selectedDate);
  const totals = calculateTotals(entries);

  renderTopMetrics(totals, entries.length);
  renderProgress(totals);
  renderInsight(totals);
  renderMealList(entries);
  renderMomentumCalendar();
  renderHistory();
}

function renderTopMetrics(totals, count) {
  topMetrics.innerHTML = "";

  const cards = [
    { label: "Calories", value: `${totals.calories}`, detail: describeGoalDelta(state.goals.calories, totals.calories, "remaining") },
    { label: "Protein", value: `${totals.protein}g`, detail: describeGoalDelta(state.goals.protein, totals.protein, "to target") },
    { label: "Water", value: `${totals.water} oz`, detail: describeGoalDelta(state.goals.water, totals.water, "to goal") },
    { label: "Entries", value: `${count}`, detail: state.goals.focus }
  ];

  cards.forEach((card) => {
    const node = metricCardTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector(".metric-card__label").textContent = card.label;
    node.querySelector(".metric-card__value").textContent = card.value;
    node.querySelector(".metric-card__detail").textContent = card.detail;
    topMetrics.appendChild(node);
  });
}

function renderProgress(totals) {
  progressStack.innerHTML = "";

  const items = [
    buildProgressConfig("Calories", totals.calories, state.goals.calories, "kcal"),
    buildProgressConfig("Protein", totals.protein, state.goals.protein, "g"),
    buildProgressConfig("Carbs", totals.carbs, state.goals.carbs, "g"),
    buildProgressConfig("Fats", totals.fats, state.goals.fats, "g"),
    buildProgressConfig("Water", totals.water, state.goals.water, "oz")
  ];

  items.forEach((item) => {
    const node = progressItemTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector(".progress-item__label").textContent = item.label;
    node.querySelector(".progress-item__detail").textContent = `${item.current}${item.unit} of ${item.goal}${item.unit}`;
    node.querySelector(".progress-item__value").textContent = `${item.percent}%`;

    const fill = node.querySelector(".progress-bar__fill");
    fill.style.width = `${Math.min(item.percent, 100)}%`;
    if (item.percent >= 100) {
      fill.style.background = "linear-gradient(90deg, #1f7a63, #32b68f)";
    }

    progressStack.appendChild(node);
  });
}

function renderInsight(totals) {
  const proteinProgress = percentage(totals.protein, state.goals.protein);
  const calorieProgress = percentage(totals.calories, state.goals.calories);
  const waterProgress = percentage(totals.water, state.goals.water);

  let message = "You have a clean slate today. Start by logging your first meal so the dashboard can coach you.";

  if (totals.calories > 0) {
    if (proteinProgress < 60 && calorieProgress > 50) {
      message = "You are getting calories in, but protein is lagging. A lean protein-heavy meal would tighten up the day.";
    } else if (waterProgress < 50) {
      message = "Nutrition is moving, but hydration is behind. Getting more water in now will make the rest of the day easier.";
    } else if (calorieProgress > 100) {
      message = "You are over your calorie goal today. Keep the rest of the day lighter and prioritize protein and water.";
    } else if (proteinProgress >= 100 && calorieProgress <= 100) {
      message = "Strong day so far. You have already hit your protein goal without overshooting calories.";
    } else {
      message = "Your intake is tracking in the right direction. Keep logging meals so you can finish the day intentionally.";
    }
  }

  dailyInsight.innerHTML = `<strong>${state.goals.focus}</strong><br>${message}`;
}

function renderMealList(entries) {
  mealList.innerHTML = "";

  if (!entries.length) {
    const emptyState = document.createElement("article");
    emptyState.className = "empty-state";
    emptyState.innerHTML = `<p>No entries for ${formatDateLong(state.selectedDate)} yet. Add a meal above to start building your day.</p>`;
    mealList.appendChild(emptyState);
    return;
  }

  entries
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .forEach((entry) => {
      const article = document.createElement("article");
      article.className = "meal-entry";
      article.innerHTML = `
        <div class="meal-entry__header">
          <div>
            <h3 class="meal-entry__title">${escapeHtml(entry.name)}</h3>
            <span class="meal-entry__type">${entry.type}</span>
          </div>
          <button class="meal-entry__remove" type="button">Remove</button>
        </div>
        <p class="meal-entry__meta">${formatEntryTime(entry.createdAt)}</p>
        <div class="meal-entry__body">
          ${renderStat("Calories", `${entry.calories}`)}
          ${renderStat("Protein", `${entry.protein}g`)}
          ${renderStat("Carbs", `${entry.carbs}g`)}
          ${renderStat("Fats", `${entry.fats}g`)}
          ${renderStat("Water", `${entry.water} oz`)}
        </div>
        ${entry.notes ? `<p class="meal-entry__notes">${escapeHtml(entry.notes)}</p>` : ""}
      `;
      article.querySelector(".meal-entry__remove").addEventListener("click", () => deleteEntry(entry.id));
      mealList.appendChild(article);
    });
}

function renderMomentumCalendar() {
  calendarGrid.innerHTML = "";

  const { year, month } = state.calendarView;
  calendarTitle.textContent = new Date(year, month, 1).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric"
  });

  buildCalendarDays(year, month).forEach((day) => {
    const entries = getEntriesForDate(day.dateString);
    const totals = calculateTotals(entries);
    const score = entries.length ? calculateDayScore(totals) : 0;
    const strengthClass = score >= 75 ? "calendar-day--strong" : score >= 25 ? "calendar-day--light" : "calendar-day--none";
    const button = document.createElement("button");
    button.type = "button";
    button.className = `calendar-day ${strengthClass}${day.isCurrentMonth ? "" : " is-outside"}${day.dateString === state.selectedDate ? " is-selected" : ""}`;
    button.innerHTML = `
      <div class="calendar-day__top">
        <span class="calendar-day__date">${day.dayNumber}</span>
        <span class="calendar-day__score">${score}</span>
      </div>
      <div class="calendar-day__stats">
        <span>${entries.length} entr${entries.length === 1 ? "y" : "ies"}</span>
        <span>${totals.calories} kcal</span>
        <span>${totals.protein}g protein</span>
      </div>
    `;

    button.addEventListener("click", () => {
      state.selectedDate = day.dateString;
      state.calendarView = { year: day.year, month: day.month };
      selectedDateInput.value = day.dateString;
      setActiveTab("dashboard");
      saveState();
      render();
    });

    calendarGrid.appendChild(button);
  });
}

function renderCalendarWeekdays() {
  if (calendarWeekdays.childElementCount) {
    return;
  }

  ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].forEach((day) => {
    const label = document.createElement("span");
    label.textContent = day;
    calendarWeekdays.appendChild(label);
  });
}

function renderHistory() {
  historyList.innerHTML = "";

  const groupedEntries = groupEntriesByDate(state.entries);
  const dates = Object.keys(groupedEntries).sort((a, b) => b.localeCompare(a));

  if (!dates.length) {
    const emptyState = document.createElement("article");
    emptyState.className = "empty-state";
    emptyState.innerHTML = "<p>Your history will appear here once you start logging meals.</p>";
    historyList.appendChild(emptyState);
    return;
  }

  dates.forEach((date) => {
    const entries = groupedEntries[date];
    const totals = calculateTotals(entries);
    const card = document.createElement("article");
    card.className = "history-card";

    card.innerHTML = `
      <div class="history-card__header">
        <div>
          <h3 class="history-card__date">${formatDateLong(date)}</h3>
          <p class="history-card__meta">${entries.length} entr${entries.length === 1 ? "y" : "ies"} | ${calculateDayScore(totals)} consistency score</p>
        </div>
        <span class="history-card__count">${totals.calories} kcal</span>
      </div>
      <div class="history-card__stats">
        ${renderHistoryStat("Protein", `${totals.protein}g`)}
        ${renderHistoryStat("Carbs", `${totals.carbs}g`)}
        ${renderHistoryStat("Fats", `${totals.fats}g`)}
        ${renderHistoryStat("Water", `${totals.water} oz`)}
      </div>
      <div class="history-card__entry-list">
        ${entries
          .slice()
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .map((entry) => `<div class="history-card__entry"><span>${escapeHtml(entry.name)} (${entry.type})</span><span>${entry.calories} kcal</span></div>`)
          .join("")}
      </div>
      <div class="history-card__actions">
        <button class="button button--primary history-card__jump" type="button">Open this day</button>
      </div>
    `;

    card.querySelector(".history-card__jump").addEventListener("click", () => {
      state.selectedDate = date;
      selectedDateInput.value = date;
      setActiveTab("dashboard");
      saveState();
      render();
    });

    historyList.appendChild(card);
  });
}

function renderAiResult() {
  if (!latestEstimate) {
    aiResult.innerHTML = `
      <h3 class="ai-result__title">Waiting for a meal description</h3>
      <p class="ai-result__description">Type a meal in plain English and this estimator will break it into likely ingredients and portions.</p>
    `;
    return;
  }

  aiResult.innerHTML = `
    <h3 class="ai-result__title">${escapeHtml(latestEstimate.name)}</h3>
    <p class="ai-result__description">${escapeHtml(latestEstimate.reason)}</p>
    <div class="ai-result__grid">
      ${renderAiStat("Calories", `${latestEstimate.calories}`)}
      ${renderAiStat("Protein", `${latestEstimate.protein}g`)}
      ${renderAiStat("Carbs", `${latestEstimate.carbs}g`)}
      ${renderAiStat("Fats", `${latestEstimate.fats}g`)}
    </div>
    <p class="ai-result__hint">Use estimate in log to copy these numbers into the meal form for today.</p>
  `;
}

function hydrateGoalForm() {
  document.querySelector("#goal-focus").value = state.goals.focus;
  document.querySelector("#goal-calories").value = state.goals.calories;
  document.querySelector("#goal-protein").value = state.goals.protein;
  document.querySelector("#goal-carbs").value = state.goals.carbs;
  document.querySelector("#goal-fats").value = state.goals.fats;
  document.querySelector("#goal-water").value = state.goals.water;
}

function estimateMeal(description) {
  if (!description) {
    return null;
  }

  const normalized = description.toLowerCase();
  const matches = Object.entries(AI_FOOD_LIBRARY).filter(([name]) => normalized.includes(name));

  if (!matches.length) {
    return {
      name: description,
      calories: 420,
      protein: 24,
      carbs: 38,
      fats: 18,
      water: 0,
      reason: "No specific ingredients matched, so this uses a balanced mixed-meal estimate."
    };
  }

  const portionMultiplier = getPortionMultiplier(normalized);
  const matchedNames = [];
  const estimate = matches.reduce((totals, [name, macros]) => {
    matchedNames.push(name);
    return {
      calories: totals.calories + macros.calories,
      protein: totals.protein + macros.protein,
      carbs: totals.carbs + macros.carbs,
      fats: totals.fats + macros.fats,
      water: totals.water + macros.water
    };
  }, { calories: 0, protein: 0, carbs: 0, fats: 0, water: 0 });

  return {
    name: description,
    calories: Math.round(estimate.calories * portionMultiplier),
    protein: Math.round(estimate.protein * portionMultiplier),
    carbs: Math.round(estimate.carbs * portionMultiplier),
    fats: Math.round(estimate.fats * portionMultiplier),
    water: Math.round(estimate.water * portionMultiplier),
    reason: `Estimated from: ${matchedNames.slice(0, 6).join(", ")}${matchedNames.length > 6 ? ", and more" : ""}. Portion adjustment: ${portionMultiplier.toFixed(2)}x.`
  };
}

function getPortionMultiplier(description) {
  let multiplier = 1;
  PORTION_HINTS.forEach((hint) => {
    if (hint.pattern.test(description)) {
      multiplier *= hint.multiplier;
    }
  });

  const numberedServing = description.match(/(\d+)\s*(servings|scoops|cups|slices|pieces|tacos|eggs)/);
  if (numberedServing) {
    multiplier *= Math.max(1, Number(numberedServing[1]));
  }

  return Math.min(Math.max(multiplier, 0.5), 3);
}

function buildProgressConfig(label, current, goal, unit) {
  return { label, current, goal, unit, percent: percentage(current, goal) };
}

function calculateTotals(entries) {
  return entries.reduce((totals, entry) => ({
    calories: totals.calories + entry.calories,
    protein: totals.protein + entry.protein,
    carbs: totals.carbs + entry.carbs,
    fats: totals.fats + entry.fats,
    water: totals.water + entry.water
  }), { calories: 0, protein: 0, carbs: 0, fats: 0, water: 0 });
}

function calculateDayScore(totals) {
  const metrics = [
    percentage(totals.calories, state.goals.calories),
    percentage(totals.protein, state.goals.protein),
    percentage(totals.water, state.goals.water)
  ];
  const normalized = metrics.reduce((sum, metric) => sum + Math.min(metric, 100), 0) / metrics.length;
  return Math.round(normalized);
}

function getEntriesForDate(date) {
  return state.entries.filter((entry) => entry.date === date);
}

function groupEntriesByDate(entries) {
  return entries.reduce((groups, entry) => {
    if (!groups[entry.date]) {
      groups[entry.date] = [];
    }
    groups[entry.date].push(entry);
    return groups;
  }, {});
}

function buildCalendarDays(year, month) {
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const gridStart = new Date(year, month, 1 - startOffset);
  const days = [];

  for (let index = 0; index < 42; index += 1) {
    const current = new Date(gridStart);
    current.setDate(gridStart.getDate() + index);
    days.push({
      dayNumber: current.getDate(),
      month: current.getMonth(),
      year: current.getFullYear(),
      isCurrentMonth: current.getMonth() === month,
      dateString: formatDateKey(current)
    });
  }

  return days;
}

function changeCalendarMonth(offset) {
  const nextDate = new Date(state.calendarView.year, state.calendarView.month + offset, 1);
  state.calendarView = {
    year: nextDate.getFullYear(),
    month: nextDate.getMonth()
  };
  saveState();
  renderMomentumCalendar();
}

function loadState() {
  const today = new Date();
  const fallback = {
    selectedDate: todayString(),
    activeTab: "dashboard",
    calendarView: {
      year: today.getFullYear(),
      month: today.getMonth()
    },
    goals: {
      focus: "Fat loss",
      calories: 2200,
      protein: 180,
      carbs: 220,
      fats: 70,
      water: 100
    },
    entries: []
  };

  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!stored) {
      return fallback;
    }

    return {
      ...fallback,
      ...stored,
      calendarView: stored.calendarView && Number.isInteger(stored.calendarView.year) && Number.isInteger(stored.calendarView.month)
        ? stored.calendarView
        : fallback.calendarView,
      goals: { ...fallback.goals, ...(stored.goals || {}) },
      entries: Array.isArray(stored.entries) ? stored.entries : []
    };
  } catch (error) {
    return fallback;
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function readNumber(selector) {
  return Number(document.querySelector(selector).value || 0);
}

function percentage(current, goal) {
  if (!goal) {
    return 0;
  }
  return Math.round((current / goal) * 100);
}

function describeGoalDelta(goal, current, suffix) {
  if (!goal) {
    return "No goal set";
  }
  const delta = goal - current;
  return delta >= 0 ? `${delta} ${suffix}` : `${Math.abs(delta)} over`;
}

function renderStat(label, value) {
  return `<div class="meal-entry__stat"><strong>${value}</strong><span class="meal-entry__meta">${label}</span></div>`;
}

function renderAiStat(label, value) {
  return `<div class="ai-result__stat"><strong>${value}</strong><span class="meal-entry__meta">${label}</span></div>`;
}

function renderHistoryStat(label, value) {
  return `<div class="history-card__stat"><strong>${value}</strong><span class="meal-entry__meta">${label}</span></div>`;
}

function todayString() {
  return new Date().toISOString().slice(0, 10);
}

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDateLong(dateString) {
  return new Date(`${dateString}T12:00:00`).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric"
  });
}

function formatDateShort(dateString) {
  return new Date(`${dateString}T12:00:00`).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric"
  });
}

function formatEntryTime(isoString) {
  return new Date(isoString).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit"
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
