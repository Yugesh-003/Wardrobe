import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { propertyTestConfig } from '../test-utils/property-test-config';
import type { ClothingItem, WeatherData, CalendarEvent, Outfit, UserPreferences } from './index';

describe('Type System Setup', () => {
  it('should have fast-check configured with minimum 100 iterations', () => {
    expect(propertyTestConfig.numRuns).toBeGreaterThanOrEqual(100);
  });

  it('should be able to generate arbitrary ClothingItem types', () => {
    const clothingItemArb = fc.record({
      id: fc.uuid(),
      type: fc.constantFrom('top', 'bottom', 'outerwear', 'shoes', 'accessory'),
      name: fc.string({ minLength: 1, maxLength: 50 }),
      colors: fc.array(fc.string({ minLength: 3, maxLength: 20 }), { minLength: 1, maxLength: 5 }),
      style: fc.constantFrom('casual', 'business', 'formal', 'athletic', 'streetwear'),
      formality: fc.constantFrom(1, 2, 3, 4, 5),
      season: fc.array(fc.constantFrom('spring', 'summer', 'fall', 'winter'), { minLength: 1, maxLength: 4 }),
      weatherSuitability: fc.record({
        minTemp: fc.integer({ min: -30, max: 30 }),
        maxTemp: fc.integer({ min: -20, max: 40 }),
        waterResistant: fc.boolean(),
        windResistant: fc.boolean(),
      }),
      imageUrl: fc.option(fc.webUrl(), { nil: undefined }),
      lastWorn: fc.option(fc.date(), { nil: undefined }),
      wearCount: fc.nat(),
      preferenceWeight: fc.float({ min: 0, max: 1 }),
    });

    fc.assert(
      fc.property(clothingItemArb, (item) => {
        expect(item).toBeDefined();
        expect(item.id).toBeDefined();
        expect(item.type).toBeDefined();
        return true;
      }),
      propertyTestConfig
    );
  });

  it('should be able to generate arbitrary WeatherData types', () => {
    const weatherDataArb = fc.record({
      temperature: fc.integer({ min: -30, max: 45 }),
      feelsLike: fc.integer({ min: -35, max: 50 }),
      condition: fc.constantFrom('sunny', 'cloudy', 'rainy', 'snowy', 'windy'),
      precipitation: fc.float({ min: 0, max: 100 }),
      windSpeed: fc.float({ min: 0, max: 150 }),
      humidity: fc.integer({ min: 0, max: 100 }),
      timestamp: fc.date(),
    });

    fc.assert(
      fc.property(weatherDataArb, (weather) => {
        expect(weather).toBeDefined();
        expect(weather.temperature).toBeDefined();
        expect(weather.condition).toBeDefined();
        return true;
      }),
      propertyTestConfig
    );
  });
});
