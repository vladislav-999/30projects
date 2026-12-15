export type WeatherIcon =
  | 'sun'
  | 'moon'
  | 'cloudSun'
  | 'cloudMoon'
  | 'cloud'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'storm'

/** WMO weather interpretation codes used by Open-Meteo. */
export function describeWeather(code: number, isDay = true): { label: string; icon: WeatherIcon } {
  if (code === 0)
    return { label: isDay ? 'Clear sky' : 'Clear night', icon: isDay ? 'sun' : 'moon' }
  if (code === 1) return { label: 'Mainly clear', icon: isDay ? 'cloudSun' : 'cloudMoon' }
  if (code === 2) return { label: 'Partly cloudy', icon: isDay ? 'cloudSun' : 'cloudMoon' }
  if (code === 3) return { label: 'Overcast', icon: 'cloud' }
  if (code === 45 || code === 48) return { label: 'Fog', icon: 'fog' }
  if (code >= 51 && code <= 57) return { label: 'Drizzle', icon: 'drizzle' }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: code === 65 || code === 82 ? 'Heavy rain' : 'Rain', icon: 'rain' }
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86)
    return { label: 'Snow', icon: 'snow' }
  if (code >= 95) return { label: 'Thunderstorm', icon: 'storm' }
  return { label: 'Unknown', icon: 'cloud' }
}
