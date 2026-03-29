import { WardrobeManager } from './domain/wardrobe-manager';
import { WeatherService } from './services/weather-service';
import { CalendarService } from './services/calendar-service';
import { OutfitGenerator } from './services/outfit-generator';
import { PreferenceLearner } from './services/preference-learner';
import {
  ClothingItem,
  ItemId,
  Outfit,
  Rating,
  WeatherData,
  Location,
  OutfitFilters,
  UserPreferences,
  Result,
  CalendarEvent
} from './types';

/**
 * Configuration options for the Wardrobe App
 */
export type WardrobeAppConfig = {
  location: Location;
  userId?: string;
};

/**
 * Notification types for user feedback
 */
export type NotificationType = 'info' | 'warning' | 'error' | 'success';

export type Notification = {
  type: NotificationType;
  message: string;
  timestamp: Date;
};

/**
 * WardrobeApp is the main application class that coordinates all services
 * and provides a unified API for wardrobe management and outfit generation.
 * 
 * This class wires together:
 * - WardrobeManager: Manages clothing items
 * - WeatherService: Fetches and caches weather data
 * - CalendarService: Retrieves calendar events
 * - OutfitGenerator: Creates outfit recommendations
 * - PreferenceLearner: Learns from user feedback
 */
export class WardrobeApp {
  private wardrobeManager: WardrobeManager;
  private weatherService: WeatherService;
  private calendarService: CalendarService;
  private outfitGenerator: OutfitGenerator;
  private preferenceLearner: PreferenceLearner;
  private config: WardrobeAppConfig;
  private notifications: Notification[];

  constructor(config: WardrobeAppConfig) {
    this.config = config;
    this.notifications = [];

    // Initialize all services
    this.wardrobeManager = new WardrobeManager();
    this.weatherService = new WeatherService();
    this.calendarService = new CalendarService();
    this.preferenceLearner = new PreferenceLearner();
    this.outfitGenerator = new OutfitGenerator(this.preferenceLearner);
  }

  // ==================== Wardrobe Management ====================

  /**
   * Adds a new clothing item to the wardrobe
   * Requirement: 1.1
   */
  addClothingItem(item: Omit<ClothingItem, 'id'>): Result<ItemId> {
    try {
      const result = this.wardrobeManager.addItem(item);
      
      if (result.success) {
        this.notify('success', `Added "${item.name}" to your wardrobe`);
      } else {
        this.notify('error', `Failed to add item: ${result.error.message}`);
      }
      
      return result;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error occurred';
      this.notify('error', `Error adding item: ${errorMsg}`);
      return { success: false, error: new Error(errorMsg) };
    }
  }

  /**
   * Updates an existing clothing item
   * Requirement: 1.4
   */
  updateClothingItem(id: ItemId, updates: Partial<ClothingItem>): Result<void> {
    try {
      const result = this.wardrobeManager.updateItem(id, updates);
      
      if (result.success) {
        this.notify('success', 'Item updated successfully');
      } else {
        this.notify('error', `Failed to update item: ${result.error.message}`);
      }
      
      return result;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error occurred';
      this.notify('error', `Error updating item: ${errorMsg}`);
      return { success: false, error: new Error(errorMsg) };
    }
  }

  /**
   * Deletes a clothing item from the wardrobe
   * Requirement: 1.5
   */
  deleteClothingItem(id: ItemId): Result<void> {
    try {
      const result = this.wardrobeManager.deleteItem(id);
      
      if (result.success) {
        this.notify('success', 'Item removed from wardrobe');
      } else {
        this.notify('error', `Failed to delete item: ${result.error.message}`);
      }
      
      return result;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error occurred';
      this.notify('error', `Error deleting item: ${errorMsg}`);
      return { success: false, error: new Error(errorMsg) };
    }
  }

  /**
   * Retrieves a single clothing item
   * Requirement: 1.3
   */
  getClothingItem(id: ItemId): Result<ClothingItem> {
    try {
      return this.wardrobeManager.getItem(id);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error occurred';
      return { success: false, error: new Error(errorMsg) };
    }
  }

  /**
   * Retrieves all clothing items in the wardrobe
   * Requirement: 1.3
   */
  getAllClothingItems(): Result<ClothingItem[]> {
    try {
      return this.wardrobeManager.getAllItems();
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error occurred';
      return { success: false, error: new Error(errorMsg) };
    }
  }

  // ==================== Outfit Generation ====================

  /**
   * Generates outfit suggestions for the current day
   * This is the main method that coordinates all services
   * Requirements: 2.1, 3.1, 4.1-4.5, 6.1-6.2
   */
  async generateOutfits(
    date: Date = new Date(),
    filters?: OutfitFilters,
    preferences?: UserPreferences
  ): Promise<Result<Outfit[]>> {
    try {
      // Step 1: Get wardrobe items
      const wardrobeResult = this.wardrobeManager.getAllItems();
      if (!wardrobeResult.success) {
        this.notify('error', 'Failed to retrieve wardrobe items');
        return wardrobeResult;
      }

      const wardrobe = wardrobeResult.value;
      
      // Check if wardrobe has sufficient items
      if (wardrobe.length < 2) {
        this.notify('warning', 'Your wardrobe needs more items to generate outfit suggestions');
        return {
          success: false,
          error: new Error('Insufficient items in wardrobe')
        };
      }

      // Step 2: Get weather data
      const weatherResult = await this.getWeatherData();
      if (!weatherResult.success) {
        // Weather service failed and no manual input provided
        this.notify('error', 'Weather data unavailable. Please provide manual weather input.');
        return {
          success: false,
          error: new Error('Weather data required for outfit generation')
        };
      }

      const weather = weatherResult.value;

      // Step 3: Get calendar events for the day
      const events = await this.getCalendarEvents(date);

      // Step 4: Generate outfits
      const startTime = Date.now();
      const outfitsResult = this.outfitGenerator.generateOutfits(
        wardrobe,
        weather,
        events,
        preferences,
        filters
      );
      const duration = Date.now() - startTime;

      // Performance monitoring (Requirement 6.2)
      if (duration > 2000) {
        this.notify('warning', `Outfit generation took ${duration}ms (target: <2000ms)`);
      }

      if (outfitsResult.success) {
        const count = outfitsResult.value.length;
        this.notify('success', `Generated ${count} outfit suggestion${count !== 1 ? 's' : ''}`);
      } else {
        this.notify('error', `Failed to generate outfits: ${outfitsResult.error.message}`);
      }

      return outfitsResult;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error occurred';
      this.notify('error', `Error generating outfits: ${errorMsg}`);
      return { success: false, error: new Error(errorMsg) };
    }
  }

  /**
   * Generates alternative outfit suggestions quickly
   * Requirement: 6.3
   */
  async generateAlternativeOutfits(
    currentOutfits: Outfit[],
    filters?: OutfitFilters
  ): Promise<Result<Outfit[]>> {
    try {
      // Exclude items from current outfits
      const excludedItems = new Set<ItemId>();
      for (const outfit of currentOutfits) {
        for (const item of outfit.items) {
          excludedItems.add(item.id);
        }
      }

      // Merge with existing filters
      const enhancedFilters: OutfitFilters = {
        ...filters,
        excludedItems: [
          ...(filters?.excludedItems || []),
          ...Array.from(excludedItems)
        ]
      };

      // Use the same date and weather as the current outfits
      const date = currentOutfits[0]?.createdAt || new Date();
      
      return await this.generateOutfits(date, enhancedFilters);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error occurred';
      this.notify('error', `Error generating alternatives: ${errorMsg}`);
      return { success: false, error: new Error(errorMsg) };
    }
  }

  // ==================== Feedback & Learning ====================

  /**
   * Records user feedback on an outfit
   * Requirements: 5.1, 5.3, 5.4
   */
  recordOutfitFeedback(outfit: Outfit, rating: Rating): Result<void> {
    try {
      this.preferenceLearner.recordFeedback(outfit, rating);
      
      const feedbackType = rating >= 4 ? 'positive' : rating <= 2 ? 'negative' : 'neutral';
      this.notify('success', `Recorded ${feedbackType} feedback for outfit`);
      
      return { success: true, value: undefined };
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error occurred';
      this.notify('error', `Error recording feedback: ${errorMsg}`);
      return { success: false, error: new Error(errorMsg) };
    }
  }

  /**
   * Records that an outfit was worn
   * Requirement: 5.2
   */
  recordOutfitWorn(outfit: Outfit, date: Date = new Date()): Result<void> {
    try {
      this.preferenceLearner.recordWorn(outfit, date);
      
      // Update wear count for items in the outfit
      for (const item of outfit.items) {
        const itemResult = this.wardrobeManager.getItem(item.id);
        if (itemResult.success) {
          const updatedItem = itemResult.value;
          this.wardrobeManager.updateItem(item.id, {
            wearCount: updatedItem.wearCount + 1,
            lastWorn: date
          });
        }
      }
      
      this.notify('info', 'Recorded outfit as worn');
      return { success: true, value: undefined };
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error occurred';
      this.notify('error', `Error recording worn outfit: ${errorMsg}`);
      return { success: false, error: new Error(errorMsg) };
    }
  }

  // ==================== Weather Management ====================

  /**
   * Gets current weather data, using cache if valid
   * Requirements: 2.1, 2.2, 2.3
   */
  private async getWeatherData(): Promise<Result<WeatherData>> {
    try {
      const result = await this.weatherService.getCurrentWeather(this.config.location);
      
      if (!result.success) {
        // Check if we have cached data as fallback
        const cachedResult = this.weatherService.getCachedWeather();
        if (cachedResult.success) {
          this.notify('warning', 'Using cached weather data (API unavailable)');
          return cachedResult;
        }
      }
      
      return result;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error occurred';
      return { success: false, error: new Error(errorMsg) };
    }
  }

  /**
   * Allows user to manually input weather data when API is unavailable
   * Requirement: 2.2
   */
  setManualWeather(weatherData: WeatherData): Result<void> {
    try {
      const result = this.weatherService.setManualWeather(weatherData);
      
      if (result.success) {
        this.notify('success', 'Manual weather data set successfully');
      } else {
        this.notify('error', 'Failed to set manual weather data');
      }
      
      return result;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error occurred';
      this.notify('error', `Error setting manual weather: ${errorMsg}`);
      return { success: false, error: new Error(errorMsg) };
    }
  }

  // ==================== Calendar Management ====================

  /**
   * Gets calendar events for a specific day
   * Requirements: 3.1, 3.5
   */
  private async getCalendarEvents(date: Date): Promise<CalendarEvent[]> {
    try {
      const events = await this.calendarService.getEventsForDay(date);
      
      // Analyze formality for each event
      for (const event of events) {
        if (!event.formalityLevel) {
          event.formalityLevel = this.calendarService.analyzeEventFormality(event);
        }
      }
      
      return events;
    } catch (error) {
      this.notify('warning', 'Failed to retrieve calendar events, generating casual outfits');
      return [];
    }
  }

  /**
   * Adds a calendar event (for testing/demo purposes)
   */
  addCalendarEvent(event: CalendarEvent): void {
    this.calendarService.addEvent(event);
  }

  // ==================== Notifications ====================

  /**
   * Creates a notification for the user
   */
  private notify(type: NotificationType, message: string): void {
    const notification: Notification = {
      type,
      message,
      timestamp: new Date()
    };
    
    this.notifications.push(notification);
    
    // Keep only last 50 notifications
    if (this.notifications.length > 50) {
      this.notifications = this.notifications.slice(-50);
    }
  }

  /**
   * Gets all notifications
   */
  getNotifications(): Notification[] {
    return [...this.notifications];
  }

  /**
   * Gets recent notifications (last N)
   */
  getRecentNotifications(count: number = 10): Notification[] {
    return this.notifications.slice(-count);
  }

  /**
   * Clears all notifications
   */
  clearNotifications(): void {
    this.notifications = [];
  }

  // ==================== Utility Methods ====================

  /**
   * Gets the current configuration
   */
  getConfig(): WardrobeAppConfig {
    return { ...this.config };
  }

  /**
   * Updates the location for weather queries
   */
  updateLocation(location: Location): void {
    this.config.location = location;
    this.notify('info', 'Location updated');
  }

  /**
   * Gets statistics about the wardrobe
   */
  getWardrobeStats(): Result<{
    totalItems: number;
    itemsByType: Record<string, number>;
    mostWornItems: ClothingItem[];
  }> {
    try {
      const result = this.wardrobeManager.getAllItems();
      if (!result.success) {
        return result;
      }

      const items = result.value;
      const itemsByType: Record<string, number> = {};
      
      for (const item of items) {
        itemsByType[item.type] = (itemsByType[item.type] || 0) + 1;
      }

      const mostWornItems = [...items]
        .sort((a, b) => b.wearCount - a.wearCount)
        .slice(0, 5);

      return {
        success: true,
        value: {
          totalItems: items.length,
          itemsByType,
          mostWornItems
        }
      };
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error occurred';
      return { success: false, error: new Error(errorMsg) };
    }
  }
}
