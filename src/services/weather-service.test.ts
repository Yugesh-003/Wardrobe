import { describe, it, expect, beforeEach, vi } from 'vitest';
import { WeatherService } from './weather-service.js';
import { WeatherData, Location } from '../types/index.js';

describe('WeatherService', () => {
  let weatherService: WeatherService;
  
  const mockLocation: Location = {
    latitude: 40.7128,
    longitude: -74.0060,
    city: 'New York'
  };

  const mockWeatherData: WeatherData = {
    temperature: 20,
    feelsLike: 18,
    condition: 'sunny',
    precipitation: 0,
    windSpeed: 10,
    humidity: 60,
    timestamp: new Date()
  };

  beforeEach(() => {
    weatherService = new WeatherService();
    vi.clearAllMocks();
  });

  describe('Cache Management', () => {
    it('should return false for isCacheValid when no cache exists', () => {
      expect(weatherService.isCacheValid()).toBe(false);
    });

    it('should return error when getting cached weather with no cache', () => {
      const result = weatherService.getCachedWeather();
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('No cached weather data');
      }
    });

    it('should cache manually set weather data', () => {
      const setResult = weatherService.setManualWeather(mockWeatherData);
      expect(setResult.success).toBe(true);
      
      const getResult = weatherService.getCachedWeather();
      expect(getResult.success).toBe(true);
      if (getResult.success) {
        expect(getResult.value.temperature).toBe(mockWeatherData.temperature);
      }
    });

    it('should validate cache as valid immediately after setting', () => {
      weatherService.setManualWeather(mockWeatherData);
      expect(weatherService.isCacheValid()).toBe(true);
    });

    it('should clear cache when clearCache is called', () => {
      weatherService.setManualWeather(mockWeatherData);
      expect(weatherService.isCacheValid()).toBe(true);
      
      weatherService.clearCache();
      expect(weatherService.isCacheValid()).toBe(false);
    });
  });

  describe('Cache Expiration', () => {
    it('should invalidate cache after 1 hour', () => {
      // Set manual weather
      weatherService.setManualWeather(mockWeatherData);
      expect(weatherService.isCacheValid()).toBe(true);
      
      // Mock time passing (1 hour + 1 second)
      const originalNow = Date.now;
      const startTime = Date.now();
      Date.now = vi.fn(() => startTime + (60 * 60 * 1000) + 1000);
      
      expect(weatherService.isCacheValid()).toBe(false);
      
      // Restore Date.now
      Date.now = originalNow;
    });

    it('should keep cache valid just before 1 hour expires', () => {
      weatherService.setManualWeather(mockWeatherData);
      expect(weatherService.isCacheValid()).toBe(true);
      
      // Mock time passing (59 minutes 59 seconds)
      const originalNow = Date.now;
      const startTime = Date.now();
      Date.now = vi.fn(() => startTime + (59 * 60 * 1000) + 59000);
      
      expect(weatherService.isCacheValid()).toBe(true);
      
      // Restore Date.now
      Date.now = originalNow;
    });
  });

  describe('getCurrentWeather', () => {
    it('should return cached weather if cache is valid', async () => {
      // Set up valid cache
      weatherService.setManualWeather(mockWeatherData);
      
      // getCurrentWeather should return cached data without API call
      const result = await weatherService.getCurrentWeather(mockLocation);
      
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.temperature).toBe(mockWeatherData.temperature);
      }
    });

    it('should return error when API fails and no cache exists', async () => {
      const result = await weatherService.getCurrentWeather(mockLocation);
      
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('Weather API');
      }
    });

    it('should return expired cache when API fails', async () => {
      // Set up cache
      weatherService.setManualWeather(mockWeatherData);
      
      // Expire the cache
      const originalNow = Date.now;
      const startTime = Date.now();
      Date.now = vi.fn(() => startTime + (60 * 60 * 1000) + 1000);
      
      // API will fail, but should return expired cache
      const result = await weatherService.getCurrentWeather(mockLocation);
      
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.temperature).toBe(mockWeatherData.temperature);
      }
      
      // Restore Date.now
      Date.now = originalNow;
    });
  });

  describe('Manual Weather Input', () => {
    it('should accept manual weather data when API is unavailable', () => {
      const manualWeather: WeatherData = {
        temperature: 15,
        feelsLike: 13,
        condition: 'rainy',
        precipitation: 5,
        windSpeed: 20,
        humidity: 80,
        timestamp: new Date()
      };

      const result = weatherService.setManualWeather(manualWeather);
      expect(result.success).toBe(true);

      const cached = weatherService.getCachedWeather();
      expect(cached.success).toBe(true);
      if (cached.success) {
        expect(cached.value.condition).toBe('rainy');
        expect(cached.value.precipitation).toBe(5);
      }
    });
  });
});
