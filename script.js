const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const forecast = document.getElementById("forecast");
const unitToggle = document.getElementById("unitToggle");

const saveCityBtn = document.getElementById("saveCityBtn");
const favoriteCities = document.getElementById("favoriteCities");

let isFahrenheit = false;
let currentWeather = null;
let savedCities = JSON.parse(localStorage.getItem("savedCities")) || [];

async function getWeather(city) {
    try {
        message.textContent = "Loading weather...";
        forecast.innerHTML = "";

        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        if (!geoResponse.ok) throw new Error("Network error");

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found");
        }

        const place = geoData.results[0];

        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=7&timezone=auto`
        );

        if (!weatherResponse.ok) throw new Error("Unable to fetch weather");

        currentWeather = await weatherResponse.json();

        cityName.textContent = `${place.name}, ${place.country}`;
        message.textContent = "";

        displayWeather();
        displayForecast();

    } catch (error) {
        message.textContent =
            error.message === "City not found"
                ? "City not found. Please try another city."
                : "Unable to load weather. Check your internet connection.";
    }
}

function convertTemp(celsius) {
    return isFahrenheit ? (celsius * 9 / 5) + 32 : celsius;
}

function getDescription(code) {
    if (code === 0) return "Clear Sky ☀️";
    if (code <= 3) return "Partly Cloudy 🌤️";
    if (code <= 48) return "Foggy 🌫️";
    if (code <= 67) return "Rainy 🌧️";
    if (code <= 77) return "Snowy ❄️";
    if (code <= 82) return "Rain Showers 🌦️";
    if (code <= 99) return "Thunderstorm ⛈️";
    return "Weather Update";
}

function displayWeather() {
    const data = currentWeather.current;

    temperature.textContent =
        `${convertTemp(data.temperature_2m).toFixed(1)}°${isFahrenheit ? "F" : "C"}`;

    description.textContent = getDescription(data.weather_code);
    humidity.textContent = `Humidity: ${data.relative_humidity_2m}%`;
    wind.textContent = `Wind Speed: ${data.wind_speed_10m} km/h`;

    unitToggle.textContent =
        isFahrenheit ? "Switch to °C" : "Switch to °F";
}

function displayForecast() {
    const daily = currentWeather.daily;
    forecast.innerHTML = "";

    daily.time.forEach((date, index) => {
        const max = convertTemp(daily.temperature_2m_max[index]);
        const min = convertTemp(daily.temperature_2m_min[index]);

        const card = document.createElement("div");
        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${new Date(date).toLocaleDateString("en-US", {
                weekday: "short",
                timeZone: "UTC"
            })}</h3>
            <p>${getDescription(daily.weather_code[index])}</p>
            <p>⬆️ ${max.toFixed(1)}°</p>
            <p>⬇️ ${min.toFixed(1)}°</p>
        `;

        forecast.appendChild(card);
    });
}

// Search city
searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();

    if (city) {
        getWeather(city);
    } else {
        message.textContent = "Please enter a city name.";
    }
});

cityInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") searchBtn.click();
});

// Temperature toggle
unitToggle.addEventListener("click", () => {
    if (!currentWeather) return;

    isFahrenheit = !isFahrenheit;
    displayWeather();
    displayForecast();
});

// Save favourite city
saveCityBtn.addEventListener("click", () => {
    const city = cityName.textContent.trim();

    if (!currentWeather || !city) {
        message.textContent = "Search a city first!";
        return;
    }

    if (savedCities.includes(city)) {
        message.textContent = "City already saved!";
        return;
    }

    savedCities.push(city);
    localStorage.setItem("savedCities", JSON.stringify(savedCities));

    message.textContent = "City saved successfully! ❤️";
    displayFavoriteCities();
});

// Display and manage favourite cities
function displayFavoriteCities() {
    favoriteCities.innerHTML = "";

    savedCities.forEach((city) => {
        const cityItem = document.createElement("div");
        cityItem.className = "favorite-item";

        const cityButton = document.createElement("button");
        cityButton.textContent = "❤️ " + city;

        cityButton.addEventListener("click", () => {
            getWeather(city.split(",")[0]);
        });

        const removeBtn = document.createElement("button");
        removeBtn.textContent = "Remove";

        removeBtn.addEventListener("click", () => {
            savedCities = savedCities.filter(item => item !== city);

            localStorage.setItem(
                "savedCities",
                JSON.stringify(savedCities)
            );

            displayFavoriteCities();
        });

        cityItem.appendChild(cityButton);
        cityItem.appendChild(removeBtn);

        favoriteCities.appendChild(cityItem);
    });
}

displayFavoriteCities();