import React, { useState } from "react";
import "./App.css";

export default function App() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchWeather = async () => {
    try {
      setLoading(true);
      setError("");
      setWeather(null);

      // Step 1️⃣: Convert city name → coordinates
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${city}`
      );
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        setError("❌ City not found. Try another name.");
        setLoading(false);
        return;
      }

      const { latitude, longitude, name, country } = geoData.results[0];

      // Step 2️⃣: Fetch weather for coordinates
      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
      );
      const weatherData = await weatherRes.json();

      // Determine weather emoji based on weathercode
      const code = weatherData.current_weather.weathercode;
      let emoji = "🌤️"; // default

      if ([0].includes(code)) emoji = "☀️"; // clear sky
      else if ([1, 2, 3].includes(code)) emoji = "⛅"; // partly cloudy
      else if ([45, 48].includes(code)) emoji = "🌫️"; // fog
      else if ([51, 53, 55, 56, 57].includes(code)) emoji = "🌦️"; // drizzle
      else if ([61, 63, 65, 66, 67].includes(code)) emoji = "🌧️"; // rain
      else if ([71, 73, 75, 77].includes(code)) emoji = "❄️"; // snow
      else if ([80, 81, 82].includes(code)) emoji = "🌧️"; // showers
      else if ([95, 96, 99].includes(code)) emoji = "⛈️"; // thunderstorm

      setWeather({
        name,
        country,
        temp: weatherData.current_weather.temperature,
        wind: weatherData.current_weather.windspeed,
        time: weatherData.current_weather.time,
        emoji, // add emoji here
      });

      setLoading(false);
    } catch (err) {
      setError("⚠️ Error fetching weather. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div
      className="app"
      style={{
        background:
          weather && weather.temp < 15
            ? "linear-gradient(to right, #83a4d4, #b6fbff)" // cold (blue)
            : weather && weather.temp > 30
            ? "linear-gradient(to right, #ff9966, #ff5e62)" // hot (orange/red)
            : "linear-gradient(to right, #a1c4fd, #c2e9fb)", // normal (default)
      }}
    >
      <h1>🌤️ Weather Now</h1>
      <div className="search">
        <input
          type="text"
          placeholder="Enter city..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />
        <button onClick={fetchWeather}>Get Weather</button>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}

      {weather && (
        <div className="card">
          <h2>
            {weather.name}, {weather.country}
          </h2>
          <p>
            {weather.emoji} Temperature: {weather.temp} °C
          </p>

          <p>💨 Wind Speed: {weather.wind} km/h</p>
          <p>🕒 Last Updated: {new Date(weather.time).toLocaleString()}</p>
        </div>
      )}
    </div>
  );
}
