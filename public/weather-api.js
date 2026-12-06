// Open-Meteo 공개 Forecast API: 여행 후보지 여러 곳의 선택 날짜 예보를 한 번에 조회합니다.
(() => {
  const skyFromCode = (code) => {
    if (code === 0) return "맑음";
    if ([1, 2].includes(code)) return "구름 조금";
    if ([3, 45, 48].includes(code)) return "흐림";
    if ([51, 53, 55, 56, 57].includes(code)) return "이슬비";
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "비";
    if ([71, 73, 75, 77, 85, 86].includes(code)) return "눈";
    if ([95, 96, 99].includes(code)) return "뇌우";
    return "날씨 정보 없음";
  };

  async function fetchWeatherForPlaces(places, date) {
    const chosenDate = new Date(`${date}T12:00:00+09:00`);
    const today = new Date();
    const todayKorea = new Date(today.toLocaleString("en-US", { timeZone: "Asia/Seoul" }));
    todayKorea.setHours(0, 0, 0, 0);
    const maxDate = new Date(todayKorea);
    maxDate.setDate(maxDate.getDate() + 15);
    if (Number.isNaN(chosenDate.getTime()) || chosenDate < todayKorea || chosenDate > maxDate) {
      throw new Error("실시간 예보는 오늘부터 16일 안의 날짜만 조회할 수 있어요.");
    }

    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", places.map((place) => place.lat).join(","));
    url.searchParams.set("longitude", places.map((place) => place.lon).join(","));
    url.searchParams.set("daily", "temperature_2m_max,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,weather_code");
    url.searchParams.set("wind_speed_unit", "ms");
    url.searchParams.set("timezone", "Asia/Seoul");
    url.searchParams.set("start_date", date);
    url.searchParams.set("end_date", date);

    const response = await fetch(url);
    if (!response.ok) throw new Error("날씨 API 응답을 받지 못했어요.");
    const payload = await response.json();
    const locations = Array.isArray(payload) ? payload : [payload];
    return locations.map((location, index) => {
      if (!location.daily?.time?.length) return null;
      const daily = location.daily;
      return {
        name: places[index].name,
        temp: daily.temperature_2m_max?.[0],
        rain: daily.precipitation_probability_max?.[0] ?? 0,
        rainfall: daily.precipitation_sum?.[0] ?? 0,
        wind: daily.wind_speed_10m_max?.[0],
        sky: skyFromCode(daily.weather_code?.[0]),
        isLive: true,
      };
    }).filter(Boolean);
  }

  window.fetchWeatherForPlaces = fetchWeatherForPlaces;
})();

