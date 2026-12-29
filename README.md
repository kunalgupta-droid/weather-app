# Skycast

A weather forecast app made with HTML, Tailwind CSS and JavaScript.

## Features
- Search by city, or use your current location
- Today's temperature, wind and humidity, with a °C/°F switch
- 5-day forecast (daily maximum temperature, maximum wind, average humidity)
- Dropdown of your last 5 searched cities (saved in localStorage)
- Warning banner above 40°C or below 0°C
- Background changes with the weather, including animated rain
- Error messages shown on the page

## Setup
There is nothing to install and no API key to add.

1. Unzip the project.
2. Open the folder in VS Code and start `index.html` with the Live Server extension.
3. An internet connection is needed for Tailwind and the weather data.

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
