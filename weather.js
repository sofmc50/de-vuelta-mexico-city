/**
 * Current modelled weather for Mexico City. No API key or visitor location.
 * Data: https://open-meteo.com/ (CC BY 4.0). See https://open-meteo.com/en/docs.
 * Keep visible source attribution beside the weather in the interface.
 */

export const WEATHER_SOURCE_URL = 'https://open-meteo.com/';
export const CITY_TIME_ZONE = 'America/Mexico_City';
export const WEATHER_ENDPOINT = 'https://api.open-meteo.com/v1/forecast?' + new URLSearchParams({
  latitude: '19.4326',
  longitude: '-99.1332',
  current: 'temperature_2m,wind_speed_10m,weather_code,is_day',
  temperature_unit: 'celsius',
  wind_speed_unit: 'kmh',
  timeformat: 'unixtime',
  timezone: CITY_TIME_ZONE,
  forecast_days: '1'
});

const CONDITIONS = new Map([
  [0, 'Clear sky'], [1, 'Mainly clear'], [2, 'Partly cloudy'], [3, 'Overcast'],
  [45, 'Fog'], [48, 'Freezing fog'],
  [51, 'Light drizzle'], [53, 'Moderate drizzle'], [55, 'Dense drizzle'],
  [56, 'Light freezing drizzle'], [57, 'Dense freezing drizzle'],
  [61, 'Light rain'], [63, 'Moderate rain'], [65, 'Heavy rain'],
  [66, 'Light freezing rain'], [67, 'Heavy freezing rain'],
  [71, 'Light snowfall'], [73, 'Moderate snowfall'], [75, 'Heavy snowfall'],
  [77, 'Snow grains'], [80, 'Light rain showers'], [81, 'Moderate rain showers'],
  [82, 'Heavy rain showers'], [85, 'Light snow showers'], [86, 'Heavy snow showers'],
  [95, 'Thunderstorm'], [96, 'Thunderstorm with light hail'],
  [97, 'Heavy thunderstorm'], [99, 'Thunderstorm with heavy hail']
]);

const RAIN_CODES = new Set([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 97, 99]);

/** These are visual moods, not additional measured weather categories. */
export function weatherMood(code) {
  if (code === 0 || code === 1) return 'clear';
  if (RAIN_CODES.has(code)) return 'rain';
  return 'cloud';
}

export class WeatherUnavailableError extends Error {
  constructor(message, code = 'unavailable') {
    super(message);
    this.name = 'WeatherUnavailableError';
    this.code = code;
  }
}

/**
 * @returns {Promise<{temperature:number, wind:number, condition:string,
 *   mood:'rain'|'cloud'|'clear', isDay:boolean, observedAt:string,
 *   timeZone:string, sourceUrl:string}>}
 * temperature is Celsius; wind is km/h. observedAt is a UTC ISO timestamp
 * representing the API's model-valid time, not a weather-station observation.
 * Rejects on failure. The caller must show an honest unavailable state.
 */
export async function fetchCityWeather({ signal, timeoutMs = 8000 } = {}) {
  const controller = new AbortController();
  let timedOut = false;
  const abortFromCaller = () => controller.abort();
  if (signal?.aborted) {
    throw new WeatherUnavailableError('Weather request was cancelled.', 'aborted');
  }
  signal?.addEventListener('abort', abortFromCaller, { once: true });
  const deadline = Number.isFinite(timeoutMs) ? Math.max(1, timeoutMs) : 8000;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, deadline);

  try {
    const response = await fetch(WEATHER_ENDPOINT, {
      signal: controller.signal,
      credentials: 'omit',
      cache: 'no-store',
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) {
      throw new WeatherUnavailableError(`Weather service returned ${response.status}.`, 'http');
    }
    const data = await response.json();
    const current = data?.current;
    const units = data?.current_units;
    const valid = current && !data.error &&
      Number.isFinite(current.temperature_2m) &&
      Number.isFinite(current.wind_speed_10m) && current.wind_speed_10m >= 0 &&
      Number.isInteger(current.weather_code) &&
      (current.is_day === 0 || current.is_day === 1) &&
      Number.isFinite(current.time) && current.time > 0 &&
      units?.temperature_2m === '°C' && units?.wind_speed_10m === 'km/h' &&
      units?.time === 'unixtime';
    if (!valid) {
      throw new WeatherUnavailableError('Weather data were incomplete or unexpected.', 'invalid-data');
    }
    const timestamp = new Date(current.time * 1000);
    if (!Number.isFinite(timestamp.getTime())) {
      throw new WeatherUnavailableError('Weather time was unavailable.', 'invalid-data');
    }
    return {
      temperature: current.temperature_2m,
      wind: current.wind_speed_10m,
      condition: CONDITIONS.get(current.weather_code) || 'Unclassified conditions',
      mood: weatherMood(current.weather_code),
      isDay: current.is_day === 1,
      observedAt: timestamp.toISOString(),
      timeZone: typeof data.timezone === 'string' ? data.timezone : CITY_TIME_ZONE,
      sourceUrl: WEATHER_SOURCE_URL
    };
  } catch (error) {
    if (timedOut) throw new WeatherUnavailableError('Weather request timed out.', 'timeout');
    if (signal?.aborted) throw new WeatherUnavailableError('Weather request was cancelled.', 'aborted');
    if (error instanceof WeatherUnavailableError) throw error;
    if (error instanceof SyntaxError) {
      throw new WeatherUnavailableError('Weather data could not be read.', 'invalid-data');
    }
    throw new WeatherUnavailableError('Weather could not be reached. You can still explore every memory.', 'network');
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abortFromCaller);
  }
}
