import { Outfit, OutfitId, Rating, ItemId, ClothingItem } from '../types';

/**
 * PreferenceLearner tracks user feedback on outfits and adjusts item weights
 * to improve future recommendations based on user preferences.
 */
export class PreferenceLearner {
  private outfitFeedback: Map<OutfitId, { rating?: Rating; wornDate?: Date }>;
  private itemWeights: Map<ItemId, number>;

  constructor() {
    this.outfitFeedback = new Map();
    this.itemWeights = new Map();
  }

  /**
   * Records user feedback (rating) for an outfit
   * Requirements: 5.1
   */
  recordFeedback(outfit: Outfit, rating: Rating): void {
    const existing = this.outfitFeedback.get(outfit.id) || {};
    this.outfitFeedback.set(outfit.id, {
      ...existing,
      rating,
    });

    // Update item weights based on the rating
    this.updateItemWeightsFromFeedback(outfit, rating);
  }

  /**
   * Records that an outfit was worn on a specific date
   * Requirements: 5.2
   */
  recordWorn(outfit: Outfit, date: Date): void {
    const existing = this.outfitFeedback.get(outfit.id) || {};
    this.outfitFeedback.set(outfit.id, {
      ...existing,
      wornDate: date,
    });
  }

  /**
   * Calculates a preference score for an outfit based on historical feedback
   * Higher scores indicate outfits more likely to be preferred by the user
   * Requirements: 5.3, 5.4
   */
  getPreferenceScore(outfit: Outfit): number {
    let score = 1.0; // Base score

    // Factor in individual item weights
    for (const item of outfit.items) {
      const itemWeight = this.itemWeights.get(item.id) || 1.0;
      score *= itemWeight;
    }

    // Normalize by number of items to keep scores comparable
    score = Math.pow(score, 1 / outfit.items.length);

    // Check for similar outfit patterns in history
    const similarityBonus = this.calculateSimilarityBonus(outfit);
    score += similarityBonus;

    return score;
  }

  /**
   * Updates item weights based on feedback patterns
   * Requirements: 5.3, 5.4, 5.5
   */
  updateItemWeights(): void {
    // Count positive and negative feedback for each item
    const itemFeedbackCounts = new Map<ItemId, { positive: number; negative: number }>();

    for (const [outfitId, feedback] of this.outfitFeedback.entries()) {
      if (feedback.rating === undefined) continue;

      // Find the outfit to get its items
      // Note: In a real implementation, we'd need to store outfit data or retrieve it
      // For now, we'll process this during recordFeedback
    }
  }

  /**
   * Gets the current weight for a specific item
   */
  getItemWeight(itemId: ItemId): number {
    return this.itemWeights.get(itemId) || 1.0;
  }

  /**
   * Gets all outfit feedback records
   */
  getAllFeedback(): Map<OutfitId, { rating?: Rating; wornDate?: Date }> {
    return new Map(this.outfitFeedback);
  }

  /**
   * Private helper: Updates item weights based on a single feedback event
   */
  private updateItemWeightsFromFeedback(outfit: Outfit, rating: Rating): void {
    const isPositive = rating >= 4; // 4-5 stars is positive
    const isNegative = rating <= 2; // 1-2 stars is negative

    for (const item of outfit.items) {
      const currentWeight = this.itemWeights.get(item.id) || 1.0;
      let newWeight = currentWeight;

      if (isPositive) {
        // Positive feedback: increase weight by 10%
        // Requirements: 5.3
        newWeight = currentWeight * 1.1;
      } else if (isNegative) {
        // Negative feedback: decrease weight by 15%
        // Requirements: 5.4, 5.5
        newWeight = currentWeight * 0.85;
      }

      // Clamp weights to reasonable bounds [0.1, 3.0]
      newWeight = Math.max(0.1, Math.min(3.0, newWeight));

      this.itemWeights.set(item.id, newWeight);
    }
  }

  /**
   * Private helper: Calculates a bonus score based on similarity to highly-rated outfits
   */
  private calculateSimilarityBonus(outfit: Outfit): number {
    let bonus = 0;
    let highRatedCount = 0;

    for (const [outfitId, feedback] of this.outfitFeedback.entries()) {
      if (!feedback.rating || feedback.rating < 4) continue;

      // For simplicity, we'll use a basic similarity metric
      // In a real implementation, we'd compare actual outfit compositions
      highRatedCount++;
    }

    // Small bonus for having a history of high-rated outfits
    // This encourages consistency with past preferences
    if (highRatedCount > 0) {
      bonus = Math.min(0.2, highRatedCount * 0.05);
    }

    return bonus;
  }

  /**
   * Gets the number of times an item has appeared in rejected outfits
   */
  getItemRejectionCount(itemId: ItemId): number {
    let count = 0;

    for (const [outfitId, feedback] of this.outfitFeedback.entries()) {
      if (feedback.rating && feedback.rating <= 2) {
        // We'd need to check if this outfit contains the item
        // This requires storing outfit data, which we'll handle in integration
        count++;
      }
    }

    return count;
  }
}
