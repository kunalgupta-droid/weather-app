# Skycast

A weather forecast app made with HTML, Tailwind CSS and JavaScript for knowing real time weather of any location.

## Features
- Search by city, or use your current location
- Today's temperature, wind and humidity, with a °C/°F switch
- 5-day forecast (daily maximum temperature, maximum wind, average humidity)
- Dropdown of your last 5 searched cities (saved in localStorage)
- Warning banner above 40°C or below 0°C
- Background changes with the weather, including animated rain
- Error messages shown on the page

## Setup
No installation or API key is needed.

1. Clone the repository:
   `git clone https://github.com/kunalgupta-droid/weather-app.git`
   (or use *Code → Download ZIP* and extract it)
2. Open the project folder in VS Code.
3. Right-click index.html and choose *Open with Live Server*.
4. Stay connected to the internet, as Tailwind CSS and the weather data load online.

## How to use
1. Type a city name and press **Search**, or choose **Use my location** and allow access.
2. Use **Show °F** to change today's temperature unit.
3. Pick a city from the dropdown to load it again.

## Files
| File | Purpose |
|---|---|
| `index.html` | Page layout |
| `style.css` | Backgrounds and rain animation |
| `script.js` | API calls, rendering, storage and events |

## Credits
Weather and city data from [Open-Meteo](https://open-meteo.com/).

## Notes
Weather data comes from Open-Meteo, so it may differ slightly from other sites.
