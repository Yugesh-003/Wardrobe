// Core type definitions for Wardrobe AI Planner

export type ItemId = string;
export type OutfitId = string;
export type EventId = string;

export type ClothingType = 'top' | 'bottom' | 'outerwear' | 'shoes' | 'accessory';

export type Style = 'casual' | 'business' | 'formal' | 'athletic' | 'streetwear';

export type FormalityLevel = 1 | 2 | 3 | 4 | 5;

export type Season = 'spring' | 'summer' | 'fall' | 'winter';

export type Color = string;

export type WeatherCondition = 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'windy';

export type EventType = 'work' | 'social' | 'athletic' | 'formal' | 'casual';

export type Rating = 1 | 2 | 3 | 4 | 5;

export type WeatherSuitability = {
  minTemp: number;  // Celsius
  maxTemp: number;
  waterResistant: boolean;
  windResistant: boolean;
};

export type ClothingItem = {
  id: ItemId;
  type: ClothingType;
  name: string;
  colors: Color[];
  style: Style;
  formality: FormalityLevel;
  season: Season[];
  weatherSuitability: WeatherSuitability;
  imageUrl?: string;
  lastWorn?: Date;
  wearCount: number;
  preferenceWeight: number;  // Learned from feedback
};

export type WeatherData = {
  temperature: number;  // Celsius
  feelsLike: number;
  condition: WeatherCondition;
  precipitation: number;  // mm
  windSpeed: number;  // km/h
  humidity: number;  // percentage
  timestamp: Date;
};

export type CalendarEvent = {
  id: EventId;
  title: string;
  startTime: Date;
  endTime: Date;
  location?: string;
  description?: string;
  eventType: EventType;
  formalityLevel: FormalityLevel;
};

export type Outfit = {
  id: OutfitId;
  items: ClothingItem[];
  occasion: string;
  weather: WeatherData;
  createdAt: Date;
  rating?: Rating;
  worn: boolean;
  wornDate?: Date;
};

export type UserPreferences = {
  favoriteColors: Color[];
  favoriteStyles: Style[];
  avoidColors: Color[];
  itemWeights: Map<ItemId, number>;
  outfitHistory: OutfitId[];
};

export type OutfitFilters = {
  colors?: Color[];
  excludedItems?: ItemId[];
  stylePreference?: Style;
};

export type Location = {
  latitude: number;
  longitude: number;
  city?: string;
};

// Result type for error handling
export type Result<T, E = Error> = 
  | { success: true; value: T }
  | { success: false; error: E };
