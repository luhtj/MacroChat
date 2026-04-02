state.favorites = Array.isArray(state.favorites) ? state.favorites : [];
state.plans = Array.isArray(state.plans) ? state.plans : [];
state.weights = Array.isArray(state.weights) ? state.weights : [];
state.workouts = Array.isArray(state.workouts) ? state.workouts : [];

const saveFavoriteFromFormButton2 = document.querySelector("#save-favorite-from-form");
const aiSaveFavoriteButton2 = document.querySelector("#ai-save-favorite");
const weightForm2 = document.querySelector("#weight-form");
const workoutForm2 = document.querySelector("#workout-form");
const planForm2 = document.querySelector("#plan-form");
const planFavoriteSelect2 = document.querySelector("#plan-favorite");
const planDateInput2 = document.querySelector("#plan-date");
const favoriteQuickList2 = document.querySelector("#favorite-quick-list");
const favoriteLibrary2 = document.querySelector("#favorite-library");
const planList2 = document.querySelector("#plan-list");
const groceryList2 = document.querySelector("#grocery-list");
const weightSummary2 = document.querySelector("#weight-summary");
const weightLog2 = document.querySelector("#weight-log");
const workoutLog2 = document.querySelector("#workout-log");
const calorieChart2 = document.querySelector("#calorie-chart");
const proteinChart2 = document.querySelector("#protein-chart");
const weightChart2 = document.querySelector("#weight-chart");
const todaySnapshot2 = document.querySelector("#today-snapshot");
const macroRings2 = document.querySelector("#macro-rings");
const dashboardTrends2 = document.querySelector("#dashboard-trends");

planDateInput2.value = state.selectedDate;
selectedDateInput.addEventListener("change", () => {
  planDateInput2.value = selectedDateInput.value;
});

saveFavoriteFromFormButton2.addEventListener("click", () => {
  const draft = getEnhancedMealDraft();
  if (!draft) return;
  upsertFavorite(draft);
  saveState();
  render();
});

aiSaveFavoriteButton2.addEventListener("click", () => {
  if (!latestEstimate) return;
  upsertFavorite({
    name: latestEstimate.name,
    type: "Favorite",
    calories: latestEstimate.calories,
    protein: latestEstimate.protein,
    carbs: latestEstimate.carbs,
    fats: latestEstimate.fats,
    water: latestEstimate.water,
    ingredients: latestEstimate.ingredients.join(", "),
    notes: latestEstimate.reason
  });
  saveState();
  render();
});

weightForm2.addEventListener("submit", (event) => {
  event.preventDefault();
  const weight = Number(document.querySelector("#weight-value").value || 0);
  if (!weight) return;
  const existing = state.weights.find((item) => item.date === state.selectedDate);
  if (existing) {
    existing.weight = weight;
  } else {
    state.weights.push({ id: crypto.randomUUID(), date: state.selectedDate, weight, createdAt: new Date().toISOString() });
  }
  weightForm2.reset();
  saveState();
  render();
});

workoutForm2.addEventListener("submit", (event) => {
  event.preventDefault();
  const type = document.querySelector("#workout-type").value.trim();
  if (!type) return;
  state.workouts.push({
    id: crypto.randomUUID(),
    date: state.selectedDate,
    type,
    duration: Number(document.querySelector("#workout-duration").value || 0),
    intensity: document.querySelector("#workout-intensity").value,
    notes: document.querySelector("#workout-notes").value.trim(),
    createdAt: new Date().toISOString()
  });
  workoutForm2.reset();
  saveState();
  render();
});

planForm2.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!planFavoriteSelect2.value) return;
  state.plans.push({
    id: crypto.randomUUID(),
    favoriteId: planFavoriteSelect2.value,
    servings: Math.max(1, Number(document.querySelector("#plan-servings").value || 1)),
    date: planDateInput2.value || state.selectedDate
  });
  planForm2.reset();
  planDateInput2.value = state.selectedDate;
  document.querySelector("#plan-servings").value = 1;
  saveState();
  render();
});

const oldApplyEstimateToLog = applyEstimateToLog;
applyEstimateToLog = function () {
  oldApplyEstimateToLog();
  if (latestEstimate) {
    document.querySelector("#meal-ingredients").value = latestEstimate.ingredients.join(", ");
  }
};

const oldRenderAiResult = renderAiResult;
renderAiResult = function () {
  oldRenderAiResult();
  if (latestEstimate) {
    aiResult.insertAdjacentHTML("beforeend", `<p class="ai-result__hint">Estimated ingredients: ${escapeHtml(latestEstimate.ingredients.join(", ") || "mixed meal")}</p>`);
  }
};

renderTopMetrics = function (totals, count) {
  topMetrics.innerHTML = "";
  const workouts = getWorkoutsForDate2(state.selectedDate);
  [
    { label: "Calories", value: `${totals.calories}`, detail: describeGoalDelta(state.goals.calories, totals.calories, "remaining") },
    { label: "Protein", value: `${totals.protein}g`, detail: describeGoalDelta(state.goals.protein, totals.protein, "to target") },
    { label: "Water", value: `${totals.water} oz`, detail: describeGoalDelta(state.goals.water, totals.water, "to goal") },
    { label: "Training", value: workouts.length ? workouts[0].type : "Rest", detail: workouts.length ? `${workouts.length} workout logged` : `${count} food entries` }
  ].forEach((card) => {
    const node = metricCardTemplate.content.firstElementChild.cloneNode(true);
    node.querySelector(".metric-card__label").textContent = card.label;
    node.querySelector(".metric-card__value").textContent = card.value;
    node.querySelector(".metric-card__detail").textContent = card.detail;
    topMetrics.appendChild(node);
  });
};

renderInsight = function (totals) {
  const workouts = getWorkoutsForDate2(state.selectedDate);
  const weight = getWeightForDate2(state.selectedDate);
  const proteinProgress = percentage(totals.protein, state.goals.protein);
  const calorieProgress = percentage(totals.calories, state.goals.calories);
  const waterProgress = percentage(totals.water, state.goals.water);
  let message = "You have a clean slate today. Log your first meal and today’s progress will start to take shape.";
  if (workouts.length && totals.calories === 0) {
    message = "Workout logged, but no food yet. Start with protein and carbs so recovery does not get pushed too late.";
  } else if (workouts.length && proteinProgress < 70) {
    message = "Training day plus low protein is your biggest gap right now. Prioritize a protein-heavy meal before anything else.";
  } else if (proteinProgress < 60 && calorieProgress > 50) {
    message = "Calories are coming in, but protein is trailing. Shift the next meal toward lean protein instead of extra snack calories.";
  } else if (waterProgress < 50) {
    message = "Hydration is behind pace. Getting water in now will make the rest of the day easier to finish well.";
  } else if (proteinProgress >= 100 && calorieProgress <= 100) {
    message = "Strong day so far. Protein is already handled without overshooting calories.";
  }
  dailyInsight.innerHTML = `<strong>${state.goals.focus}</strong><br>${message}<br>${weight ? `Scale weight today: ${weight.weight.toFixed(1)} lb.` : "No weight logged today."}`;
};

renderMealList = function (entries) {
  mealList.innerHTML = "";
  if (!entries.length) {
    mealList.appendChild(buildEmptyState2(`No entries for ${formatDateLong(state.selectedDate)} yet. Add a meal above to start building your day.`));
    return;
  }
  entries.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).forEach((entry) => {
    const article = document.createElement("article");
    article.className = "meal-entry";
    article.innerHTML = `
      <div class="meal-entry__header">
        <div>
          <h3 class="meal-entry__title">${escapeHtml(entry.name)}</h3>
          <span class="meal-entry__type">${entry.type}</span>
        </div>
        <div class="entry-actions">
          <button class="meal-entry__favorite" type="button">Save as favorite</button>
          <button class="meal-entry__remove" type="button">Remove</button>
        </div>
      </div>
      <p class="meal-entry__meta">${formatEntryTime(entry.createdAt)}</p>
      <div class="meal-entry__body">
        ${renderStat("Calories", `${entry.calories}`)}
        ${renderStat("Protein", `${entry.protein}g`)}
        ${renderStat("Carbs", `${entry.carbs}g`)}
        ${renderStat("Fats", `${entry.fats}g`)}
        ${renderStat("Water", `${entry.water} oz`)}
      </div>
      ${entry.ingredients ? `<p class="meal-entry__notes"><strong>Ingredients:</strong> ${escapeHtml(entry.ingredients)}</p>` : ""}
      ${entry.notes ? `<p class="meal-entry__notes">${escapeHtml(entry.notes)}</p>` : ""}
    `;
    article.querySelector(".meal-entry__remove").addEventListener("click", () => deleteEntry(entry.id));
    article.querySelector(".meal-entry__favorite").addEventListener("click", () => {
      upsertFavorite(entry);
      saveState();
      render();
    });
    mealList.appendChild(article);
  });
};

renderMomentumCalendar = function () {
  calendarGrid.innerHTML = "";
  const { year, month } = state.calendarView;
  calendarTitle.textContent = new Date(year, month, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" });
  buildCalendarDays(year, month).forEach((day) => {
    const entries = getEntriesForDate(day.dateString);
    const workouts = getWorkoutsForDate2(day.dateString);
    const totals = calculateTotals(entries);
    const score = entries.length ? calculateDayScore2(totals, workouts.length > 0) : 0;
    const strengthClass = score >= 75 ? "calendar-day--strong" : score >= 25 ? "calendar-day--light" : "calendar-day--none";
    const button = document.createElement("button");
    button.type = "button";
    button.className = `calendar-day ${strengthClass}${day.isCurrentMonth ? "" : " is-outside"}${day.dateString === state.selectedDate ? " is-selected" : ""}${workouts.length ? " calendar-day--training" : ""}`;
    button.innerHTML = `
      <div class="calendar-day__top">
        <span class="calendar-day__date">${day.dayNumber}</span>
        <span class="calendar-day__score">${score}</span>
      </div>
      <div class="calendar-day__stats">
        <span>${entries.length} entr${entries.length === 1 ? "y" : "ies"}</span>
        <span>${totals.protein}g protein</span>
        <span>${workouts.length ? "Workout logged" : "Rest day"}</span>
      </div>
    `;
    button.addEventListener("click", () => {
      state.selectedDate = day.dateString;
      selectedDateInput.value = day.dateString;
      planDateInput2.value = day.dateString;
      state.calendarView = { year: day.year, month: day.month };
      setActiveTab("dashboard");
      saveState();
      render();
    });
    calendarGrid.appendChild(button);
  });
};

renderHistory = function () {
  historyList.innerHTML = "";
  const groupedEntries = groupEntriesByDate(state.entries);
  const groupedWorkouts = groupEntriesByDate(state.workouts);
  const weightDates = Object.fromEntries(state.weights.map((item) => [item.date, item]));
  const dates = Array.from(new Set([...Object.keys(groupedEntries), ...Object.keys(groupedWorkouts), ...Object.keys(weightDates)])).sort((a, b) => b.localeCompare(a));
  if (!dates.length) {
    historyList.appendChild(buildEmptyState2("Your history will appear here once you start logging meals, workouts, or weight."));
    return;
  }
  dates.forEach((date) => {
    const entries = groupedEntries[date] || [];
    const workouts = groupedWorkouts[date] || [];
    const weight = weightDates[date];
    const totals = calculateTotals(entries);
    const card = document.createElement("article");
    card.className = "history-card";
    card.innerHTML = `
      <div class="history-card__header">
        <div>
          <h3 class="history-card__date">${formatDateLong(date)}</h3>
          <p class="history-card__meta">${entries.length} food entr${entries.length === 1 ? "y" : "ies"} | ${workouts.length} workout${workouts.length === 1 ? "" : "s"}</p>
        </div>
        <span class="history-card__count">${totals.calories} kcal</span>
      </div>
      <div class="history-card__stats">
        ${renderHistoryStat("Protein", `${totals.protein}g`)}
        ${renderHistoryStat("Carbs", `${totals.carbs}g`)}
        ${renderHistoryStat("Weight", weight ? `${weight.weight.toFixed(1)} lb` : "--")}
        ${renderHistoryStat("Training", workouts.length ? "Yes" : "Rest")}
      </div>
      <div class="history-card__entry-list">
        ${(entries.length ? entries : [{ name: "No food logged", type: "", calories: "--" }]).map((entry) => `<div class="history-card__entry"><span>${escapeHtml(entry.name)} ${entry.type ? `(${entry.type})` : ""}</span><span>${entry.calories} ${entry.calories === "--" ? "" : "kcal"}</span></div>`).join("")}
      </div>
      ${workouts.length ? `<p class="history-card__notes">Workout: ${escapeHtml(workouts.map((entry) => entry.type).join(", "))}</p>` : ""}
      <div class="history-card__actions">
        <button class="button button--primary history-card__jump" type="button">Open this day</button>
      </div>
    `;
    card.querySelector(".history-card__jump").addEventListener("click", () => {
      state.selectedDate = date;
      selectedDateInput.value = date;
      planDateInput2.value = date;
      setActiveTab("dashboard");
      saveState();
      render();
    });
    historyList.appendChild(card);
  });
};

render = function () {
  const entries = getEntriesForDate(state.selectedDate);
  const totals = calculateTotals(entries);
  renderTopMetrics(totals, entries.length);
  renderProgress(totals);
  renderInsight(totals);
  renderMealList(entries);
  renderDashboardVisuals2(totals);
  renderFavorites2();
  renderTodaySnapshot2();
  renderPlans2();
  renderGroceryList2();
  renderWeightSection2();
  renderWorkoutSection2();
  renderCharts2();
  renderMomentumCalendar();
  renderHistory();
};

function renderDashboardVisuals2(totals) {
  renderMacroRings2(totals);
  renderDashboardTrends2();
}

function renderMacroRings2(totals) {
  macroRings2.innerHTML = "";
  [
    { label: "Calories", value: totals.calories, goal: state.goals.calories, unit: "kcal", color: "#d66d3d" },
    { label: "Protein", value: totals.protein, goal: state.goals.protein, unit: "g", color: "#1f7a63" },
    { label: "Water", value: totals.water, goal: state.goals.water, unit: "oz", color: "#3b82f6" }
  ].forEach((item) => {
    const percent = Math.min(percentage(item.value, item.goal), 100);
    const card = document.createElement("article");
    card.className = "ring-card";
    card.innerHTML = `
      <p class="ring-card__label">${item.label}</p>
      <div class="ring-graphic" style="--progress:${percent};--ring-color:${item.color}">
        <strong>${percent}%</strong>
      </div>
      <div class="ring-card__detail">${item.value}${item.unit} of ${item.goal}${item.unit}</div>
    `;
    macroRings2.appendChild(card);
  });
}

function renderDashboardTrends2() {
  dashboardTrends2.innerHTML = "";
  [
    { label: "7-Day Calories", series: buildNutritionSeries2("calories"), color: "#d66d3d", unit: "kcal" },
    { label: "7-Day Protein", series: buildNutritionSeries2("protein"), color: "#1f7a63", unit: "g" }
  ].forEach((item) => {
    const series = item.series.slice(-7);
    const card = document.createElement("article");
    card.className = "spark-card";
    card.innerHTML = `
      <p class="spark-card__label">${item.label}</p>
      ${buildSparkSvg2(series, item.color)}
      <div class="spark-card__detail">${series[series.length - 1]?.value ?? 0}${item.unit} latest</div>
    `;
    dashboardTrends2.appendChild(card);
  });
}

function buildSparkSvg2(series, color) {
  if (series.length < 2) {
    return "<div class=\"spark-card__detail\">Need more data</div>";
  }
  const width = 320;
  const height = 120;
  const padding = 12;
  const values = series.map((item) => item.value);
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const points = series.map((item, index) => {
    const x = padding + (index * (width - padding * 2)) / Math.max(series.length - 1, 1);
    const y = height - padding - ((item.value - min) / range) * (height - padding * 2);
    return `${x},${y}`;
  }).join(" ");
  return `
    <svg viewBox="0 0 ${width} ${height}" aria-hidden="true">
      <polyline fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" points="${points}"></polyline>
    </svg>
  `;
}

function renderFavorites2() {
  renderFavoriteGroup2(favoriteQuickList2, true);
  renderFavoriteGroup2(favoriteLibrary2, false);
  renderPlanOptions2();
}

function renderFavoriteGroup2(container, compact) {
  container.innerHTML = "";
  if (!state.favorites.length) {
    container.appendChild(buildEmptyState2("Saved meals will show up here once you save one from the dashboard or AI coach."));
    return;
  }
  state.favorites.forEach((favorite) => {
    const card = document.createElement("article");
    card.className = "favorite-card";
    card.innerHTML = `
      <div class="favorite-card__header">
        <div>
          <h3 class="favorite-card__title">${escapeHtml(favorite.name)}</h3>
          <p class="favorite-card__meta">${favorite.calories} kcal | ${favorite.protein}g protein</p>
        </div>
      </div>
      <p class="favorite-card__ingredients">${favorite.ingredients.length ? escapeHtml(favorite.ingredients.join(", ")) : "No ingredients saved yet."}</p>
      <div class="favorite-card__actions">
        <button class="button button--primary favorite-log" type="button">Log today</button>
        ${compact ? "" : '<button class="button button--ghost favorite-plan" type="button">Plan meal</button>'}
        <button class="button button--ghost favorite-delete" type="button">Delete</button>
      </div>
    `;
    card.querySelector(".favorite-log").addEventListener("click", () => logFavorite2(favorite.id));
    if (!compact) {
      card.querySelector(".favorite-plan").addEventListener("click", () => {
        setActiveTab("planner");
        planFavoriteSelect2.value = favorite.id;
        saveState();
      });
    }
    card.querySelector(".favorite-delete").addEventListener("click", () => {
      state.favorites = state.favorites.filter((item) => item.id !== favorite.id);
      state.plans = state.plans.filter((plan) => plan.favoriteId !== favorite.id);
      saveState();
      render();
    });
    container.appendChild(card);
  });
}

function renderPlanOptions2() {
  const current = planFavoriteSelect2.value;
  planFavoriteSelect2.innerHTML = "";
  if (!state.favorites.length) {
    planFavoriteSelect2.innerHTML = '<option value="">No saved meals yet</option>';
    return;
  }
  state.favorites.forEach((favorite) => {
    const option = document.createElement("option");
    option.value = favorite.id;
    option.textContent = favorite.name;
    planFavoriteSelect2.appendChild(option);
  });
  planFavoriteSelect2.value = state.favorites.some((item) => item.id === current) ? current : state.favorites[0].id;
}

function renderPlans2() {
  planList2.innerHTML = "";
  if (!state.plans.length) {
    planList2.appendChild(buildEmptyState2("Your meal prep plan will appear here once you schedule favorite meals."));
    return;
  }
  state.plans.slice().sort((a, b) => a.date.localeCompare(b.date)).forEach((plan) => {
    const favorite = state.favorites.find((item) => item.id === plan.favoriteId);
    if (!favorite) return;
    const article = document.createElement("article");
    article.className = "stack-card";
    article.innerHTML = `
      <div class="stack-card__header">
        <div>
          <h3>${escapeHtml(favorite.name)}</h3>
          <p>${formatDateLong(plan.date)} | ${plan.servings} serving${plan.servings === 1 ? "" : "s"}</p>
        </div>
        <button class="meal-entry__remove" type="button">Remove</button>
      </div>
      <p>${favorite.calories * plan.servings} planned kcal | ${favorite.protein * plan.servings}g protein</p>
    `;
    article.querySelector("button").addEventListener("click", () => {
      state.plans = state.plans.filter((item) => item.id !== plan.id);
      saveState();
      render();
    });
    planList2.appendChild(article);
  });
}

function renderGroceryList2() {
  groceryList2.innerHTML = "";
  const items = {};
  state.plans.forEach((plan) => {
    const favorite = state.favorites.find((item) => item.id === plan.favoriteId);
    if (!favorite) return;
    (favorite.ingredients.length ? favorite.ingredients : [favorite.name]).forEach((ingredient) => {
      const key = ingredient.trim();
      if (!key) return;
      items[key] = (items[key] || 0) + plan.servings;
    });
  });
  const list = Object.entries(items).sort((a, b) => a[0].localeCompare(b[0]));
  if (!list.length) {
    groceryList2.appendChild(buildEmptyState2("Once you add saved meals to the planner, the grocery list will build itself here."));
    return;
  }
  list.forEach(([ingredient, count]) => {
    const item = document.createElement("div");
    item.className = "grocery-item";
    item.innerHTML = `<strong>${escapeHtml(ingredient)}</strong><span>${count}x</span>`;
    groceryList2.appendChild(item);
  });
}

function renderTodaySnapshot2() {
  const workouts = getWorkoutsForDate2(state.selectedDate);
  const weight = getWeightForDate2(state.selectedDate);
  const weeklyAverage = getWeeklyWeightAverage2(state.selectedDate);
  const totals = calculateTotals(getEntriesForDate(state.selectedDate));
  const items = [
    { label: "Workout", value: workouts.length ? workouts[0].type : "Rest day", detail: workouts.length ? `${workouts[0].duration || 0} min | ${workouts[0].intensity}` : "No workout logged" },
    { label: "Scale", value: weight ? `${weight.weight.toFixed(1)} lb` : "No entry", detail: weeklyAverage ? `7-day avg ${weeklyAverage.toFixed(1)} lb` : "Need more entries" },
    { label: "Protein Reminder", value: buildProteinReminder2(totals, workouts.length), detail: "Based on today’s intake + workout status" }
  ];
  todaySnapshot2.innerHTML = "";
  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "snapshot-card";
    card.innerHTML = `<p class="snapshot-card__label">${item.label}</p><strong class="snapshot-card__value">${item.value}</strong><span class="snapshot-card__detail">${item.detail}</span>`;
    todaySnapshot2.appendChild(card);
  });
}

function renderWeightSection2() {
  const today = getWeightForDate2(state.selectedDate);
  const avg = getWeeklyWeightAverage2(state.selectedDate);
  const trend = getWeightTrend2();
  weightSummary2.innerHTML = `
    <div class="summary-pill"><strong>${today ? `${today.weight.toFixed(1)} lb` : "No entry"}</strong><span>Today</span></div>
    <div class="summary-pill"><strong>${avg ? `${avg.toFixed(1)} lb` : "--"}</strong><span>7-day avg</span></div>
    <div class="summary-pill"><strong>${trend}</strong><span>Trend</span></div>
  `;
  weightLog2.innerHTML = "";
  if (!state.weights.length) {
    weightLog2.appendChild(buildEmptyState2("Weight entries will show up here after you start logging them."));
    return;
  }
  state.weights.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).forEach((entry) => {
    const article = document.createElement("article");
    article.className = "stack-card";
    article.innerHTML = `<div class="stack-card__header"><div><h3>${entry.weight.toFixed(1)} lb</h3><p>${formatDateLong(entry.date)}</p></div><button class="meal-entry__remove" type="button">Remove</button></div>`;
    article.querySelector("button").addEventListener("click", () => {
      state.weights = state.weights.filter((item) => item.id !== entry.id);
      saveState();
      render();
    });
    weightLog2.appendChild(article);
  });
}

function renderWorkoutSection2() {
  workoutLog2.innerHTML = "";
  if (!state.workouts.length) {
    workoutLog2.appendChild(buildEmptyState2("Workout entries will show up here after you log your first session."));
    return;
  }
  state.workouts.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).forEach((entry) => {
    const article = document.createElement("article");
    article.className = "stack-card";
    article.innerHTML = `<div class="stack-card__header"><div><h3>${escapeHtml(entry.type)}</h3><p>${formatDateLong(entry.date)} | ${entry.duration || 0} min | ${entry.intensity}</p></div><button class="meal-entry__remove" type="button">Remove</button></div>${entry.notes ? `<p>${escapeHtml(entry.notes)}</p>` : ""}`;
    article.querySelector("button").addEventListener("click", () => {
      state.workouts = state.workouts.filter((item) => item.id !== entry.id);
      saveState();
      render();
    });
    workoutLog2.appendChild(article);
  });
}

function renderCharts2() {
  renderChart2(calorieChart2, buildNutritionSeries2("calories"), "Calories", "kcal", "#d66d3d");
  renderChart2(proteinChart2, buildNutritionSeries2("protein"), "Protein", "g", "#1f7a63");
  renderChart2(weightChart2, buildWeightSeries2(), "Weight", "lb", "#f0b24d");
}

function renderChart2(container, series, label, unit, color) {
  container.innerHTML = "";
  if (series.length < 2) {
    container.appendChild(buildEmptyState2(`Not enough ${label.toLowerCase()} data yet to draw a chart.`));
    return;
  }
  const width = 620;
  const height = 220;
  const padding = 24;
  const values = series.map((item) => item.value);
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const pts = series.map((item, index) => {
    const x = padding + (index * (width - padding * 2)) / Math.max(series.length - 1, 1);
    const y = height - padding - ((item.value - min) / range) * (height - padding * 2);
    return [x, y];
  });
  container.innerHTML = `
    <div class="chart-card__header"><strong>${label}</strong><span>${series[series.length - 1].value}${unit}</span></div>
    <svg viewBox="0 0 ${width} ${height}" class="chart-svg" aria-label="${label} trend">
      <polyline fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" points="${pts.map((pt) => pt.join(",")).join(" ")}"></polyline>
      ${pts.map((pt) => `<circle cx="${pt[0]}" cy="${pt[1]}" r="4" fill="${color}"></circle>`).join("")}
    </svg>
    <div class="chart-card__labels"><span>${series[0].label}</span><span>${series[series.length - 1].label}</span></div>
  `;
}

function buildNutritionSeries2(metric) {
  return getDateRange2(14).map((date) => ({ label: formatDateShort(date), value: calculateTotals(getEntriesForDate(date))[metric] }));
}

function buildWeightSeries2() {
  return state.weights.slice().sort((a, b) => a.date.localeCompare(b.date)).slice(-14).map((entry) => ({ label: formatDateShort(entry.date), value: Number(entry.weight.toFixed(1)) }));
}

function getDateRange2(count) {
  const base = new Date(`${state.selectedDate}T12:00:00`);
  const dates = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const current = new Date(base);
    current.setDate(base.getDate() - offset);
    dates.push(formatDateKey(current));
  }
  return dates;
}

function getEnhancedMealDraft() {
  const name = document.querySelector("#meal-name").value.trim();
  const calories = Number(document.querySelector("#meal-calories").value || 0);
  if (!name || !calories) return null;
  return {
    name,
    type: document.querySelector("#meal-type").value,
    calories,
    protein: Number(document.querySelector("#meal-protein").value || 0),
    carbs: Number(document.querySelector("#meal-carbs").value || 0),
    fats: Number(document.querySelector("#meal-fats").value || 0),
    water: Number(document.querySelector("#meal-water").value || 0),
    ingredients: document.querySelector("#meal-ingredients").value.trim(),
    notes: document.querySelector("#meal-notes").value.trim()
  };
}

function upsertFavorite(source) {
  const ingredients = splitIngredients2(source.ingredients || source.name);
  const existing = state.favorites.find((item) => item.name.toLowerCase() === source.name.toLowerCase());
  if (existing) {
    Object.assign(existing, { type: source.type || existing.type, calories: source.calories, protein: source.protein, carbs: source.carbs, fats: source.fats, water: source.water, ingredients, notes: source.notes || existing.notes });
    return;
  }
  state.favorites.push({ id: crypto.randomUUID(), name: source.name, type: source.type || "Favorite", calories: source.calories, protein: source.protein, carbs: source.carbs, fats: source.fats, water: source.water, ingredients, notes: source.notes || "" });
}

function logFavorite2(id) {
  const favorite = state.favorites.find((item) => item.id === id);
  if (!favorite) return;
  state.entries.push({ id: crypto.randomUUID(), date: state.selectedDate, name: favorite.name, type: favorite.type || "Favorite", calories: favorite.calories, protein: favorite.protein, carbs: favorite.carbs, fats: favorite.fats, water: favorite.water, ingredients: favorite.ingredients.join(", "), notes: favorite.notes, createdAt: new Date().toISOString() });
  saveState();
  render();
}

function getWorkoutsForDate2(date) {
  return state.workouts.filter((item) => item.date === date);
}

function getWeightForDate2(date) {
  return state.weights.find((item) => item.date === date) || null;
}

function getWeeklyWeightAverage2(referenceDate) {
  const dates = [];
  const base = new Date(`${referenceDate}T12:00:00`);
  for (let offset = 6; offset >= 0; offset -= 1) {
    const current = new Date(base);
    current.setDate(base.getDate() - offset);
    dates.push(formatDateKey(current));
  }
  const values = state.weights.filter((item) => dates.includes(item.date)).map((item) => item.weight);
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

function getWeightTrend2() {
  if (state.weights.length < 2) return "Need data";
  const sorted = state.weights.slice().sort((a, b) => a.date.localeCompare(b.date));
  const delta = sorted[sorted.length - 1].weight - sorted[Math.max(0, sorted.length - 2)].weight;
  if (Math.abs(delta) < 0.1) return "Flat";
  return delta > 0 ? `+${delta.toFixed(1)} lb` : `${delta.toFixed(1)} lb`;
}

function calculateDayScore2(totals, hasWorkout) {
  const base = [percentage(totals.calories, state.goals.calories), percentage(totals.protein, state.goals.protein), percentage(totals.water, state.goals.water)].reduce((sum, value) => sum + Math.min(value, 100), 0) / 3;
  return Math.round(hasWorkout ? Math.min(base + 10, 100) : base);
}

function buildProteinReminder2(totals, workoutCount) {
  if (workoutCount && totals.protein < state.goals.protein * 0.7) return "Protein low";
  if (totals.protein >= state.goals.protein) return "Protein hit";
  return "Keep building";
}

function splitIngredients2(text) {
  return String(text).split(",").map((item) => item.trim()).filter(Boolean);
}

function buildEmptyState2(message) {
  const article = document.createElement("article");
  article.className = "empty-state";
  article.innerHTML = `<p>${message}</p>`;
  return article;
}

renderAiResult();
render();
