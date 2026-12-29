// Weather data: Open-Meteo (free, no API key needed)
const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

const $ = (id) => document.getElementById(id);
let todayCelsius = 0;
let isCelsius = true;
let latestRequest = 0; // lets us ignore replies from older searches

// Map a WMO weather code to a label, icon and background theme
function describe(code) {
  if (code === 0) return ["Clear sky", "☀️", "sunny"];
  if (code <= 2) return ["Partly cloudy", "⛅", "cloudy"];
  if (code === 3) return ["Overcast", "☁️", "cloudy"];
  if (code <= 48) return ["Fog", "🌫️", "cloudy"];
  if (code <= 67 || (code >= 80 && code <= 82)) return ["Rain", "🌧️", "rainy"];
  if (code <= 86) return ["Snow", "❄️", "snowy"];
  return ["Thunderstorm", "⛈️", "rainy"];
}

function showMessage(text, isError = true) {
  const box = $("message");
  box.textContent = text;
  box.className = `mt-2 rounded-lg p-3 ${isError ? "bg-red-100 text-red-800" : "bg-blue-100 text-blue-800"}`;
}

const hideMessage = () => $("message").classList.add("hidden");

// Fetch JSON and turn network or API failures into readable errors
async function getJSON(url, params) {
  let response;
  try {
    response = await fetch(`${url}?${new URLSearchParams(params)}`);
  } catch {
    throw new Error("Could not connect. Check your internet and try again.");
  }
  if (!response.ok) {
    throw new Error(`Weather service error (${response.status}). Please try again shortly.`);
  }
  return response.json();
}

function showTemperature() {
  const value = isCelsius ? todayCelsius : (todayCelsius * 9) / 5 + 32;
  $("temp").textContent = `${value.toFixed(1)}°${isCelsius ? "C" : "F"}`;
  $("unit").textContent = isCelsius ? "Show °F" : "Show °C";
}

// Custom alert banner for extreme heat or cold
function checkExtreme(temp) {
  let text = "";
  if (temp > 40) text = "🔥 Extreme heat: above 40°C. Stay indoors and drink plenty of water.";
  if (temp < 0) text = "🥶 Freezing: below 0°C. Wear warm layers and watch for ice.";
  $("alert").textContent = text;
  $("alert").classList.toggle("hidden", !text);
}

const formatDate = (iso) =>
  new Date(`${iso}T00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

function render(place, data) {
  const now = data.current;
  const [label, icon, theme] = describe(now.weather_code);
  todayCelsius = now.temperature_2m;
  isCelsius = true;

  $("place").textContent = place;
  $("date").textContent = formatDate(now.time.slice(0, 10));
  $("icon").textContent = icon;
  $("condition").textContent = label;
  $("wind").textContent = now.wind_speed_10m;
  $("humidity").textContent = now.relative_humidity_2m;
  document.body.className = `min-h-screen text-slate-900 ${theme}`;
  showTemperature();
  checkExtreme(todayCelsius);
}

// Cards for the next five days (index 0 is today, so it is skipped)
function renderForecast(daily) {
  $("forecast").innerHTML = daily.time.slice(1).map((date, index) => {
    const i = index + 1;
    const [label, icon] = describe(daily.weather_code[i]);
    return `
      <article class="rounded-xl bg-white/95 p-4">
        <h3 class="font-bold">${formatDate(date)}</h3>
        <p class="my-2 text-4xl" role="img" aria-label="${label}">${icon}</p>
        <p>🌡️ ${daily.temperature_2m_max[i]}°C</p>
        <p>💨 ${daily.wind_speed_10m_max[i]} m/s</p>
        <p>💧 ${daily.relative_humidity_2m_mean[i]}%</p>
      </article>`;
  }).join("");
}

async function loadWeather(latitude, longitude, place, request) {
  const data = await getJSON(WEATHER_URL, {
    latitude,
    longitude,
    current: "temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code",
    daily: "weather_code,temperature_2m_max,wind_speed_10m_max,relative_humidity_2m_mean",
    forecast_days: 6,
    wind_speed_unit: "ms",
    timezone: "auto",
  });
  if (request !== latestRequest) return false;

  render(place, data);
  renderForecast(data.daily);
  $("current").classList.remove("hidden");
  $("extended").classList.remove("hidden");
  hideMessage();
  return true;
}

async function searchCity(name) {
  const city = name.trim();
  const request = ++latestRequest;
  if (!city) return showMessage("Please enter a city name.");
  if (!/^[\p{L}\p{M} .,'’-]{2,}$/u.test(city)) {
    return showMessage("Enter a valid city name using letters only.");
  }
  showMessage("Loading weather…", false);
  try {
    const geo = await getJSON(GEO_URL, { name: city, count: 1 });
    if (request !== latestRequest) return;
    if (!geo.results) return showMessage(`No city found for “${city}”. Check the spelling.`);

    const { latitude, longitude, name: found, country } = geo.results[0];
    const place = country ? `${found}, ${country}` : found;
    if (await loadWeather(latitude, longitude, place, request)) saveRecent(city);
  } catch (error) {
    if (request === latestRequest) showMessage(error.message);
  }
}

function useMyLocation() {
  const request = ++latestRequest;
  if (!navigator.geolocation) return showMessage("Your browser does not support location.");
  showMessage("Finding your location…", false);
  navigator.geolocation.getCurrentPosition(
    async ({ coords }) => {
      try {
        await loadWeather(coords.latitude, coords.longitude, "Your location", request);
      } catch (error) {
        if (request === latestRequest) showMessage(error.message);
      }
    },
    () => {
      if (request === latestRequest) showMessage("Location unavailable. Allow access or search by city.");
    },
    { timeout: 10000 }
  );
}

// Recently searched cities are kept in localStorage
function getRecent() {
  try {
    const saved = JSON.parse(localStorage.getItem("recentCities"));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function showRecent() {
  const cities = getRecent();
  const select = $("recent");
  select.classList.toggle("hidden", cities.length === 0);
  select.replaceChildren(new Option("Recently searched cities", ""), ...cities.map((c) => new Option(c, c)));
}

function saveRecent(city) {
  const others = getRecent().filter((c) => c.toLowerCase() !== city.toLowerCase());
  try {
    localStorage.setItem("recentCities", JSON.stringify([city, ...others].slice(0, 5)));
  } catch {
    return; // storage is blocked: the app still works without history
  }
  showRecent();
}

// Event listeners
$("search-form").addEventListener("submit", (event) => {
  event.preventDefault();
  searchCity($("city").value);
});
$("locate").addEventListener("click", useMyLocation);
$("unit").addEventListener("click", () => {
  isCelsius = !isCelsius;
  showTemperature();
});
$("recent").addEventListener("change", (event) => {
  const city = event.target.value;
  if (!city) return;
  $("city").value = city;
  event.target.value = "";
  searchCity(city);
});

showRecent();
