import { 
  ClothingItem, 
  Outfit, 
  WeatherData, 
  CalendarEvent, 
  UserPreferences, 
  OutfitFilters,
  Result,
  OutfitId,
  FormalityLevel
} from '../types';
import { ColorMatcher } from '../utils/color-matcher';
import { PreferenceLearner } from './preference-learner';
import { v4 as uuidv4 } from 'uuid';

/**
 * OutfitGenerator creates outfit combinations based on wardrobe items,
 * weather conditions, calendar events, and user preferences.
 * 
 * Filtering behavior (Requirement 7):
 * - Color filter (7.1): Only includes items with specified colors
 * - Item exclusion (7.2): Excludes specific items by ID
 * - Style preference (7.3): Prioritizes items matching the style (via scoring)
 * - Filter clearing (7.5): Pass undefined or empty filters to restore defaults
 */
export class OutfitGenerator {
  private colorMatcher: ColorMatcher;
  private preferenceLearner?: PreferenceLearner;

  constructor(preferenceLearner?: PreferenceLearner) {
    this.colorMatcher = new ColorMatcher();
    this.preferenceLearner = preferenceLearner;
  }

  /**
   * Generates outfit suggestions based on provided criteria
   * @param wardrobe - Available clothing items
   * @param weather - Current weather conditions
   * @param events - Calendar events for the day
   * @param preferences - User preferences (optional)
   * @param filters - Outfit filters (optional)
   * @returns Result containing array of outfit suggestions or error
   */
  generateOutfits(
    wardrobe: ClothingItem[],
    weather: WeatherData,
    events: CalendarEvent[],
    preferences?: UserPreferences,
    filters?: OutfitFilters
  ): Result<Outfit[]> {
    try {
      // Filter wardrobe based on weather and filters
      const weatherAppropriate = this.filterByWeather(wardrobe, weather);
      const filtered = this.applyFilters(weatherAppropriate, filters);

      // Generate outfits based on events
      const allOutfits: Outfit[] = [];
      
      if (events.length === 0) {
        // No events - generate casual outfits
        const outfits = this.generateOutfitsForFormality(
          filtered,
          weather,
          1, // Casual formality
          [],
          preferences
        );
        allOutfits.push(...outfits);
      } else if (events.length === 1) {
        // Single event - generate outfits for that event's formality
        const outfits = this.generateOutfitsForFormality(
          filtered,
          weather,
          events[0].formalityLevel,
          events,
          preferences
        );
        allOutfits.push(...outfits);
      } else {
        // Multiple events - generate separate outfits for each event
        const usedOutfitIds = new Set<string>();
        
        for (const event of events) {
          const outfits = this.generateOutfitsForFormality(
            filtered,
            weather,
            event.formalityLevel,
            [event], // Pass single event for occasion naming
            preferences
          );
          
          // Find a distinct outfit for this event
          let addedForEvent = false;
          for (const outfit of outfits) {
            const outfitKey = this.getOutfitKey(outfit);
            if (!usedOutfitIds.has(outfitKey)) {
              usedOutfitIds.add(outfitKey);
              allOutfits.push(outfit);
              addedForEvent = true;
              break; // Only add one outfit per event
            }
          }
          
          // If we couldn't find a distinct outfit and no outfit was added yet,
          // it means we have limited wardrobe options
          // In this case, we still need to provide an outfit suggestion
          if (!addedForEvent && outfits.length > 0 && allOutfits.length === 0) {
            allOutfits.push(outfits[0]);
          }
        }
      }

      // If no outfits generated, return error
      if (allOutfits.length === 0) {
        return {
          success: false,
          error: new Error('Unable to generate outfits with available items')
        };
      }

      // Apply color filter to outfits - Requirement 7.1
      let filteredOutfits = allOutfits;
      if (filters?.colors && filters.colors.length > 0) {
        filteredOutfits = allOutfits.filter(outfit =>
          outfit.items.some(item =>
            item.colors.some(color =>
              filters.colors!.some(filterColor =>
                color.toLowerCase() === filterColor.toLowerCase()
              )
            )
          )
        );

        // If color filtering removed all outfits, return error
        if (filteredOutfits.length === 0) {
          return {
            success: false,
            error: new Error('Unable to generate outfits with specified color filters')
          };
        }
      }

      // Sort by preference score, passing filters for style prioritization
      // Use PreferenceLearner if available, otherwise fall back to basic preferences
      filteredOutfits.sort((a, b) => {
        const scoreA = this.calculateOutfitScore(a, preferences, filters);
        const scoreB = this.calculateOutfitScore(b, preferences, filters);
        return scoreB - scoreA;
      });

      // For single or no events, return top 3 outfits
      // For multiple events, return at least one per event
      const minOutfits = events.length > 1 ? events.length : 3;
      const result = filteredOutfits.slice(0, Math.max(minOutfits, filteredOutfits.length));
      
      return { success: true, value: result };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error : new Error('Failed to generate outfits')
      };
    }
  }

  /**
   * Validates that an outfit meets all requirements
   */
  validateOutfit(outfit: Outfit): boolean {
    // Check completeness (must have top and bottom)
    if (!this.isComplete(outfit.items)) {
      return false;
    }

    // Check color compatibility
    if (!this.areColorsCompatible(outfit.items)) {
      return false;
    }

    // Check formality consistency
    if (!this.isFormalityConsistent(outfit.items)) {
      return false;
    }

    return true;
  }

  /**
   * Generates a unique key for an outfit based on its items
   * Used to ensure distinct outfits for different events
   */
  private getOutfitKey(outfit: Outfit): string {
    const itemIds = outfit.items
      .map(item => item.id)
      .sort()
      .join('-');
    return itemIds;
  }

  /**
   * Filters wardrobe items based on weather conditions
   */
  private filterByWeather(wardrobe: ClothingItem[], weather: WeatherData): ClothingItem[] {
    return wardrobe.filter(item => {
      const ws = item.weatherSuitability;
      
      // Check temperature range - item is suitable if weather temp is within its range
      if (weather.temperature < ws.minTemp || weather.temperature > ws.maxTemp) {
        return false;
      }

      // If precipitation, filter out non-water-resistant outerwear
      // But allow other item types through
      if (weather.precipitation > 0 && item.type === 'outerwear' && !ws.waterResistant) {
        return false;
      }

      return true;
    });
  }

  /**
   * Applies user-specified filters to wardrobe
   * Requirements: 7.1, 7.2, 7.3
   */
  private applyFilters(wardrobe: ClothingItem[], filters?: OutfitFilters): ClothingItem[] {
    if (!filters) {
      return wardrobe;
    }

    let filtered = wardrobe;

    // Apply exclusion filter - Requirement 7.2
    // This is a hard filter - excluded items must not appear
    if (filters.excludedItems && filters.excludedItems.length > 0) {
      const excludedSet = new Set(filters.excludedItems);
      filtered = filtered.filter(item => !excludedSet.has(item.id));
    }

    // Color filter is applied during outfit validation (not during wardrobe filtering)
    // This allows us to still generate complete outfits - Requirement 7.1
    
    // Style filter is applied during scoring (prioritization, not exclusion)
    // See calculateOutfitScore method - Requirement 7.3

    return filtered;
  }

  /**
   * Generates outfits for a specific formality level
   */
  private generateOutfitsForFormality(
    wardrobe: ClothingItem[],
    weather: WeatherData,
    targetFormality: FormalityLevel,
    events: CalendarEvent[],
    preferences?: UserPreferences
  ): Outfit[] {
    const outfits: Outfit[] = [];
    
    // Separate items by type
    const tops = wardrobe.filter(item => item.type === 'top');
    const bottoms = wardrobe.filter(item => item.type === 'bottom');
    const outerwear = wardrobe.filter(item => item.type === 'outerwear');
    const shoes = wardrobe.filter(item => item.type === 'shoes');
    const accessories = wardrobe.filter(item => item.type === 'accessory');

    // Sort items by weight (higher weight first) to prioritize preferred items
    const sortByWeight = (items: ClothingItem[]) => {
      return [...items].sort((a, b) => {
        const weightA = this.getItemWeight(a, preferences);
        const weightB = this.getItemWeight(b, preferences);
        return weightB - weightA;
      });
    };

    const sortedTops = sortByWeight(tops);
    const sortedBottoms = sortByWeight(bottoms);
    const sortedOuterwear = sortByWeight(outerwear);
    const sortedShoes = sortByWeight(shoes);

    // Determine if layering is needed (cold weather)
    const needsLayering = weather.temperature < 10; // Below 10°C needs outerwear

    // Generate combinations, prioritizing higher-weighted items
    for (const top of sortedTops) {
      // Filter tops by formality (within 1 level)
      if (Math.abs(top.formality - targetFormality) > 1) {
        continue;
      }

      for (const bottom of sortedBottoms) {
        // Filter bottoms by formality
        if (Math.abs(bottom.formality - targetFormality) > 1) {
          continue;
        }

        // Check color compatibility between top and bottom
        if (!this.areItemColorsCompatible(top, bottom)) {
          continue;
        }

        // Build base outfit
        const items: ClothingItem[] = [top, bottom];

        // Add outerwear if needed
        if (needsLayering) {
          if (sortedOuterwear.length > 0) {
            const compatibleOuterwear = sortedOuterwear.find(outer =>
              Math.abs(outer.formality - targetFormality) <= 1 &&
              this.areItemColorsCompatible(top, outer) &&
              this.areItemColorsCompatible(bottom, outer)
            );

            if (compatibleOuterwear) {
              items.push(compatibleOuterwear);
            } else {
              // Skip this combination if layering is required but no compatible outerwear
              continue;
            }
          } else {
            // Skip if layering is needed but no outerwear available
            continue;
          }
        }

        // Add shoes if available
        if (sortedShoes.length > 0) {
          const compatibleShoes = sortedShoes.find(shoe =>
            Math.abs(shoe.formality - targetFormality) <= 1
          );
          if (compatibleShoes) {
            items.push(compatibleShoes);
          }
        }

        // Create outfit
        const occasion = events.length > 0 
          ? events.find(e => e.formalityLevel === targetFormality)?.title || 'Daily wear'
          : 'Daily wear';

        const outfit: Outfit = {
          id: uuidv4(),
          items,
          occasion,
          weather,
          createdAt: new Date(),
          worn: false
        };

        // Validate and add
        if (this.validateOutfit(outfit)) {
          outfits.push(outfit);
        }

        // Limit combinations to avoid excessive generation
        if (outfits.length >= 10) {
          break;
        }
      }

      if (outfits.length >= 10) {
        break;
      }
    }

    return outfits;
  }

  /**
   * Gets the weight for an item from PreferenceLearner or UserPreferences
   */
  private getItemWeight(item: ClothingItem, preferences?: UserPreferences): number {
    // Priority: UserPreferences > PreferenceLearner > item.preferenceWeight
    if (preferences?.itemWeights.has(item.id)) {
      return preferences.itemWeights.get(item.id)!;
    }
    
    if (this.preferenceLearner) {
      return this.preferenceLearner.getItemWeight(item.id);
    }
    
    return item.preferenceWeight;
  }

  /**
   * Checks if outfit has required items (top and bottom)
   */
  private isComplete(items: ClothingItem[]): boolean {
    const hasTop = items.some(item => item.type === 'top');
    const hasBottom = items.some(item => item.type === 'bottom');
    return hasTop && hasBottom;
  }

  /**
   * Checks if all colors in outfit are compatible
   */
  private areColorsCompatible(items: ClothingItem[]): boolean {
    // Check all pairs of items
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        if (!this.areItemColorsCompatible(items[i], items[j])) {
          return false;
        }
      }
    }
    return true;
  }

  /**
   * Checks if two items have compatible colors
   */
  private areItemColorsCompatible(item1: ClothingItem, item2: ClothingItem): boolean {
    // Check if any color from item1 is compatible with any color from item2
    for (const color1 of item1.colors) {
      for (const color2 of item2.colors) {
        if (this.colorMatcher.areColorsCompatible(color1, color2)) {
          return true;
        }
      }
    }
    return false;
  }

  /**
   * Checks if formality levels are consistent (within 1 level)
   */
  private isFormalityConsistent(items: ClothingItem[]): boolean {
    if (items.length === 0) {
      return true;
    }

    const formalities = items.map(item => item.formality);
    const min = Math.min(...formalities);
    const max = Math.max(...formalities);

    return (max - min) <= 1;
  }

  /**
   * Calculates overall score for an outfit, combining preference learning and user preferences
   * Requirements: 5.3, 5.4, 7.3
   */
  private calculateOutfitScore(outfit: Outfit, preferences?: UserPreferences, filters?: OutfitFilters): number {
    let score = 0;

    // If PreferenceLearner is available, use its scoring
    if (this.preferenceLearner) {
      const learnerScore = this.preferenceLearner.getPreferenceScore(outfit);
      score += learnerScore * 2; // Weight learned preferences heavily
    }

    // Add user preference scoring if available
    if (preferences) {
      const prefScore = this.calculatePreferenceScore(outfit, preferences);
      score += prefScore;
    }

    // If neither is available, use item weights
    if (!this.preferenceLearner && !preferences) {
      score = this.calculateItemWeightScore(outfit);
    }

    // Apply style filter bonus - Requirement 7.3
    if (filters?.stylePreference) {
      const styleMatchCount = outfit.items.filter(
        item => item.style === filters.stylePreference
      ).length;
      // Bonus proportional to how many items match the preferred style
      score += styleMatchCount * 0.5;
    }

    return score;
  }

  /**
   * Calculates score based on item weights from PreferenceLearner
   */
  private calculateItemWeightScore(outfit: Outfit): number {
    let score = 1.0;

    for (const item of outfit.items) {
      const weight = this.preferenceLearner?.getItemWeight(item.id) || item.preferenceWeight;
      score *= weight;
    }

    // Normalize by number of items
    return Math.pow(score, 1 / outfit.items.length);
  }

  /**
   * Calculates preference score for an outfit
   */
  private calculatePreferenceScore(outfit: Outfit, preferences: UserPreferences): number {
    let score = 0;

    for (const item of outfit.items) {
      // Use item weight from preferences if available, otherwise from PreferenceLearner, otherwise from item
      let weight = preferences.itemWeights.get(item.id);
      if (weight === undefined && this.preferenceLearner) {
        weight = this.preferenceLearner.getItemWeight(item.id);
      }
      if (weight === undefined) {
        weight = item.preferenceWeight;
      }
      score += weight;

      // Bonus for favorite colors
      const hasFavoriteColor = item.colors.some(color =>
        preferences.favoriteColors.includes(color)
      );
      if (hasFavoriteColor) {
        score += 0.5;
      }

      // Bonus for favorite styles
      if (preferences.favoriteStyles.includes(item.style)) {
        score += 0.3;
      }

      // Penalty for avoided colors
      const hasAvoidedColor = item.colors.some(color =>
        preferences.avoidColors.includes(color)
      );
      if (hasAvoidedColor) {
        score -= 0.5;
      }
    }

    return score;
  }
}
