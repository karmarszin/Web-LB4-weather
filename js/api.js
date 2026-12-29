const WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast";
const REVERSE_GEOCODE_URL = "https://api.bigdatacloud.net/data/reverse-geocode-client";

const WEATHER_CODES = {
  0: { description: "Идеально, чтобы прогулять пару и пойти гулять по центру", icon: "☀️" },
  1: { description: "Самое время сделать фото для мамы, что ты не голодаешь", icon: "🌤️" },
  2: { description: "Одевайся слоями - погода нестабильна, как твоё расписание", icon: "⛅" },
  3: { description: "Отличный повод остаться в общаге и «готовиться к сессии»", icon: "☁️" },
  45: { description: "Видимость как у твоих перспектив понять местную бюрократию", icon: "🌫️" },
  48: { description: "На улице холодно, как в деканате в пятницу вечером", icon: "🌫️" },
  51: { description: "Зонт не нужен, но капюшон и грустный плейлист - обязательно", icon: "🌦️" },
  53: { description: "Та самая погода, чтобы сходить за кофе и пожалеть об этом", icon: "🌦️" },
  55: { description: "Даже в автобусе будет сыро, просто смирись", icon: "🌦️" },
  56: { description: "Идти на первую пару? Лучше просто поскользнуться дома", icon: "🌧️" },
  57: { description: "Режим пингвина активирован, береги студенческий", icon: "🌧️" },
  61: { description: "Зонт за 3 евро сегодня героически погибнет", icon: "🌧️" },
  63: { description: "Идеальный день, чтобы наконец разобрать почту от координатора", icon: "🌧️" },
  65: { description: "Даже бесплатная пицца на кампусе того не стоит", icon: "🌧️" },
  66: { description: "Универ подождёт, а травматология по страховке - долго", icon: "🌧️" },
  67: { description: "Выходить только в коньках и с запасом макарон", icon: "🌧️" },
  71: { description: "Красиво, как в кино, пока не намокнут кроссовки", icon: "🌨️" },
  73: { description: "Пора объяснять местным, что ты вообще-то привык к такому", icon: "🌨️" },
  75: { description: "Замело всё, включая твоё желание выходить из комнаты", icon: "❄️" },
  77: { description: "С неба падает мелкий пенопласт - притворись, что это романтично", icon: "❄️" },
  80: { description: "Успеешь добежать, если побежишь как на последний ночной автобус", icon: "🌦️" },
  81: { description: "Включай чайник и сериал, сегодня ты никуда не идёшь", icon: "🌧️" },
  82: { description: "Строй ковчег из чемоданов и коробок от переезда", icon: "🌧️" },
  85: { description: "Транспорт встал - официально разрешено опоздать на семинар", icon: "🌨️" },
  86: { description: "Время проверить, реально ли работает отопление в общаге", icon: "🌨️" },
  95: { description: "Сохрани курсач на всякий случай, вдруг выбьет пробки", icon: "⛈️" },
  96: { description: "Небо кидается льдом - сиди внутри и заваривай лапшу", icon: "⛈️" },
  99: { description: "Апокалипсис за окном, но дедлайн по эссе никто не отменял", icon: "⛈️" },
};

function getWeatherInfo(code) {
  return WEATHER_CODES[code] || { description: "Неизвестно", icon: "🌡️" };
}

function getClothingAdvice(temp) {
  if (temp <= -15) {
    return {
      advice: "Надевай на себя всё, что влезло в чемодан. Да, даже те шерстяные носки",
      icon: "🥶",
    };
  }
  if (temp <= -5) {
    return {
      advice: "Пуховик и шарф до глаз - стиль подождёт, а местные врачи стоят дорого",
      icon: "🧣",
    };
  }
  if (temp <= 5) {
    return {
      advice: "Надень шапку, иначе на созвоне с родителями придётся врать, что ты не простыл",
      icon: "🧥",
    };
  }
  if (temp <= 12) {
    return {
      advice: "Режим капусты: на улице зябко, в аудитории душно, а в общаге как повезёт",
      icon: "🧅",
    };
  }
  if (temp <= 18) {
    return {
      advice: "Худи и лёгкая куртка - идеально для погоды, которая сама не знает, чего хочет",
      icon: "🌤️",
    };
  }
  if (temp <= 24) {
    return {
      advice: "Футболка и удобные кроссовки: самое время намотать 20 тысяч шагов по городу",
      icon: "👟",
    };
  }
  if (temp <= 30) {
    return {
      advice: "Шорты, солнечные очки и вода. Кондиционер в автобусе, скорее всего, не работает",
      icon: "🕶️",
    };
  }
  return {
    advice: "Минимум одежды и максимум тени. Главный аксессуар дня - веер из конспектов",
    icon: "🥵",
  };
}

function formatDayName(dateStr) {
  const parts = dateStr.split("-");
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((date - today) / 86400000);
  if (diff === 0) {
    return "Сегодня";
  }
  if (diff === 1) {
    return "Завтра";
  }
  if (diff === 2) {
    return "Послезавтра";
  }
  return dateStr;
}

async function fetchWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: latitude,
    longitude: longitude,
    current_weather: "true",
    daily: "weathercode,temperature_2m_max,temperature_2m_min",
    timezone: "auto",
    forecast_days: "3",
  });

  const response = await fetch(WEATHER_API_URL + "?" + params.toString());

  if (!response.ok) {
    throw new Error("Не удалось получить прогноз погоды");
  }

  const data = await response.json();

  const current = data.current_weather;
  const currentInfo = getWeatherInfo(current.weathercode);
  const currentAdvice = getClothingAdvice(current.temperature);

  const dailyList = data.daily.time.map(function (date, index) {
    const info = getWeatherInfo(data.daily.weathercode[index]);
    const tempMax = data.daily.temperature_2m_max[index];
    const advice = getClothingAdvice(tempMax);
    return {
      date: date,
      dayName: formatDayName(date),
      tempMax: tempMax,
      tempMin: data.daily.temperature_2m_min[index],
      code: data.daily.weathercode[index],
      description: info.description,
      icon: info.icon,
      advice: advice.advice,
      adviceIcon: advice.icon,
    };
  });

  return {
    current: {
      temperature: current.temperature,
      code: current.weathercode,
      description: currentInfo.description,
      icon: currentInfo.icon,
      advice: currentAdvice.advice,
      adviceIcon: currentAdvice.icon,
    },
    daily: dailyList,
  };
}

async function reverseGeocode(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: latitude,
    longitude: longitude,
    localityLanguage: "ru",
  });

  const response = await fetch(REVERSE_GEOCODE_URL + "?" + params.toString());

  if (!response.ok) {
    throw new Error("Не удалось определить город");
  }

  return response.json();
}
