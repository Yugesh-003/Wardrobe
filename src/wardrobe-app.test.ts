import { describe, it, expect, beforeEach } from 'vitest';
import { WardrobeApp } from './wardrobe-app';
import {
  ClothingItem,
  WeatherData,
  CalendarEvent,
  Location,
  OutfitFilters
} from './types';

describe('WardrobeApp', () => {
  let app: WardrobeApp;
  const testLocation: Location = {
    latitude: 40.7128,
    longitude: -74.0060,
    city: 'New York'
  };

  beforeEach(() => {
    app = new WardrobeApp({ location: testLocation });
  });

  describe('Wardrobe Management', () => {
    it('should add a clothing item successfully', () => {
      const item: Omit<ClothingItem, 'id'> = {
        type: 'top',
        name: 'Blue T-Shirt',
        colors: ['blue'],
        style: 'casual',
        formality: 1,
        season: ['spring', 'summer'],
        weatherSuitability: {
          minTemp: 15,
          maxTemp: 30,
          waterResistant: false,
          windResistant: false
        },
        wearCount: 0,
        preferenceWeight: 1.0
      };

      const result = app.addClothingItem(item);
      
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value).toBeDefined();
        expect(typeof result.value).toBe('string');
      }
    });

    it('should retrieve added clothing item', () => {
      const item: Omit<ClothingItem, 'id'> = {
        type: 'bottom',
        name: 'Black Jeans',
        colors: ['black'],
        style: 'casual',
        formality: 2,
        season: ['fall', 'winter', 'spring'],
        weatherSuitability: {
          minTemp: 5,
          maxTemp: 25,
          waterResistant: false,
          windResistant: true
        },
        wearCount: 0,
        preferenceWeight: 1.0
      };

      const addResult = app.addClothingItem(item);
      expect(addResult.success).toBe(true);

      if (addResult.success) {
        const getResult = app.getClothingItem(addResult.value);
        expect(getResult.success).toBe(true);
        if (getResult.success) {
          expect(getResult.value.name).toBe('Black Jeans');
        }
      }
    });

    it('should update a clothing item', () => {
      const item: Omit<ClothingItem, 'id'> = {
        type: 'top',
        name: 'Red Shirt',
        colors: ['red'],
        style: 'casual',
        formality: 2,
        season: ['spring', 'summer'],
        weatherSuitability: {
          minTemp: 15,
          maxTemp: 30,
          waterResistant: false,
          windResistant: false
        },
        wearCount: 0,
        preferenceWeight: 1.0
      };

      const addResult = app.addClothingItem(item);
      expect(addResult.success).toBe(true);

      if (addResult.success) {
        const updateResult = app.updateClothingItem(addResult.value, {
          name: 'Crimson Shirt'
        });
        expect(updateResult.success).toBe(true);

        const getResult = app.getClothingItem(addResult.value);
        if (getResult.success) {
          expect(getResult.value.name).toBe('Crimson Shirt');
        }
      }
    });

    it('should delete a clothing item', () => {
      const item: Omit<ClothingItem, 'id'> = {
        type: 'shoes',
        name: 'White Sneakers',
        colors: ['white'],
        style: 'casual',
        formality: 1,
        season: ['spring', 'summer', 'fall'],
        weatherSuitability: {
          minTemp: 10,
          maxTemp: 35,
          waterResistant: false,
          windResistant: false
        },
        wearCount: 0,
        preferenceWeight: 1.0
      };

      const addResult = app.addClothingItem(item);
      expect(addResult.success).toBe(true);

      if (addResult.success) {
        const deleteResult = app.deleteClothingItem(addResult.value);
        expect(deleteResult.success).toBe(true);

        const getResult = app.getClothingItem(addResult.value);
        expect(getResult.success).toBe(false);
      }
    });

    it('should get all clothing items', () => {
      const item1: Omit<ClothingItem, 'id'> = {
        type: 'top',
        name: 'T-Shirt',
        colors: ['blue'],
        style: 'casual',
        formality: 1,
        season: ['spring', 'summer'],
        weatherSuitability: {
          minTemp: 15,
          maxTemp: 30,
          waterResistant: false,
          windResistant: false
        },
        wearCount: 0,
        preferenceWeight: 1.0
      };

      const item2: Omit<ClothingItem, 'id'> = {
        type: 'bottom',
        name: 'Jeans',
        colors: ['blue'],
        style: 'casual',
        formality: 2,
        season: ['fall', 'winter', 'spring'],
        weatherSuitability: {
          minTemp: 5,
          maxTemp: 25,
          waterResistant: false,
          windResistant: true
        },
        wearCount: 0,
        preferenceWeight: 1.0
      };

      app.addClothingItem(item1);
      app.addClothingItem(item2);

      const result = app.getAllClothingItems();
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.length).toBe(2);
      }
    });
  });

  describe('Outfit Generation', () => {
    beforeEach(() => {
      // Add some items to the wardrobe for outfit generation
      const items: Omit<ClothingItem, 'id'>[] = [
        {
          type: 'top',
          name: 'White T-Shirt',
          colors: ['white'],
          style: 'casual',
          formality: 1,
          season: ['spring', 'summer'],
          weatherSuitability: {
            minTemp: 15,
            maxTemp: 35,
            waterResistant: false,
            windResistant: false
          },
          wearCount: 0,
          preferenceWeight: 1.0
        },
        {
          type: 'bottom',
          name: 'Blue Jeans',
          colors: ['blue'],
          style: 'casual',
          formality: 2,
          season: ['fall', 'winter', 'spring'],
          weatherSuitability: {
            minTemp: 5,
            maxTemp: 25,
            waterResistant: false,
            windResistant: true
          },
          wearCount: 0,
          preferenceWeight: 1.0
        }
      ];

      items.forEach(item => app.addClothingItem(item));
    });

    it('should fail to generate outfits without weather data', async () => {
      const result = await app.generateOutfits();
      expect(result.success).toBe(false);
    });

    it('should generate outfits with manual weather data', async () => {
      const weather: WeatherData = {
        temperature: 20,
        feelsLike: 20,
        condition: 'sunny',
        precipitation: 0,
        windSpeed: 10,
        humidity: 50,
        timestamp: new Date()
      };

      app.setManualWeather(weather);
      
      const result = await app.generateOutfits();
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.length).toBeGreaterThan(0);
      }
    });
  });

  describe('Feedback and Learning', () => {
    it('should record outfit feedback', () => {
      const outfit = {
        id: 'outfit-1',
        items: [],
        occasion: 'casual',
        weather: {
          temperature: 20,
          feelsLike: 20,
          condition: 'sunny' as const,
          precipitation: 0,
          windSpeed: 10,
          humidity: 50,
          timestamp: new Date()
        },
        createdAt: new Date(),
        worn: false
      };

      const result = app.recordOutfitFeedback(outfit, 5);
      expect(result.success).toBe(true);
    });

    it('should record outfit as worn', () => {
      const outfit = {
        id: 'outfit-1',
        items: [],
        occasion: 'casual',
        weather: {
          temperature: 20,
          feelsLike: 20,
          condition: 'sunny' as const,
          precipitation: 0,
          windSpeed: 10,
          humidity: 50,
          timestamp: new Date()
        },
        createdAt: new Date(),
        worn: false
      };

      const result = app.recordOutfitWorn(outfit);
      expect(result.success).toBe(true);
    });
  });

  describe('Notifications', () => {
    it('should create notifications for user actions', () => {
      const item: Omit<ClothingItem, 'id'> = {
        type: 'top',
        name: 'Test Shirt',
        colors: ['blue'],
        style: 'casual',
        formality: 1,
        season: ['spring'],
        weatherSuitability: {
          minTemp: 15,
          maxTemp: 30,
          waterResistant: false,
          windResistant: false
        },
        wearCount: 0,
        preferenceWeight: 1.0
      };

      app.addClothingItem(item);
      
      const notifications = app.getNotifications();
      expect(notifications.length).toBeGreaterThan(0);
      expect(notifications[notifications.length - 1].type).toBe('success');
    });

    it('should clear notifications', () => {
      const item: Omit<ClothingItem, 'id'> = {
        type: 'top',
        name: 'Test Shirt',
        colors: ['blue'],
        style: 'casual',
        formality: 1,
        season: ['spring'],
        weatherSuitability: {
          minTemp: 15,
          maxTemp: 30,
          waterResistant: false,
          windResistant: false
        },
        wearCount: 0,
        preferenceWeight: 1.0
      };

      app.addClothingItem(item);
      expect(app.getNotifications().length).toBeGreaterThan(0);
      
      app.clearNotifications();
      expect(app.getNotifications().length).toBe(0);
    });
  });

  describe('Utility Methods', () => {
    it('should get wardrobe statistics', () => {
      const items: Omit<ClothingItem, 'id'>[] = [
        {
          type: 'top',
          name: 'Shirt 1',
          colors: ['blue'],
          style: 'casual',
          formality: 1,
          season: ['spring'],
          weatherSuitability: {
            minTemp: 15,
            maxTemp: 30,
            waterResistant: false,
            windResistant: false
          },
          wearCount: 5,
          preferenceWeight: 1.0
        },
        {
          type: 'top',
          name: 'Shirt 2',
          colors: ['red'],
          style: 'casual',
          formality: 1,
          season: ['spring'],
          weatherSuitability: {
            minTemp: 15,
            maxTemp: 30,
            waterResistant: false,
            windResistant: false
          },
          wearCount: 2,
          preferenceWeight: 1.0
        },
        {
          type: 'bottom',
          name: 'Pants',
          colors: ['black'],
          style: 'casual',
          formality: 2,
          season: ['fall'],
          weatherSuitability: {
            minTemp: 5,
            maxTemp: 25,
            waterResistant: false,
            windResistant: true
          },
          wearCount: 3,
          preferenceWeight: 1.0
        }
      ];

      items.forEach(item => app.addClothingItem(item));

      const result = app.getWardrobeStats();
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.totalItems).toBe(3);
        expect(result.value.itemsByType['top']).toBe(2);
        expect(result.value.itemsByType['bottom']).toBe(1);
        expect(result.value.mostWornItems.length).toBeGreaterThan(0);
      }
    });

    it('should update location', () => {
      const newLocation: Location = {
        latitude: 51.5074,
        longitude: -0.1278,
        city: 'London'
      };

      app.updateLocation(newLocation);
      
      const config = app.getConfig();
      expect(config.location.city).toBe('London');
    });
  });
});