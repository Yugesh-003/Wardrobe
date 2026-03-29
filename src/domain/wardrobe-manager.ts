import { ClothingItem, ItemId, Result, ClothingType, Season } from '../types';
import { v4 as uuidv4 } from 'uuid';

export class WardrobeManager {
  private items: Map<ItemId, ClothingItem>;

  constructor() {
    this.items = new Map();
  }

  /**
   * Validates a clothing item's attributes
   */
  private validateItem(item: Partial<ClothingItem>): Result<void> {
    // Validate required fields
    if (!item.type) {
      return { success: false, error: new Error('Clothing type is required') };
    }

    if (!item.name || item.name.trim() === '') {
      return { success: false, error: new Error('Name is required and cannot be empty') };
    }

    if (!item.colors || item.colors.length === 0) {
      return { success: false, error: new Error('At least one color is required') };
    }

    if (!item.style) {
      return { success: false, error: new Error('Style is required') };
    }

    if (item.formality === undefined || item.formality < 1 || item.formality > 5) {
      return { success: false, error: new Error('Formality level must be between 1 and 5') };
    }

    if (!item.season || item.season.length === 0) {
      return { success: false, error: new Error('At least one season is required') };
    }

    if (!item.weatherSuitability) {
      return { success: false, error: new Error('Weather suitability is required') };
    }

    // Validate weather suitability
    const ws = item.weatherSuitability;
    if (ws.minTemp > ws.maxTemp) {
      return { success: false, error: new Error('minTemp cannot be greater than maxTemp') };
    }

    return { success: true, value: undefined };
  }

  /**
   * Adds a new clothing item to the wardrobe
   */
  addItem(item: Omit<ClothingItem, 'id'>): Result<ItemId> {
    // Validate the item
    const validation = this.validateItem(item);
    if (!validation.success) {
      return validation;
    }

    // Generate a unique ID
    const id = uuidv4();

    // Create the complete item with defaults
    const newItem: ClothingItem = {
      ...item,
      id,
      wearCount: item.wearCount ?? 0,
      preferenceWeight: item.preferenceWeight ?? 1.0,
    };

    // Store the item
    this.items.set(id, newItem);

    return { success: true, value: id };
  }

  /**
   * Updates an existing clothing item
   */
  updateItem(id: ItemId, updates: Partial<ClothingItem>): Result<void> {
    // Check if item exists
    const existingItem = this.items.get(id);
    if (!existingItem) {
      return { success: false, error: new Error(`Item with id ${id} not found`) };
    }

    // Merge updates with existing item
    const updatedItem = { ...existingItem, ...updates, id }; // Preserve the original ID

    // Validate the updated item
    const validation = this.validateItem(updatedItem);
    if (!validation.success) {
      return validation;
    }

    // Update the item
    this.items.set(id, updatedItem);

    return { success: true, value: undefined };
  }

  /**
   * Deletes a clothing item from the wardrobe
   */
  deleteItem(id: ItemId): Result<void> {
    if (!this.items.has(id)) {
      return { success: false, error: new Error(`Item with id ${id} not found`) };
    }

    this.items.delete(id);
    return { success: true, value: undefined };
  }

  /**
   * Retrieves a single clothing item by ID
   */
  getItem(id: ItemId): Result<ClothingItem> {
    const item = this.items.get(id);
    if (!item) {
      return { success: false, error: new Error(`Item with id ${id} not found`) };
    }

    return { success: true, value: item };
  }

  /**
   * Retrieves all clothing items
   */
  getAllItems(): Result<ClothingItem[]> {
    return { success: true, value: Array.from(this.items.values()) };
  }

  /**
   * Retrieves items by category (type)
   */
  getItemsByCategory(category: ClothingType): Result<ClothingItem[]> {
    const filtered = Array.from(this.items.values()).filter(
      item => item.type === category
    );
    return { success: true, value: filtered };
  }
}
