import { WeatherData, Location, Result } from '../types/index.js';

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour in milliseconds

export class WeatherService {
  private cache: WeatherData | null = null;
  private cacheTimestamp: number | null = null;

  /**
   * Get current weather for a location
   * Returns cached data if valid, otherwise fetches from API
   */
  async getCurrentWeather(location: Location): Promise<Result<WeatherData, Error>> {
    // Check if cache is valid
    if (this.isCacheValid()) {
      return { success: true, value: this.cache! };
    }

    // Attempt to fetch weather from API
    try {
      const weatherData = await this.fetchWeatherFromAPI(location);
      
      // Update cache
      this.cache = weatherData;
      this.cacheTimestamp = Date.now();
      
      return { success: true, value: weatherData };
    } catch (error) {
      // If API fails and we have expired cache, return it with a note
      if (this.cache) {
        return { 
          success: true, 
          value: this.cache 
        };
      }
      
      // No cache available, return error for manual input
      return { 
        success: false, 
        error: error instanceof Error ? error : new Error('Weather API unavailable')
      };
    }
  }

  /**
   * Get cached weather data if available
   */
  getCachedWeather(): Result<WeatherData, Error> {
    if (this.cache) {
      return { success: true, value: this.cache };
    }
    
    return { 
      success: false, 
      error: new Error('No cached weather data available')
    };
  }

  /**
   * Check if cached weather data is still valid (less than 1 hour old)
   */
  isCacheValid(): boolean {
    if (!this.cache || !this.cacheTimestamp) {
      return false;
    }
    
    const now = Date.now();
    const age = now - this.cacheTimestamp;
    
    return age < CACHE_TTL_MS;
  }

  /**
   * Fetch weather data from external API
   * This is a placeholder that simulates an API call
   * In production, this would call a real weather API
   */
  private async fetchWeatherFromAPI(location: Location): Promise<WeatherData> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // In production, this would make an actual HTTP request to a weather API
    // For now, we'll throw an error to simulate API unavailability
    // This allows testing of the fallback behavior
    throw new Error('Weather API not configured');
  }

  /**
   * Manually set weather data (for when API is unavailable)
   */
  setManualWeather(weatherData: WeatherData): Result<void, Error> {
    try {
      this.cache = weatherData;
      this.cacheTimestamp = Date.now();
      return { success: true, value: undefined };
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error : new Error('Failed to set manual weather')
      };
    }
  }

  /**
   * Clear the weather cache
   */
  clearCache(): void {
    this.cache = null;
    this.cacheTimestamp = null;
  }
}
