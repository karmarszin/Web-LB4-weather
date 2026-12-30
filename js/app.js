let state = {
  active: null,
  cities: [],
  geoAllowed: false,
};

let geoCoords = null;
let geoLocation = null;

const refreshBtn = document.getElementById("refreshBtn");
const currentTitle = document.getElementById("currentTitle");
const currentForecast = document.getElementById("currentForecast");
const currentEmpty = document.getElementById("currentEmpty");
const cityForm = document.getElementById("cityForm");
const cityInput = document.getElementById("cityInput");
const suggestions = document.getElementById("suggestions");
const cityError = document.getElementById("cityError");
const citiesList = document.getElementById("citiesList");
const citiesEmpty = document.getElementById("citiesEmpty");
const loadingOverlay = document.getElementById("loadingOverlay");
const errorOverlay = document.getElementById("errorOverlay");
const errorMessage = document.getElementById("errorMessage");
const errorClose = document.getElementById("errorClose");

function saveAndRender() {
  saveState(state);
  renderCities();
}

function showLoading() {
  loadingOverlay.hidden = false;
}

function hideLoading() {
  loadingOverlay.hidden = true;
}

function showError(message) {
  errorMessage.textContent = message;
  errorOverlay.hidden = false;
}

function hideError() {
  errorOverlay.hidden = true;
}

function showFormError(message) {
  cityError.textContent = message;
  cityError.hidden = false;
}

function clearFormError() {
  cityError.textContent = "";
  cityError.hidden = true;
}

function hideSuggestions() {
  suggestions.innerHTML = "";
  suggestions.hidden = true;
}

function renderForecast(weather) {
  currentEmpty.hidden = true;
  let html = "";
  weather.daily.forEach(function (day, index) {
    const adviceHtml = index === 0
      ? `<div class="day-advice"><span>${day.adviceIcon}</span>${day.advice}</div>`
      : "";
    html += `
      <article class="${index === 0 ? "day-card today" : "day-card"}">
        <h3 class="day-name">${day.dayName}</h3>
        <div class="day-icon">${day.icon}</div>
        <div class="day-temp">${Math.round(day.tempMax)}°</div>
        <div class="day-desc">${day.description}</div>
        <div class="day-desc">мин ${Math.round(day.tempMin)}°</div>
        ${adviceHtml}
      </article>
    `;
  });
  currentForecast.innerHTML = html;
}

function renderCities() {
  const hasGeoEntry = state.geoAllowed && state.active !== "geo";
  citiesEmpty.hidden = state.cities.length > 0 || hasGeoEntry;

  let html = "";

  if (hasGeoEntry) {
    const geoLabel = geoLocation && geoLocation.city ? geoLocation.city : "Текущее местоположение";
    html += `
      <div class="city-card" data-name="__geo__">
        <div class="city-info">
          <span class="city-name">${geoLabel}</span>
        </div>
        <div class="city-actions">
          <button type="button" class="btn btn-show">Показать</button>
        </div>
      </div>
    `;
  }

  state.cities.forEach(function (name) {
    const active = state.active === name;
    html += `
      <div class="city-card" data-name="${name}">
        <div class="city-info">
          <span class="city-name">${name}</span>
        </div>
        <div class="city-actions">
          <button type="button" class="btn btn-show"${active ? " disabled" : ""}>${active ? "Активен" : "Показать"}</button>
          <button type="button" class="btn btn-remove">Удалить</button>
        </div>
      </div>
    `;
  });

  citiesList.innerHTML = html;
}

async function loadWeather(latitude, longitude) {
  showLoading();
  try {
    const weather = await fetchWeather(latitude, longitude);
    renderForecast(weather);
    hideLoading();
  } catch (err) {
    hideLoading();
    showError(err.message);
  }
}

async function resolveGeoLocation(latitude, longitude) {
  try {
    const data = await reverseGeocode(latitude, longitude);
    geoLocation = {
      city: data.city || data.locality || data.principalSubdivision || "",
      inRomania: data.countryCode === "RO",
    };
  } catch (err) {
    geoLocation = { city: "", inRomania: true };
  }
}

async function loadActive() {
  if (state.active === "geo" && geoCoords) {
    if (geoLocation && !geoLocation.inRomania) {
      currentTitle.textContent = "Текущее местоположение";
      currentForecast.innerHTML = "";
      currentEmpty.textContent = "Вы находитесь не в Румынии";
      currentEmpty.hidden = false;
      return;
    }
    const title = geoLocation && geoLocation.city ? geoLocation.city : "Текущее местоположение";
    currentTitle.textContent = title;
    await loadWeather(geoCoords.latitude, geoCoords.longitude);
    return;
  }

  if (state.active) {
    currentTitle.textContent = state.active;
    const city = findCity(state.active);
    if (city) {
      await loadWeather(city.latitude, city.longitude);
    } else {
      showError("Город не найден");
    }
    return;
  }

  currentTitle.textContent = "Текущее местоположение";
  currentForecast.innerHTML = "";
  currentEmpty.textContent = "Разрешите доступ к геолокации или добавьте город";
  currentEmpty.hidden = false;
}

function attemptGeolocation() {
  if (!navigator.geolocation) {
    state.geoAllowed = false;
    if (state.active === "geo") {
      state.active = state.cities.length > 0 ? state.cities[0] : null;
    }
    saveAndRender();
    loadActive();
    return;
  }

  navigator.geolocation.getCurrentPosition(
    function (position) {
      geoCoords = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };
      state.geoAllowed = true;
      if (state.active === null) {
        state.active = "geo";
      }
      resolveGeoLocation(geoCoords.latitude, geoCoords.longitude).then(function () {
        saveAndRender();
        loadActive();
      });
    },
    function () {
      state.geoAllowed = false;
      if (state.active === "geo") {
        state.active = state.cities.length > 0 ? state.cities[0] : null;
      }
      saveAndRender();
      loadActive();
    },
    { timeout: 10000 }
  );
}

function refreshAll() {
  if (state.active === "geo") {
    if (!navigator.geolocation) {
      loadActive();
      return;
    }
    navigator.geolocation.getCurrentPosition(
      function (position) {
        geoCoords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        resolveGeoLocation(geoCoords.latitude, geoCoords.longitude).then(function () {
          loadActive();
        });
      },
      function () {
        showError("Не удалось получить геолокацию");
      }
    );
    return;
  }
  loadActive();
}

function handleAddCity(event) {
  event.preventDefault();
  const name = cityInput.value.trim();
  hideSuggestions();

  if (!name) {
    showFormError("Введите название города");
    return;
  }

  const city = findCity(name);
  if (!city) {
    showFormError("Город не в Румынии");
    return;
  }

  if (state.active === city.name || state.cities.indexOf(city.name) !== -1) {
    showFormError("Этот город уже добавлен");
    return;
  }

  clearFormError();
  cityInput.value = "";
  state.cities.push(city.name);
  if (state.active === null) {
    state.active = city.name;
  }
  saveAndRender();
  loadActive();
}

function renderSuggestions(list) {
  suggestions.innerHTML = list.map(function (city) {
    return `<li data-name="${city.name}">${city.name}</li>`;
  }).join("");
  suggestions.hidden = false;
}

function handleSuggestionClick(event) {
  const li = event.target.closest("li");
  if (!li) {
    return;
  }
  cityInput.value = li.dataset.name;
  clearFormError();
  hideSuggestions();
}

function handleInput() {
  clearFormError();
  const query = cityInput.value.trim();
  const results = query === "" ? ROMANIAN_CITIES : searchCities(query);
  if (results.length === 0) {
    hideSuggestions();
    return;
  }
  renderSuggestions(results);
}

function handleFocus() {
  if (cityInput.value.trim() === "") {
    renderSuggestions(ROMANIAN_CITIES);
  }
}

function closeSuggestionsOutside(event) {
  if (!event.target.closest(".input-wrap")) {
    hideSuggestions();
  }
}

function switchTo(name) {
  state.active = name === "__geo__" ? "geo" : name;
  saveAndRender();
  loadActive();
}

function removeCity(name) {
  state.cities = state.cities.filter(function (c) {
    return c !== name;
  });
  if (state.active === name) {
    if (state.geoAllowed) {
      state.active = "geo";
    } else {
      state.active = state.cities.length > 0 ? state.cities[0] : null;
    }
  }
  saveAndRender();
  loadActive();
}

function handleCitiesClick(event) {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }
  const card = button.closest(".city-card");
  if (!card) {
    return;
  }
  const name = card.dataset.name;
  if (button.classList.contains("btn-remove")) {
    removeCity(name);
  } else if (button.classList.contains("btn-show")) {
    switchTo(name);
  }
}

function init() {
  const saved = loadState();
  if (saved) {
    state.active = saved.active;
    state.cities = saved.cities || [];
  }

  refreshBtn.addEventListener("click", refreshAll);
  cityForm.addEventListener("submit", handleAddCity);
  cityInput.addEventListener("input", handleInput);
  cityInput.addEventListener("focus", handleFocus);
  suggestions.addEventListener("click", handleSuggestionClick);
  document.addEventListener("click", closeSuggestionsOutside);
  errorClose.addEventListener("click", hideError);
  citiesList.addEventListener("click", handleCitiesClick);

  renderCities();
  attemptGeolocation();
}

init();
