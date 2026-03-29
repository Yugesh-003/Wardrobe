import { Color } from '../types';

/**
 * ColorMatcher implements color theory rules to determine compatibility
 * between clothing items based on complementary, analogous, and neutral combinations.
 */
export class ColorMatcher {
  // Define neutral colors that go with everything
  private static readonly NEUTRALS = new Set([
    'black',
    'white',
    'gray',
    'grey',
    'beige',
    'cream',
    'navy',
    'brown',
    'tan',
    'khaki',
    'charcoal',
    'ivory',
    'taupe'
  ]);

  // Define color families for analogous matching
  private static readonly COLOR_FAMILIES: Map<string, string[]> = new Map([
    ['red', ['red', 'orange', 'pink', 'burgundy', 'maroon', 'crimson']],
    ['orange', ['orange', 'red', 'yellow', 'coral', 'peach']],
    ['yellow', ['yellow', 'orange', 'green', 'gold', 'mustard']],
    ['green', ['green', 'yellow', 'blue', 'olive', 'teal', 'mint', 'lime']],
    ['blue', ['blue', 'green', 'purple', 'navy', 'teal', 'turquoise', 'cyan']],
    ['purple', ['purple', 'blue', 'red', 'violet', 'lavender', 'magenta', 'plum']],
    ['pink', ['pink', 'red', 'purple', 'rose', 'coral', 'fuchsia']]
  ]);

  // Define complementary color pairs
  private static readonly COMPLEMENTARY_PAIRS: Map<string, string[]> = new Map([
    ['red', ['green', 'teal']],
    ['green', ['red', 'pink']],
    ['blue', ['orange', 'coral']],
    ['orange', ['blue', 'navy']],
    ['yellow', ['purple', 'violet']],
    ['purple', ['yellow', 'gold']],
    ['pink', ['green', 'olive']],
    ['teal', ['red', 'coral']]
  ]);

  /**
   * Determines if two colors are compatible based on color theory rules.
   * Colors are compatible if:
   * 1. At least one is a neutral color
   * 2. They are in the same color family (analogous)
   * 3. They are complementary colors
   * 
   * @param color1 - First color to compare
   * @param color2 - Second color to compare
   * @returns true if colors are compatible, false otherwise
   */
  areColorsCompatible(color1: Color, color2: Color): boolean {
    const c1 = this.normalizeColor(color1);
    const c2 = this.normalizeColor(color2);

    // Same color is always compatible
    if (c1 === c2) {
      return true;
    }

    // If either color is neutral, they're compatible
    if (ColorMatcher.NEUTRALS.has(c1) || ColorMatcher.NEUTRALS.has(c2)) {
      return true;
    }

    // Check if colors are in the same family (analogous)
    if (this.areAnalogous(c1, c2)) {
      return true;
    }

    // Check if colors are complementary
    if (this.areComplementary(c1, c2)) {
      return true;
    }

    return false;
  }

  /**
   * Gets all colors that are compatible with the given color.
   * 
   * @param color - The color to find compatible matches for
   * @returns Array of compatible colors
   */
  getCompatibleColors(color: Color): Color[] {
    const normalized = this.normalizeColor(color);
    const compatible = new Set<Color>();

    // Add all neutrals
    ColorMatcher.NEUTRALS.forEach(neutral => compatible.add(neutral));

    // Add the color itself
    compatible.add(normalized);

    // Add analogous colors (same family)
    const family = this.getColorFamily(normalized);
    if (family) {
      family.forEach(c => compatible.add(c));
    }

    // Add complementary colors
    const complementary = ColorMatcher.COMPLEMENTARY_PAIRS.get(normalized);
    if (complementary) {
      complementary.forEach(c => compatible.add(c));
    }

    // Also check if this color is complementary to others
    ColorMatcher.COMPLEMENTARY_PAIRS.forEach((complements, baseColor) => {
      if (complements.includes(normalized)) {
        compatible.add(baseColor);
      }
    });

    return Array.from(compatible);
  }

  /**
   * Normalizes a color string to lowercase for consistent comparison.
   */
  private normalizeColor(color: Color): string {
    return color.toLowerCase().trim();
  }

  /**
   * Checks if two colors are analogous (in the same color family).
   */
  private areAnalogous(color1: string, color2: string): boolean {
    for (const [, family] of ColorMatcher.COLOR_FAMILIES) {
      if (family.includes(color1) && family.includes(color2)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Checks if two colors are complementary.
   */
  private areComplementary(color1: string, color2: string): boolean {
    const complements1 = ColorMatcher.COMPLEMENTARY_PAIRS.get(color1);
    if (complements1 && complements1.includes(color2)) {
      return true;
    }

    const complements2 = ColorMatcher.COMPLEMENTARY_PAIRS.get(color2);
    if (complements2 && complements2.includes(color1)) {
      return true;
    }

    return false;
  }

  /**
   * Gets the color family for a given color.
   */
  private getColorFamily(color: string): string[] | undefined {
    for (const [, family] of ColorMatcher.COLOR_FAMILIES) {
      if (family.includes(color)) {
        return family;
      }
    }
    return undefined;
  }
}
