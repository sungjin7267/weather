import { API_KEY, BASE_URL } from "./api.js";

const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const weatherCard = document.getElementById("weatherResult");
const errorMessage = document.getElementById("errorMessage");
const forecastList = document.getElementById("forecastList");
const recentList = document.getElementById("recentList");

let isCelsius = true;

// -------------------------
// 1. 날씨 요청 함수
// -------------------------
async function getWeather(city) {
    errorMessage.textContent = "";

    const url = `${BASE_URL}weather?q=${city}&appid=${API_KEY}&units=metric`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("올바른 도시 이름을 입력하세요!");
    }

    return response.json();
}

// -------------------------
// 2. 예보 요청 함수
// -------------------------
async function getForecast(city) {
    const url = `${BASE_URL}forecast?q=${city}&appid=${API_KEY}&units=metric`;
    const response = await fetch(url);
    const data = await response.json();

    return data.list.filter((_, index) => index % 8 === 0).slice(0, 3);
}

// -------------------------
// 3. 현재 날씨 화면 표시
// -------------------------
function displayWeather(data) {
    weatherCard.classList.remove("hidden");

    document.getElementById("temp").textContent = `온도: ${data.main.temp}°C`;
    document.getElementById("desc").textContent = `상태: ${data.weather[0].description}`;
    document.getElementById("humidity").textContent = `습도: ${data.main.humidity}%`;
    document.getElementById("wind").textContent = `풍속: ${data.wind.speed}m/s`;

    document.getElementById("weatherIcon").src =
        `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    changeBackground(data.weather[0].main);
}

// -------------------------
// 4. 예보 UI 표시
// -------------------------
function displayForecast(list) {
    forecastList.innerHTML = "";

    list.forEach(item => {
        const card = document.createElement("div");
        card.classList.add("forecast-card");

        card.innerHTML = `
            <p>${item.dt_txt.split(" ")[0]}</p>
            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png">
            <p>${item.main.temp}°C</p>
        `;

        forecastList.appendChild(card);
    });
}

// -------------------------
// 5. 단위 변환 기능
// -------------------------
document.getElementById("unitToggle").addEventListener("click", () => {
    const tempText = document.getElementById("temp").textContent;
    let num = parseFloat(tempText.replace(/[^0-9.-]/g, ""));

    if (isCelsius) {
        num = (num * 9/5) + 32;
        document.getElementById("temp").textContent = `온도: ${num.toFixed(1)}°F`;
    } else {
        num = (num - 32) * 5/9;
        document.getElementById("temp").textContent = `온도: ${num.toFixed(1)}°C`;
    }

    isCelsius = !isCelsius;
});

// -------------------------
// 6. 배경 변경
// -------------------------
function changeBackground(weather) {
    const body = document.body;

    const bgMap = {
        Clear: "url('https://source.unsplash.com/1600x900/?sunny')",
        Clouds: "url('https://source.unsplash.com/1600x900/?cloudy')",
        Rain: "url('https://source.unsplash.com/1600x900/?rain')",
        Snow: "url('https://source.unsplash.com/1600x900/?snow')",
        Mist: "url('https://source.unsplash.com/1600x900/?mist')",
        Default: "url('https://source.unsplash.com/1600x900/?weather')",
    };

    body.style.backgroundImage = bgMap[weather] || bgMap["Default"];
}

// -------------------------
// 7. 최근 검색어 저장
// -------------------------
function saveRecent(city) {
    let list = JSON.parse(localStorage.getItem("recent")) || [];

    list = list.filter(item => item !== city);
    list.unshift(city);

    if (list.length > 5) list.pop();

    localStorage.setItem("recent", JSON.stringify(list));
    loadRecent();
}

function loadRecent() {
    const list = JSON.parse(localStorage.getItem("recent")) || [];
    recentList.innerHTML = "";

    list.forEach(city => {
        const btn = document.createElement("button");
        btn.classList.add("recent-btn");
        btn.textContent = city;

        btn.addEventListener("click", () => {
            cityInput.value = city;
            searchWeather();
        });

        recentList.appendChild(btn);
    });
}

loadRecent();

// -------------------------
// 8. 검색 실행
// -------------------------
async function searchWeather() {
    const city = cityInput.value.trim();

    if (city === "") return;

    try {
        const weatherData = await getWeather(city);
        displayWeather(weatherData);

        const forecastData = await getForecast(city);
        displayForecast(forecastData);

        saveRecent(city);
    } catch (error) {
        errorMessage.textContent = error.message;
        weatherCard.classList.add("hidden");
    }
}

// 버튼 이벤트
searchBtn.addEventListener("click", searchWeather);
cityInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") searchWeather();
});
