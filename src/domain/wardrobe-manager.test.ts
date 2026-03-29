import { describe, it, expect, beforeEach } from 'vitest';
import { WardrobeManager } from './wardrobe-manager';
import { ClothingItem } from '../types';

describe('WardrobeManager', () => {
  let manager: WardrobeManager;

  beforeEach(() => {
    manager = new WardrobeManager();
  });

  describe('addItem', () => {
    it('should add a valid clothing item and return an ID', () => {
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
          windResistant: false,
        },
        wearCount: 0,
        preferenceWeight: 1.0,
      };

      const result = manager.addItem(item);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value).toBeDefined();
        expect(typeof result.value).toBe('string');
      }
    });

    it('should reject item with empty name', () => {
      const item: Omit<ClothingItem, 'id'> = {
        type: 'top',
        name: '',
        colors: ['blue'],
        style: 'casual',
        formality: 1,
        season: ['spring'],
        weatherSuitability: {
          minTemp: 15,
          maxTemp: 30,
          waterResistant: false,
          windResistant: false,
        },
        wearCount: 0,
        preferenceWeight: 1.0,
      };

      const result = manager.addItem(item);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('Name is required');
      }
    });

    it('should reject item with invalid formality level', () => {
      const item: any = {
        type: 'top',
        name: 'Shirt',
        colors: ['blue'],
        style: 'casual',
        formality: 6,
        season: ['spring'],
        weatherSuitability: {
          minTemp: 15,
          maxTemp: 30,
          waterResistant: false,
          windResistant: false,
        },
        wearCount: 0,
        preferenceWeight: 1.0,
      };

      const result = manager.addItem(item);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('Formality level must be between 1 and 5');
      }
    });
  });

  describe('getItem', () => {
    it('should retrieve an added item', () => {
      const item: Omit<ClothingItem, 'id'> = {
        type: 'bottom',
        name: 'Jeans',
        colors: ['blue'],
        style: 'casual',
        formality: 2,
        season: ['fall', 'winter'],
        weatherSuitability: {
          minTemp: 5,
          maxTemp: 20,
          waterResistant: false,
          windResistant: true,
        },
        wearCount: 0,
        preferenceWeight: 1.0,
      };

      const addResult = manager.addItem(item);
      expect(addResult.success).toBe(true);

      if (addResult.success) {
        const getResult = manager.getItem(addResult.value);
        expect(getResult.success).toBe(true);
        if (getResult.success) {
          expect(getResult.value.name).toBe('Jeans');
          expect(getResult.value.type).toBe('bottom');
        }
      }
    });

    it('should return error for non-existent item', () => {
      const result = manager.getItem('non-existent-id');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('not found');
      }
    });
  });

  describe('updateItem', () => {
    it('should update an existing item', () => {
      const item: Omit<ClothingItem, 'id'> = {
        type: 'top',
        name: 'Old Name',
        colors: ['red'],
        style: 'casual',
        formality: 1,
        season: ['summer'],
        weatherSuitability: {
          minTemp: 20,
          maxTemp: 35,
          waterResistant: false,
          windResistant: false,
        },
        wearCount: 0,
        preferenceWeight: 1.0,
      };

      const addResult = manager.addItem(item);
      expect(addResult.success).toBe(true);

      if (addResult.success) {
        const updateResult = manager.updateItem(addResult.value, { name: 'New Name' });
        expect(updateResult.success).toBe(true);

        const getResult = manager.getItem(addResult.value);
        if (getResult.success) {
          expect(getResult.value.name).toBe('New Name');
        }
      }
    });

    it('should return error when updating non-existent item', () => {
      const result = manager.updateItem('non-existent-id', { name: 'New Name' });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('not found');
      }
    });
  });

  describe('deleteItem', () => {
    it('should delete an existing item', () => {
      const item: Omit<ClothingItem, 'id'> = {
        type: 'shoes',
        name: 'Sneakers',
        colors: ['white'],
        style: 'athletic',
        formality: 1,
        season: ['spring', 'summer', 'fall'],
        weatherSuitability: {
          minTemp: 10,
          maxTemp: 30,
          waterResistant: false,
          windResistant: false,
        },
        wearCount: 0,
        preferenceWeight: 1.0,
      };

      const addResult = manager.addItem(item);
      expect(addResult.success).toBe(true);

      if (addResult.success) {
        const deleteResult = manager.deleteItem(addResult.value);
        expect(deleteResult.success).toBe(true);

        const getResult = manager.getItem(addResult.value);
        expect(getResult.success).toBe(false);
      }
    });

    it('should return error when deleting non-existent item', () => {
      const result = manager.deleteItem('non-existent-id');

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.message).toContain('not found');
      }
    });
  });

  describe('getAllItems', () => {
    it('should return empty array when no items exist', () => {
      const result = manager.getAllItems();

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value).toEqual([]);
      }
    });

    it('should return all added items', () => {
      const item1: Omit<ClothingItem, 'id'> = {
        type: 'top',
        name: 'Shirt 1',
        colors: ['blue'],
        style: 'casual',
        formality: 1,
        season: ['spring'],
        weatherSuitability: {
          minTemp: 15,
          maxTemp: 25,
          waterResistant: false,
          windResistant: false,
        },
        wearCount: 0,
        preferenceWeight: 1.0,
      };

      const item2: Omit<ClothingItem, 'id'> = {
        type: 'bottom',
        name: 'Pants 1',
        colors: ['black'],
        style: 'business',
        formality: 3,
        season: ['fall'],
        weatherSuitability: {
          minTemp: 10,
          maxTemp: 20,
          waterResistant: false,
          windResistant: true,
        },
        wearCount: 0,
        preferenceWeight: 1.0,
      };

      manager.addItem(item1);
      manager.addItem(item2);

      const result = manager.getAllItems();

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.length).toBe(2);
      }
    });
  });

  describe('getItemsByCategory', () => {
    it('should return only items of specified category', () => {
      const top: Omit<ClothingItem, 'id'> = {
        type: 'top',
        name: 'T-Shirt',
        colors: ['red'],
        style: 'casual',
        formality: 1,
        season: ['summer'],
        weatherSuitability: {
          minTemp: 20,
          maxTemp: 35,
          waterResistant: false,
          windResistant: false,
        },
        wearCount: 0,
        preferenceWeight: 1.0,
      };

      const bottom: Omit<ClothingItem, 'id'> = {
        type: 'bottom',
        name: 'Shorts',
        colors: ['blue'],
        style: 'casual',
        formality: 1,
        season: ['summer'],
        weatherSuitability: {
          minTemp: 20,
          maxTemp: 35,
          waterResistant: false,
          windResistant: false,
        },
        wearCount: 0,
        preferenceWeight: 1.0,
      };

      manager.addItem(top);
      manager.addItem(bottom);

      const result = manager.getItemsByCategory('top');

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.value.length).toBe(1);
        expect(result.value[0].type).toBe('top');
      }
    });
  });
});
