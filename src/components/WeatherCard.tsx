import type { WeatherResult } from '../api/weather';
import type { Units } from '../types';
import { describeWeather } from '../weatherDescription';

interface WeatherCardProps {
  weather: WeatherResult;
  units: Units;
  onSave: () => void;
}

export function WeatherCard({ weather, units, onSave }: WeatherCardProps) {
  return (
    <div>
      <p>
        {weather.name}: {Math.round(weather.temperature)}
        {units === 'imperial' ? '°F' : '°C'}, {describeWeather(weather.code)}
      </p>
      <button type="button" onClick={onSave}>
        Save location
      </button>
    </div>
  );
}
