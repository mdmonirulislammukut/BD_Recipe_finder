const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const limitInput = document.getElementById("limit-input");
const resultsContainer = document.getElementById("results-container");
const showAllContainer = document.getElementById("show-all-container");
const showAllBtn = document.getElementById("show-all-btn");
const statusMessage = document.getElementById("status-message");

let allFetchedMeals = [];
let currentDisplayedCount = 0;

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const typedText = searchInput.value.trim();
  const requestedLimit = parseInt(limitInput.value, 10);

  if (!typedText) {
    showStatus("Please enter a meal name to search.", "warning");
    return;
  }
  clearPreviousResults();
  showStatus("Searching for meals...", "info");

  try {
    const apiUrl = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(typedText)}`;
    const response = await fetch(apiUrl);

    if (!response.ok) {
      throw new Error(`Network response was not ok (Status: ${response.status})`);
    }

    const data = await response.json();

    if (!data.meals) {
      showStatus(`No meals found matching "${typedText}". Try another keyword!`, "danger");
      return;
    }

    allFetchedMeals = data.meals;

    const initialCount = Math.min(requestedLimit, allFetchedMeals.length);
    const initialMeals = allFetchedMeals.slice(0, initialCount);

    renderMeals(initialMeals);
    currentDisplayedCount = initialCount;

    showStatus(
      `Showing ${currentDisplayedCount} of ${allFetchedMeals.length} meal(s) found for "${typedText}".`,
      "success"
    );
    if (allFetchedMeals.length > currentDisplayedCount) {
      showAllContainer.classList.remove("d-none");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });

  } catch (error) {
    console.error("Fetch error:", error);
    showStatus("Failed to fetch meals. Please check your internet connection and try again.", "danger");
  }
});
showAllBtn.addEventListener("click", () => {
  const remainingMeals = allFetchedMeals.slice(currentDisplayedCount);
  renderMeals(remainingMeals);

  currentDisplayedCount = allFetchedMeals.length;
  showAllContainer.classList.add("d-none");

  showStatus(
    `Showing all ${allFetchedMeals.length} meal(s) found.`,
    "success"
  );
});

// Render meal cards into the grid
function renderMeals(meals) {
  meals.forEach((meal) => {
    const col = document.createElement("div");
    col.className = "col-md-6 col-lg-4";
    col.innerHTML = `
      <article class="card h-100 shadow-sm border-0 meal-card">
        <img
          src="${meal.strMealThumb}"
          alt="${meal.strMeal}"
          class="meal-img"
          loading="lazy"
        />
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="badge bg-secondary">ID: ${meal.idMeal}</span>
            <span class="badge bg-info text-dark">${meal.strCategory || "Meal"} • ${meal.strArea || "Global"}</span>
          </div>
          <h2 class="h5 card-title fw-bold text-dark mb-1">${meal.strMeal}</h2>
          <p class="text-muted small mb-3">
            <strong>Meal Title:</strong> ${meal.strMeal}
          </p>
          <h3 class="h6 fw-semibold text-secondary mb-1">Cooking Instructions:</h3>
          <div class="meal-instructions flex-grow-1">
            ${meal.strInstructions || "No cooking instructions available."}
          </div>
        </div>
      </article>
    `;

    resultsContainer.appendChild(col);
  });
}

function clearPreviousResults() {
  resultsContainer.innerHTML = "";
  showAllContainer.classList.add("d-none");
  allFetchedMeals = [];
  currentDisplayedCount = 0;
}

function showStatus(message, type) {
  statusMessage.textContent = message;
  statusMessage.className = `alert alert-${type}`;
  statusMessage.classList.remove("d-none");
}