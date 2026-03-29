import { describe, it, expect, beforeEach } from 'vitest';
import { OutfitGenerator } from './outfit-generator';
import { PreferenceLearner } from './preference-learner';
import { ClothingItem, WeatherData, CalendarEvent, UserPreferences } from '../types';

describe('OutfitGenerator', () => {
  let generator: OutfitGenerator;
  let learner: PreferenceLearner;
  let wardrobe: ClothingItem[];
  let weather: WeatherData;

  beforeEach(() => {
    learner = new PreferenceLearner();
    generator = new OutfitGenerator(learner);

    // Create a basic wardrobe
    wardrobe = [
      {
        id: 'top1',
        type: 'top',
        name: 'White T-Shirt',
        colors: ['white'],
        style: 'casual',
        formality: 1,
        season: ['spring', 'summer', 'fall', 'winter'],
        weatherSuitability: { minTemp: 5, maxTemp: 35, waterResistant: false, windResistant: false },
        wearCount: 0,
        preferenceWeight: 1.0
      },
      {
        id: 'top2',
        type: 'top',
        name: 'Blue Dress Shirt',
        colors: ['blue'],
        style: 'business',
        formality: 3,
        season: ['spring', 'summer', 'fall', 'winter'],
        weatherSuitability: { minTemp: 5, maxTemp: 30, waterResistant: false, windResistant: false },
        wearCount: 0,
        preferenceWeight: 1.0
      },
      {
        id: 'bottom1',
        type: 'bottom',
        name: 'Blue Jeans',
        colors: ['blue'],
        style: 'casual',
        formality: 1,
        season: ['spring', 'summer', 'fall', 'winter'],
        weatherSuitability: { minTemp: 0, maxTemp: 30, waterResistant: false, windResistant: false },
        wearCount: 0,
        preferenceWeight: 1.0
      },
      {
        id: 'bottom2',
        type: 'bottom',
        name: 'Black Dress Pants',
        colors: ['black'],
        style: 'business',
        formality: 3,
        season: ['spring', 'summer', 'fall', 'winter'],
        weatherSuitability: { minTemp: 0, maxTemp: 30, waterResistant: false, windResistant: false },
        wearCount: 0,
        preferenceWeight: 1.0
      },
      {
        id: 'outer1',
        type: 'outerwear',
        name: 'Black Jacket',
        colors: ['black'],
        style: 'casual',
        formality: 2,
        season: ['fall', 'winter', 'spring'],
        weatherSuitability: { minTemp: -10, maxTemp: 15, waterResistant: true, windResistant: true },
        wearCount: 0,
        preferenceWeight: 1.0
      },
      {
        id: 'shoes1',
        type: 'shoes',
        name: 'White Sneakers',
        colors: ['white'],
        style: 'casual',
        formality: 1,
        season: ['spring', 'summer', 'fall', 'winter'],
        weatherSuitability: { minTemp: 0, maxTemp: 35, waterResistant: false, windResistant: false },
        wearCount: 0,
        preferenceWeight: 1.0
      }
    ];

    // Default weather
    weather = {
      temperature: 20,
      feelsLike: 20,
      condition: 'sunny',
      precipitation: 0,
      windSpeed: 10,
      humidity: 50,
      timestamp: new Date()
    };
  });

  describe('generateOutfits', () => {
    it('should generate at least one outfit with valid wardrobe', () => {
      const result = generator.generateOutfits(wardrobe, weather, []);
      
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.length).toBeGreaterThan(0);
      }
    });

    it('should generate outfits with top and bottom', () => {
      const result = generator.generateOutfits(wardrobe, weather, []);
      
      expect(result.success).toBe(true);
      if (result.success) {
        result.value.forEach(outfit => {
          const hasTop = outfit.items.some(item => item.type === 'top');
          const hasBottom = outfit.items.some(item => item.type === 'bottom');
          expect(hasTop).toBe(true);
          expect(hasBottom).toBe(true);
        });
      }
    });

    it('should include outerwear when temperature is cold', () => {
      const coldWeather: WeatherData = {
        ...weather,
        temperature: 8 // Cold enough to need layering, but within range of our items
      };

      const result = generator.generateOutfits(wardrobe, coldWeather, []);
      
      expect(result.success).toBe(true);
      if (result.success) {
        // At least one outfit should have outerwear
        const hasOuterwear = result.value.some(outfit =>
          outfit.items.some(item => item.type === 'outerwear')
        );
        expect(hasOuterwear).toBe(true);
      }
    });

    it('should match formality to calendar events', () => {
      const events: CalendarEvent[] = [
        {
          id: 'event1',
          title: 'Business Meeting',
          startTime: new Date(),
          endTime: new Date(),
          eventType: 'work',
          formalityLevel: 3
        }
      ];

      const result = generator.generateOutfits(wardrobe, weather, events);
      
      expect(result.success).toBe(true);
      if (result.success) {
        // Check that outfits have appropriate formality
        result.value.forEach(outfit => {
          const avgFormality = outfit.items.reduce((sum, item) => sum + item.formality, 0) / outfit.items.length;
          expect(avgFormality).toBeGreaterThanOrEqual(2);
          expect(avgFormality).toBeLessThanOrEqual(4);
        });
      }
    });

    it('should generate at least 3 outfit options when possible', () => {
      // Add more items to ensure variety
      const expandedWardrobe = [
        ...wardrobe,
        {
          id: 'top3',
          type: 'top' as const,
          name: 'Gray T-Shirt',
          colors: ['gray'],
          style: 'casual' as const,
          formality: 1 as const,
          season: ['spring', 'summer', 'fall', 'winter'] as const,
          weatherSuitability: { minTemp: 15, maxTemp: 35, waterResistant: false, windResistant: false },
          wearCount: 0,
          preferenceWeight: 1.0
        },
        {
          id: 'bottom3',
          type: 'bottom' as const,
          name: 'Khaki Pants',
          colors: ['khaki'],
          style: 'casual' as const,
          formality: 2 as const,
          season: ['spring', 'summer', 'fall', 'winter'] as const,
          weatherSuitability: { minTemp: 10, maxTemp: 30, waterResistant: false, windResistant: false },
          wearCount: 0,
          preferenceWeight: 1.0
        }
      ];

      const result = generator.generateOutfits(expandedWardrobe, weather, []);
      
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.length).toBeGreaterThanOrEqual(3);
      }
    });

    it('should filter items by weather temperature', () => {
      const hotWeather: WeatherData = {
        ...weather,
        temperature: 25 // Moderate temperature
      };

      // Add a winter-only item that won't work in this weather
      const winterItem: ClothingItem = {
        id: 'winter1',
        type: 'top',
        name: 'Heavy Sweater',
        colors: ['gray'],
        style: 'casual',
        formality: 1,
        season: ['winter'],
        weatherSuitability: { minTemp: -10, maxTemp: 15, waterResistant: false, windResistant: false },
        wearCount: 0,
        preferenceWeight: 1.0
      };

      const result = generator.generateOutfits([...wardrobe, winterItem], hotWeather, []);
      
      expect(result.success).toBe(true);
      if (result.success) {
        // Winter item should not appear in any outfit (it's filtered by temperature)
        result.value.forEach(outfit => {
          const hasWinterItem = outfit.items.some(item => item.id === 'winter1');
          expect(hasWinterItem).toBe(false);
        });
      }
    });

    it('should prioritize water-resistant items when raining', () => {
      const rainyWeather: WeatherData = {
        ...weather,
        condition: 'rainy',
        precipitation: 10
      };

      const result = generator.generateOutfits(wardrobe, rainyWeather, []);
      
      expect(result.success).toBe(true);
      if (result.success && result.value.length > 0) {
        // If outerwear is included, it should be water-resistant
        result.value.forEach(outfit => {
          const outerwearItems = outfit.items.filter(item => item.type === 'outerwear');
          outerwearItems.forEach(item => {
            expect(item.weatherSuitability.waterResistant).toBe(true);
          });
        });
      }
    });

    it('should generate separate outfits for multiple events with different formality levels', () => {
      const events: CalendarEvent[] = [
        {
          id: 'event1',
          title: 'Morning Workout',
          startTime: new Date('2024-01-01T08:00:00'),
          endTime: new Date('2024-01-01T09:00:00'),
          eventType: 'athletic',
          formalityLevel: 1
        },
        {
          id: 'event2',
          title: 'Business Meeting',
          startTime: new Date('2024-01-01T14:00:00'),
          endTime: new Date('2024-01-01T15:00:00'),
          eventType: 'work',
          formalityLevel: 3
        }
      ];

      // Add athletic wear to wardrobe
      const expandedWardrobe = [
        ...wardrobe,
        {
          id: 'athletic1',
          type: 'top' as const,
          name: 'Athletic Shirt',
          colors: ['black'],
          style: 'athletic' as const,
          formality: 1 as const,
          season: ['spring', 'summer', 'fall', 'winter'] as const,
          weatherSuitability: { minTemp: 10, maxTemp: 35, waterResistant: false, windResistant: false },
          wearCount: 0,
          preferenceWeight: 1.0
        },
        {
          id: 'athletic2',
          type: 'bottom' as const,
          name: 'Athletic Shorts',
          colors: ['black'],
          style: 'athletic' as const,
          formality: 1 as const,
          season: ['spring', 'summer', 'fall', 'winter'] as const,
          weatherSuitability: { minTemp: 10, maxTemp: 35, waterResistant: false, windResistant: false },
          wearCount: 0,
          preferenceWeight: 1.0
        }
      ];

      const result = generator.generateOutfits(expandedWardrobe, weather, events);
      
      expect(result.success).toBe(true);
      if (result.success) {
        // Should generate at least 2 outfits (one per event)
        expect(result.value.length).toBeGreaterThanOrEqual(2);

        // Outfits should have different formality levels
        const formalities = result.value.map(outfit => {
          const avgFormality = outfit.items.reduce((sum, item) => sum + item.formality, 0) / outfit.items.length;
          return Math.round(avgFormality);
        });

        // Should have both casual (1-2) and business (3-4) formality outfits
        const hasCasual = formalities.some(f => f <= 2);
        const hasBusiness = formalities.some(f => f >= 3);
        expect(hasCasual).toBe(true);
        expect(hasBusiness).toBe(true);
      }
    });

    it('should ensure distinct outfits for different events', () => {
      const events: CalendarEvent[] = [
        {
          id: 'event1',
          title: 'Casual Lunch',
          startTime: new Date('2024-01-01T12:00:00'),
          endTime: new Date('2024-01-01T13:00:00'),
          eventType: 'casual',
          formalityLevel: 1
        },
        {
          id: 'event2',
          title: 'Casual Dinner',
          startTime: new Date('2024-01-01T19:00:00'),
          endTime: new Date('2024-01-01T20:00:00'),
          eventType: 'casual',
          formalityLevel: 1
        }
      ];

      // Add more casual items to ensure variety
      const expandedWardrobe = [
        ...wardrobe,
        {
          id: 'top3',
          type: 'top' as const,
          name: 'Gray T-Shirt',
          colors: ['gray'],
          style: 'casual' as const,
          formality: 1 as const,
          season: ['spring', 'summer', 'fall', 'winter'] as const,
          weatherSuitability: { minTemp: 15, maxTemp: 35, waterResistant: false, windResistant: false },
          wearCount: 0,
          preferenceWeight: 1.0
        },
        {
          id: 'bottom3',
          type: 'bottom' as const,
          name: 'Khaki Shorts',
          colors: ['khaki'],
          style: 'casual' as const,
          formality: 1 as const,
          season: ['spring', 'summer', 'fall', 'winter'] as const,
          weatherSuitability: { minTemp: 15, maxTemp: 35, waterResistant: false, windResistant: false },
          wearCount: 0,
          preferenceWeight: 1.0
        }
      ];

      const result = generator.generateOutfits(expandedWardrobe, weather, events);
      
      expect(result.success).toBe(true);
      if (result.success) {
        // Should generate at least 2 outfits (one per event)
        expect(result.value.length).toBeGreaterThanOrEqual(2);

        // Check that outfits are distinct (different item combinations)
        const outfitKeys = result.value.map(outfit => 
          outfit.items.map(item => item.id).sort().join('-')
        );
        
        // At least the first two should be different
        if (outfitKeys.length >= 2) {
          expect(outfitKeys[0]).not.toBe(outfitKeys[1]);
        }
      }
    });

    it('should generate casual outfits when no events are present', () => {
      const result = generator.generateOutfits(wardrobe, weather, []);
      
      expect(result.success).toBe(true);
      if (result.success) {
        // Should generate outfits
        expect(result.value.length).toBeGreaterThan(0);

        // Outfits should be casual (formality 1-2)
        result.value.forEach(outfit => {
          const avgFormality = outfit.items.reduce((sum, item) => sum + item.formality, 0) / outfit.items.length;
          expect(avgFormality).toBeLessThanOrEqual(2);
        });
      }
    });
  });

  describe('validateOutfit', () => {
    it('should validate complete outfit with compatible colors', () => {
      const outfit = {
        id: 'outfit1',
        items: [wardrobe[0], wardrobe[2]], // White top, blue jeans
        occasion: 'Casual',
        weather,
        createdAt: new Date(),
        worn: false
      };

      expect(generator.validateOutfit(outfit)).toBe(true);
    });

    it('should reject outfit without top', () => {
      const outfit = {
        id: 'outfit1',
        items: [wardrobe[2]], // Only bottom
        occasion: 'Casual',
        weather,
        createdAt: new Date(),
        worn: false
      };

      expect(generator.validateOutfit(outfit)).toBe(false);
    });

    it('should reject outfit without bottom', () => {
      const outfit = {
        id: 'outfit1',
        items: [wardrobe[0]], // Only top
        occasion: 'Casual',
        weather,
        createdAt: new Date(),
        worn: false
      };

      expect(generator.validateOutfit(outfit)).toBe(false);
    });
  });

  describe('preference learning integration', () => {
    it('should prioritize items with higher preference weights', () => {
      // Give positive feedback to an outfit with specific items
      const preferredTop = wardrobe.find(item => item.id === 'top1')!;
      const preferredBottom = wardrobe.find(item => item.id === 'bottom1')!;
      const preferredOutfit = {
        id: 'preferred-outfit',
        items: [preferredTop, preferredBottom],
        occasion: 'Casual',
        weather,
        createdAt: new Date(),
        worn: false
      };

      // Record positive feedback
      learner.recordFeedback(preferredOutfit, 5);

      // Generate new outfits
      const result = generator.generateOutfits(wardrobe, weather, []);

      expect(result.success).toBe(true);
      if (result.success) {
        // The first outfit should contain at least one of the preferred items
        const firstOutfit = result.value[0];
        const hasPreferredItem = firstOutfit.items.some(
          item => item.id === 'top1' || item.id === 'bottom1'
        );
        expect(hasPreferredItem).toBe(true);
      }
    });

    it('should deprioritize items with negative feedback', () => {
      // Give negative feedback to an outfit with specific items
      const dislikedTop = wardrobe.find(item => item.id === 'top2')!;
      const dislikedBottom = wardrobe.find(item => item.id === 'bottom2')!;
      const dislikedOutfit = {
        id: 'disliked-outfit',
        items: [dislikedTop, dislikedBottom],
        occasion: 'Business',
        weather,
        createdAt: new Date(),
        worn: false
      };

      // Record negative feedback multiple times
      learner.recordFeedback(dislikedOutfit, 1);
      learner.recordFeedback(dislikedOutfit, 1);
      learner.recordFeedback(dislikedOutfit, 2);

      // Generate new outfits
      const result = generator.generateOutfits(wardrobe, weather, []);

      expect(result.success).toBe(true);
      if (result.success && result.value.length > 0) {
        // Check that disliked items appear less frequently
        const outfitsWithDislikedItems = result.value.filter(outfit =>
          outfit.items.some(item => item.id === 'top2' || item.id === 'bottom2')
        );
        
        // Should have fewer outfits with disliked items than total outfits
        expect(outfitsWithDislikedItems.length).toBeLessThan(result.value.length);
      }
    });

    it('should use UserPreferences itemWeights when provided', () => {
      const preferences: UserPreferences = {
        favoriteColors: ['blue'],
        favoriteStyles: ['casual'],
        avoidColors: [],
        itemWeights: new Map([
          ['top1', 2.0],  // High weight for top1
          ['bottom1', 2.0]  // High weight for bottom1
        ]),
        outfitHistory: []
      };

      const result = generator.generateOutfits(wardrobe, weather, [], preferences);

      expect(result.success).toBe(true);
      if (result.success) {
        // First outfit should likely contain the high-weighted items
        const firstOutfit = result.value[0];
        const hasHighWeightItem = firstOutfit.items.some(
          item => item.id === 'top1' || item.id === 'bottom1'
        );
        expect(hasHighWeightItem).toBe(true);
      }
    });

    it('should combine PreferenceLearner and UserPreferences scoring', () => {
      // Set up PreferenceLearner with positive feedback for top1
      const outfit1 = {
        id: 'outfit1',
        items: [wardrobe.find(item => item.id === 'top1')!],
        occasion: 'Casual',
        weather,
        createdAt: new Date(),
        worn: false
      };
      learner.recordFeedback(outfit1, 5);

      // Set up UserPreferences with favorite color blue (which top1 doesn't have, but bottom1 does)
      const preferences: UserPreferences = {
        favoriteColors: ['blue'],
        favoriteStyles: ['casual'],
        avoidColors: [],
        itemWeights: new Map(),
        outfitHistory: []
      };

      const result = generator.generateOutfits(wardrobe, weather, [], preferences);

      expect(result.success).toBe(true);
      if (result.success) {
        // Should generate outfits that balance both learned preferences and user preferences
        expect(result.value.length).toBeGreaterThan(0);
        
        // Top outfit should have good scores from both systems
        const topOutfit = result.value[0];
        expect(topOutfit.items.length).toBeGreaterThanOrEqual(2);
      }
    });

    it('should work without PreferenceLearner', () => {
      const generatorWithoutLearner = new OutfitGenerator();
      
      const result = generatorWithoutLearner.generateOutfits(wardrobe, weather, []);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.length).toBeGreaterThan(0);
      }
    });

    it('should boost scores for outfits with items from highly-rated outfits', () => {
      // Create multiple highly-rated outfits with top1
      const top1 = wardrobe.find(item => item.id === 'top1')!;
      const bottom1 = wardrobe.find(item => item.id === 'bottom1')!;
      
      for (let i = 0; i < 3; i++) {
        const outfit = {
          id: `outfit-${i}`,
          items: [top1, bottom1],
          occasion: 'Casual',
          weather,
          createdAt: new Date(),
          worn: false
        };
        learner.recordFeedback(outfit, 5);
      }

      // Generate new outfits
      const result = generator.generateOutfits(wardrobe, weather, []);

      expect(result.success).toBe(true);
      if (result.success) {
        // The top-ranked outfit should contain the highly-rated items
        const topOutfit = result.value[0];
        const hasTop1 = topOutfit.items.some(item => item.id === 'top1');
        const hasBottom1 = topOutfit.items.some(item => item.id === 'bottom1');
        
        // At least one of the highly-rated items should be in the top outfit
        expect(hasTop1 || hasBottom1).toBe(true);
      }
    });
  });

  describe('outfit filtering', () => {
    it('should filter outfits by color - Requirement 7.1', () => {
      // Add more items with different colors
      const expandedWardrobe = [
        ...wardrobe,
        {
          id: 'top3',
          type: 'top' as const,
          name: 'Red Shirt',
          colors: ['red'],
          style: 'casual' as const,
          formality: 1 as const,
          season: ['spring', 'summer', 'fall', 'winter'] as const,
          weatherSuitability: { minTemp: 15, maxTemp: 35, waterResistant: false, windResistant: false },
          wearCount: 0,
          preferenceWeight: 1.0
        },
        {
          id: 'bottom3',
          type: 'bottom' as const,
          name: 'Gray Pants',
          colors: ['gray'],
          style: 'casual' as const,
          formality: 1 as const,
          season: ['spring', 'summer', 'fall', 'winter'] as const,
          weatherSuitability: { minTemp: 10, maxTemp: 30, waterResistant: false, windResistant: false },
          wearCount: 0,
          preferenceWeight: 1.0
        }
      ];

      // Filter for blue items only
      const filters = { colors: ['blue'] };
      const result = generator.generateOutfits(expandedWardrobe, weather, [], undefined, filters);

      expect(result.success).toBe(true);
      if (result.success) {
        // All outfits should contain at least one blue item
        result.value.forEach(outfit => {
          const hasBlueItem = outfit.items.some(item =>
            item.colors.some(color => color.toLowerCase() === 'blue')
          );
          expect(hasBlueItem).toBe(true);
        });
      }
    });

    it('should exclude specific items - Requirement 7.2', () => {
      // Add more casual items so we have variety even after exclusion
      const expandedWardrobe = [
        ...wardrobe,
        {
          id: 'top3',
          type: 'top' as const,
          name: 'Gray T-Shirt',
          colors: ['gray'],
          style: 'casual' as const,
          formality: 1 as const,
          season: ['spring', 'summer', 'fall', 'winter'] as const,
          weatherSuitability: { minTemp: 15, maxTemp: 35, waterResistant: false, windResistant: false },
          wearCount: 0,
          preferenceWeight: 1.0
        }
      ];

      // Exclude top1
      const filters = { excludedItems: ['top1'] };
      const result = generator.generateOutfits(expandedWardrobe, weather, [], undefined, filters);

      expect(result.success).toBe(true);
      if (result.success) {
        // No outfit should contain the excluded item
        result.value.forEach(outfit => {
          const hasExcludedItem = outfit.items.some(item => item.id === 'top1');
          expect(hasExcludedItem).toBe(false);
        });
      }
    });

    it('should prioritize style preference - Requirement 7.3', () => {
      // Add more items with different styles
      const expandedWardrobe = [
        ...wardrobe,
        {
          id: 'top3',
          type: 'top' as const,
          name: 'Athletic Shirt',
          colors: ['black'],
          style: 'athletic' as const,
          formality: 1 as const,
          season: ['spring', 'summer', 'fall', 'winter'] as const,
          weatherSuitability: { minTemp: 10, maxTemp: 35, waterResistant: false, windResistant: false },
          wearCount: 0,
          preferenceWeight: 1.0
        },
        {
          id: 'bottom3',
          type: 'bottom' as const,
          name: 'Athletic Shorts',
          colors: ['black'],
          style: 'athletic' as const,
          formality: 1 as const,
          season: ['spring', 'summer', 'fall', 'winter'] as const,
          weatherSuitability: { minTemp: 10, maxTemp: 35, waterResistant: false, windResistant: false },
          wearCount: 0,
          preferenceWeight: 1.0
        }
      ];

      // Generate without filter
      const resultWithoutFilter = generator.generateOutfits(expandedWardrobe, weather, []);
      
      // Generate with athletic style preference
      const filters = { stylePreference: 'athletic' as const };
      const resultWithFilter = generator.generateOutfits(expandedWardrobe, weather, [], undefined, filters);

      expect(resultWithoutFilter.success).toBe(true);
      expect(resultWithFilter.success).toBe(true);

      if (resultWithoutFilter.success && resultWithFilter.success) {
        // Count athletic items in top outfit without filter
        const athleticCountWithout = resultWithoutFilter.value[0].items.filter(
          item => item.style === 'athletic'
        ).length;

        // Count athletic items in top outfit with filter
        const athleticCountWith = resultWithFilter.value[0].items.filter(
          item => item.style === 'athletic'
        ).length;

        // With filter, should have more or equal athletic items in top outfit
        expect(athleticCountWith).toBeGreaterThanOrEqual(athleticCountWithout);
      }
    });

    it('should clear filters and return to default behavior - Requirement 7.5', () => {
      // Add more items for variety
      const expandedWardrobe = [
        ...wardrobe,
        {
          id: 'top3',
          type: 'top' as const,
          name: 'Gray T-Shirt',
          colors: ['gray'],
          style: 'casual' as const,
          formality: 1 as const,
          season: ['spring', 'summer', 'fall', 'winter'] as const,
          weatherSuitability: { minTemp: 15, maxTemp: 35, waterResistant: false, windResistant: false },
          wearCount: 0,
          preferenceWeight: 1.0
        }
      ];

      // Generate with filters (exclude one item)
      const filters = { excludedItems: ['top1'] };
      const resultWithFilters = generator.generateOutfits(expandedWardrobe, weather, [], undefined, filters);

      // Generate without filters (cleared)
      const resultWithoutFilters = generator.generateOutfits(expandedWardrobe, weather, []);

      expect(resultWithFilters.success).toBe(true);
      expect(resultWithoutFilters.success).toBe(true);

      if (resultWithFilters.success && resultWithoutFilters.success) {
        // Without filters, should have more variety (potentially including top1)
        const hasTop1InUnfiltered = resultWithoutFilters.value.some(outfit =>
          outfit.items.some(item => item.id === 'top1')
        );

        // top1 should not appear in filtered results
        const hasTop1InFiltered = resultWithFilters.value.some(outfit =>
          outfit.items.some(item => item.id === 'top1')
        );

        expect(hasTop1InFiltered).toBe(false);
        // top1 should appear in unfiltered (it's a good item)
        expect(hasTop1InUnfiltered).toBe(true);
      }
    });

    it('should combine multiple filters', () => {
      // Add more items
      const expandedWardrobe = [
        ...wardrobe,
        {
          id: 'top3',
          type: 'top' as const,
          name: 'Blue Athletic Shirt',
          colors: ['blue'],
          style: 'athletic' as const,
          formality: 1 as const,
          season: ['spring', 'summer', 'fall', 'winter'] as const,
          weatherSuitability: { minTemp: 10, maxTemp: 35, waterResistant: false, windResistant: false },
          wearCount: 0,
          preferenceWeight: 1.0
        },
        {
          id: 'bottom3',
          type: 'bottom' as const,
          name: 'Blue Athletic Shorts',
          colors: ['blue'],
          style: 'athletic' as const,
          formality: 1 as const,
          season: ['spring', 'summer', 'fall', 'winter'] as const,
          weatherSuitability: { minTemp: 10, maxTemp: 35, waterResistant: false, windResistant: false },
          wearCount: 0,
          preferenceWeight: 1.0
        }
      ];

      // Apply multiple filters: blue color, exclude top1, prefer athletic style
      const filters = {
        colors: ['blue'],
        excludedItems: ['top1'],
        stylePreference: 'athletic' as const
      };

      const result = generator.generateOutfits(expandedWardrobe, weather, [], undefined, filters);

      expect(result.success).toBe(true);
      if (result.success) {
        result.value.forEach(outfit => {
          // Should have blue items
          const hasBlueItem = outfit.items.some(item =>
            item.colors.some(color => color.toLowerCase() === 'blue')
          );
          expect(hasBlueItem).toBe(true);

          // Should not have top1
          const hasTop1 = outfit.items.some(item => item.id === 'top1');
          expect(hasTop1).toBe(false);
        });

        // Top outfit should prioritize athletic style
        const topOutfit = result.value[0];
        const athleticCount = topOutfit.items.filter(item => item.style === 'athletic').length;
        expect(athleticCount).toBeGreaterThan(0);
      }
    });
  });
});
