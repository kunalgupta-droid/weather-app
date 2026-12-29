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
