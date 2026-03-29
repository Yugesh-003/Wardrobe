import { describe, it, expect, beforeEach } from 'vitest';
import { PreferenceLearner } from './preference-learner';
import { Outfit, ClothingItem, Rating } from '../types';

describe('PreferenceLearner', () => {
  let learner: PreferenceLearner;

  beforeEach(() => {
    learner = new PreferenceLearner();
  });

  // Helper function to create a test clothing item
  const createTestItem = (id: string, name: string): ClothingItem => ({
    id,
    type: 'top',
    name,
    colors: ['blue'],
    style: 'casual',
    formality: 3,
    season: ['spring', 'fall'],
    weatherSuitability: {
      minTemp: 10,
      maxTemp: 25,
      waterResistant: false,
      windResistant: false,
    },
    wearCount: 0,
    preferenceWeight: 1.0,
  });

  // Helper function to create a test outfit
  const createTestOutfit = (id: string, items: ClothingItem[]): Outfit => ({
    id,
    items,
    occasion: 'casual',
    weather: {
      temperature: 20,
      feelsLike: 20,
      condition: 'sunny',
      precipitation: 0,
      windSpeed: 5,
      humidity: 50,
      timestamp: new Date(),
    },
    createdAt: new Date(),
    worn: false,
  });

  describe('recordFeedback', () => {
    it('should store feedback for an outfit', () => {
      const item = createTestItem('item1', 'Blue Shirt');
      const outfit = createTestOutfit('outfit1', [item]);

      learner.recordFeedback(outfit, 5);

      const feedback = learner.getAllFeedback();
      expect(feedback.has('outfit1')).toBe(true);
      expect(feedback.get('outfit1')?.rating).toBe(5);
    });

    it('should update item weights for positive feedback', () => {
      const item = createTestItem('item1', 'Blue Shirt');
      const outfit = createTestOutfit('outfit1', [item]);

      const initialWeight = learner.getItemWeight('item1');
      learner.recordFeedback(outfit, 5);
      const newWeight = learner.getItemWeight('item1');

      expect(newWeight).toBeGreaterThan(initialWeight);
    });

    it('should decrease item weights for negative feedback', () => {
      const item = createTestItem('item1', 'Blue Shirt');
      const outfit = createTestOutfit('outfit1', [item]);

      const initialWeight = learner.getItemWeight('item1');
      learner.recordFeedback(outfit, 1);
      const newWeight = learner.getItemWeight('item1');

      expect(newWeight).toBeLessThan(initialWeight);
    });

    it('should not change weights for neutral feedback', () => {
      const item = createTestItem('item1', 'Blue Shirt');
      const outfit = createTestOutfit('outfit1', [item]);

      const initialWeight = learner.getItemWeight('item1');
      learner.recordFeedback(outfit, 3);
      const newWeight = learner.getItemWeight('item1');

      expect(newWeight).toBe(initialWeight);
    });
  });

  describe('recordWorn', () => {
    it('should store worn date for an outfit', () => {
      const item = createTestItem('item1', 'Blue Shirt');
      const outfit = createTestOutfit('outfit1', [item]);
      const wornDate = new Date('2024-01-15');

      learner.recordWorn(outfit, wornDate);

      const feedback = learner.getAllFeedback();
      expect(feedback.has('outfit1')).toBe(true);
      expect(feedback.get('outfit1')?.wornDate).toEqual(wornDate);
    });

    it('should preserve existing rating when recording worn date', () => {
      const item = createTestItem('item1', 'Blue Shirt');
      const outfit = createTestOutfit('outfit1', [item]);

      learner.recordFeedback(outfit, 5);
      learner.recordWorn(outfit, new Date('2024-01-15'));

      const feedback = learner.getAllFeedback();
      expect(feedback.get('outfit1')?.rating).toBe(5);
      expect(feedback.get('outfit1')?.wornDate).toBeDefined();
    });
  });

  describe('getPreferenceScore', () => {
    it('should return base score for outfit with no feedback history', () => {
      const item = createTestItem('item1', 'Blue Shirt');
      const outfit = createTestOutfit('outfit1', [item]);

      const score = learner.getPreferenceScore(outfit);

      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThanOrEqual(2);
    });

    it('should return higher score for outfits with positively-rated items', () => {
      const item1 = createTestItem('item1', 'Blue Shirt');
      const item2 = createTestItem('item2', 'Black Pants');
      const outfit1 = createTestOutfit('outfit1', [item1]);
      const outfit2 = createTestOutfit('outfit2', [item1, item2]);

      // Give positive feedback to outfit1
      learner.recordFeedback(outfit1, 5);

      // outfit2 contains item1 which now has higher weight
      const score = learner.getPreferenceScore(outfit2);

      expect(score).toBeGreaterThan(1.0);
    });

    it('should return lower score for outfits with negatively-rated items', () => {
      const item1 = createTestItem('item1', 'Blue Shirt');
      const item2 = createTestItem('item2', 'Black Pants');
      const outfit1 = createTestOutfit('outfit1', [item1]);
      const outfit2 = createTestOutfit('outfit2', [item1, item2]);

      // Give negative feedback to outfit1
      learner.recordFeedback(outfit1, 1);

      // outfit2 contains item1 which now has lower weight
      const score = learner.getPreferenceScore(outfit2);

      expect(score).toBeLessThan(1.0);
    });
  });

  describe('getItemWeight', () => {
    it('should return default weight of 1.0 for new items', () => {
      const weight = learner.getItemWeight('unknown-item');
      expect(weight).toBe(1.0);
    });

    it('should return updated weight after feedback', () => {
      const item = createTestItem('item1', 'Blue Shirt');
      const outfit = createTestOutfit('outfit1', [item]);

      learner.recordFeedback(outfit, 5);

      const weight = learner.getItemWeight('item1');
      expect(weight).toBeGreaterThan(1.0);
    });
  });

  describe('feedback patterns', () => {
    it('should compound positive feedback over multiple ratings', () => {
      const item = createTestItem('item1', 'Blue Shirt');
      const outfit1 = createTestOutfit('outfit1', [item]);
      const outfit2 = createTestOutfit('outfit2', [item]);
      const outfit3 = createTestOutfit('outfit3', [item]);

      learner.recordFeedback(outfit1, 5);
      const weight1 = learner.getItemWeight('item1');

      learner.recordFeedback(outfit2, 5);
      const weight2 = learner.getItemWeight('item1');

      learner.recordFeedback(outfit3, 5);
      const weight3 = learner.getItemWeight('item1');

      expect(weight2).toBeGreaterThan(weight1);
      expect(weight3).toBeGreaterThan(weight2);
    });

    it('should compound negative feedback over multiple ratings', () => {
      const item = createTestItem('item1', 'Blue Shirt');
      const outfit1 = createTestOutfit('outfit1', [item]);
      const outfit2 = createTestOutfit('outfit2', [item]);
      const outfit3 = createTestOutfit('outfit3', [item]);

      learner.recordFeedback(outfit1, 1);
      const weight1 = learner.getItemWeight('item1');

      learner.recordFeedback(outfit2, 1);
      const weight2 = learner.getItemWeight('item1');

      learner.recordFeedback(outfit3, 1);
      const weight3 = learner.getItemWeight('item1');

      expect(weight2).toBeLessThan(weight1);
      expect(weight3).toBeLessThan(weight2);
    });

    it('should clamp weights to minimum bound', () => {
      const item = createTestItem('item1', 'Blue Shirt');

      // Give many negative ratings
      for (let i = 0; i < 20; i++) {
        const outfit = createTestOutfit(`outfit${i}`, [item]);
        learner.recordFeedback(outfit, 1);
      }

      const weight = learner.getItemWeight('item1');
      expect(weight).toBeGreaterThanOrEqual(0.1);
    });

    it('should clamp weights to maximum bound', () => {
      const item = createTestItem('item1', 'Blue Shirt');

      // Give many positive ratings
      for (let i = 0; i < 20; i++) {
        const outfit = createTestOutfit(`outfit${i}`, [item]);
        learner.recordFeedback(outfit, 5);
      }

      const weight = learner.getItemWeight('item1');
      expect(weight).toBeLessThanOrEqual(3.0);
    });
  });
});
