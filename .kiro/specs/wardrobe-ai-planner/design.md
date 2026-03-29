# Design Document: Wardrobe AI Planner

## Overview

The Wardrobe AI Planner is a recommendation system that combines wardrobe management, weather data integration, and calendar analysis to generate personalized outfit suggestions. The system uses a rule-based matching algorithm to ensure color compatibility, style consistency, and weather appropriateness while learning from user feedback to improve recommendations over time.

## Architecture

The system follows a layered architecture with clear separation of concerns:

```
┌─────────────────────────────────────────┐
│         Presentation Layer              │
│  (UI Components, User Interactions)     │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         Application Layer               │
│  (Outfit Generator, Recommendation      │
│   Engine, Preference Learning)          │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         Domain Layer                    │
│  (Wardrobe, Clothing Items, Outfits,    │
│   Color Matching, Style Rules)          │
└─────────────────────────────────────────┘
                  ↓
┌─────────────────────────────────────────┐
│         Infrastructure Layer            │
│  (Data Storage, Weather API,            │
│   Calendar Integration, Cache)          │
└─────────────────────────────────────────┘
```

## Components and Interfaces

### 1. Wardrobe Manager
Manages the user's collection of clothing items.

**Interface:**
```typescript
interface WardrobeManager {
  addItem(item: ClothingItem): Result<ItemId, Error>
  updateItem(id: ItemId, updates: Partial<ClothingItem>): Result<void, Error>
  deleteItem(id: ItemId): Result<void, Error>
  getItem(id: ItemId): Result<ClothingItem, Error>
  getAllItems(): Result<ClothingItem[], Error>
  getItemsByCategory(category: ClothingCategory): Result<ClothingItem[], Error>
}
```

### 2. Weather Service
Fetches and caches weather data from external APIs.

**Interface:**
```typescript
interface WeatherService {
  getCurrentWeather(location: Location): Promise<WeatherData>
  getCachedWeather(): Result<WeatherData, Error>
  isCacheValid(): boolean
}
```

### 3. Calendar Service
Retrieves and analyzes calendar events for the day.

**Interface:**
```typescript
interface CalendarService {
  getEventsForDay(date: Date): Promise<CalendarEvent[]>
  analyzeEventFormality(event: CalendarEvent): FormalityLevel
}
```

### 4. Outfit Generator
Core recommendation engine that creates outfit combinations.

**Interface:**
```typescript
interface OutfitGenerator {
  generateOutfits(
    wardrobe: ClothingItem[],
    weather: WeatherData,
    events: CalendarEvent[],
    preferences: UserPreferences,
    filters: OutfitFilters
  ): Result<Outfit[], Error>
  
  validateOutfit(outfit: Outfit): boolean
}
```

### 5. Color Matcher
Determines color compatibility between clothing items.

**Interface:**
```typescript
interface ColorMatcher {
  areColorsCompatible(color1: Color, color2: Color): boolean
  getCompatibleColors(color: Color): Color[]
}
```

### 6. Preference Learner
Tracks user feedback and adjusts recommendations.

**Interface:**
```typescript
interface PreferenceLearner {
  recordFeedback(outfit: Outfit, rating: Rating): void
  recordWorn(outfit: Outfit, date: Date): void
  getPreferenceScore(outfit: Outfit): number
  updateItemWeights(): void
}
```

## Data Models

### ClothingItem
```typescript
type ClothingItem = {
  id: ItemId
  type: ClothingType  // 'top' | 'bottom' | 'outerwear' | 'shoes' | 'accessory'
  name: string
  colors: Color[]
  style: Style  // 'casual' | 'business' | 'formal' | 'athletic' | 'streetwear'
  formality: FormalityLevel  // 1-5 scale
  season: Season[]  // ['spring', 'summer', 'fall', 'winter']
  weatherSuitability: WeatherSuitability
  imageUrl?: string
  lastWorn?: Date
  wearCount: number
  preferenceWeight: number  // Learned from feedback
}

type WeatherSuitability = {
  minTemp: number  // Celsius
  maxTemp: number
  waterResistant: boolean
  windResistant: boolean
}
```

### Outfit
```typescript
type Outfit = {
  id: OutfitId
  items: ClothingItem[]
  occasion: string
  weather: WeatherData
  createdAt: Date
  rating?: Rating
  worn: boolean
  wornDate?: Date
}
```

### WeatherData
```typescript
type WeatherData = {
  temperature: number  // Celsius
  feelsLike: number
  condition: WeatherCondition  // 'sunny' | 'cloudy' | 'rainy' | 'snowy' | 'windy'
  precipitation: number  // mm
  windSpeed: number  // km/h
  humidity: number  // percentage
  timestamp: Date
}
```

### CalendarEvent
```typescript
type CalendarEvent = {
  id: EventId
  title: string
  startTime: Date
  endTime: Date
  location?: string
  description?: string
  eventType: EventType  // 'work' | 'social' | 'athletic' | 'formal' | 'casual'
  formalityLevel: FormalityLevel
}
```

### UserPreferences
```typescript
type UserPreferences = {
  favoriteColors: Color[]
  favoriteStyles: Style[]
  avoidColors: Color[]
  itemWeights: Map<ItemId, number>
  outfitHistory: OutfitId[]
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Wardrobe CRUD operations preserve data integrity
*For any* valid clothing item with any combination of attributes (type, color, style, season, formality, image), adding the item to the wardrobe then retrieving it should return an equivalent item with all attributes intact. Similarly, updating any attributes then retrieving should reflect those updates.
**Validates: Requirements 1.1, 1.2, 1.4**

### Property 2: Deletion removes items completely
*For any* wardrobe containing a clothing item, deleting that item should result in the item not being present in subsequent retrievals or outfit suggestions.
**Validates: Requirements 1.5**

### Property 3: Weather data completeness
*For any* successful weather service request, the returned weather data should include all required fields: temperature, precipitation, and wind conditions.
**Validates: Requirements 2.1**

### Property 4: Weather cache validity
*For any* cached weather data, if the cache timestamp is less than one hour old, the system should return cached data without making a new API call. After one hour, the cache should be considered invalid.
**Validates: Requirements 2.3**

### Property 5: Weather-appropriate clothing selection
*For any* outfit generated when weather conditions include precipitation, at least one item in the outfit should have waterResistant set to true.
**Validates: Requirements 2.4**

### Property 6: Event-based formality matching
*For any* calendar event with a specified formality level or type (formal, athletic, etc.), the generated outfit should contain items whose average formality matches the event requirements.
**Validates: Requirements 3.2, 3.3**

### Property 7: Multiple events generate multiple outfits
*For any* set of calendar events with different formality levels, the system should generate at least one distinct outfit suggestion per event.
**Validates: Requirements 3.4**

### Property 8: Outfit completeness
*For any* generated outfit, it must contain at minimum one item of type 'top' and one item of type 'bottom'.
**Validates: Requirements 4.1**

### Property 9: Color compatibility in outfits
*For any* generated outfit, all color pairs between items should pass the color compatibility check according to color theory rules.
**Validates: Requirements 4.2**

### Property 10: Formality consistency
*For any* generated outfit, the formality level variance across all items should not exceed one level on the formality scale.
**Validates: Requirements 4.3**

### Property 11: Cold weather layering
*For any* outfit generated when temperature is below a threshold requiring layering, the outfit should include at least one item of type 'outerwear'.
**Validates: Requirements 4.4**

### Property 12: Multiple outfit options
*For any* outfit generation request with a wardrobe containing sufficient items (at least 6 tops and 6 bottoms), the system should return at least three distinct outfit combinations.
**Validates: Requirements 4.5**

### Property 13: Feedback persistence
*For any* outfit and associated rating or worn date, storing the feedback then retrieving the outfit should return the same feedback data.
**Validates: Requirements 5.1, 5.2**

### Property 14: Positive feedback increases preference
*For any* outfit that receives a high rating (4 or 5 stars), generating new outfits after recording the rating should result in similar item combinations having higher preference scores than before the rating.
**Validates: Requirements 5.3**

### Property 15: Negative feedback reduces recurrence
*For any* outfit that receives a low rating (1 or 2 stars), the probability of generating an identical outfit in subsequent requests should be lower than before the negative feedback.
**Validates: Requirements 5.4**

### Property 16: Rejected items decrease in frequency
*For any* clothing item that appears in multiple rejected outfits (rated 1-2 stars), the item's selection weight should decrease, making it less likely to appear in future suggestions.
**Validates: Requirements 5.5**

### Property 17: Color filter application
*For any* color filter applied to outfit generation, all returned outfits should contain at least one item with the specified color.
**Validates: Requirements 7.1**

### Property 18: Item exclusion effectiveness
*For any* set of excluded items specified in filters, no generated outfit should contain any of the excluded items.
**Validates: Requirements 7.2**

### Property 19: Style filter prioritization
*For any* style preference filter applied, the average style match score of generated outfits should be higher than outfits generated without the filter.
**Validates: Requirements 7.3**

### Property 20: Filter clearing restores defaults
*For any* wardrobe and weather conditions, generating outfits with filters applied then cleared should produce results equivalent to generating outfits with no filters from the start.
**Validates: Requirements 7.5**

### Property 21: Performance within bounds
*For any* outfit generation request with a wardrobe of up to 500 items, the algorithm should complete within two seconds.
**Validates: Requirements 6.2**

### Property 22: Data encryption at rest
*For any* clothing item stored in the database, the persisted representation should be encrypted and not readable as plaintext without the decryption key.
**Validates: Requirements 8.1**

### Property 23: Authenticated access control
*For any* data access operation (read, write, update, delete) attempted without valid authentication credentials, the system should reject the request with an authentication error.
**Validates: Requirements 8.4**

### Property 24: User data isolation
*For any* user's clothing items and photos, attempts to access that data using a different user's credentials should be rejected with an authorization error.
**Validates: Requirements 8.5**

## Error Handling

### Weather Service Errors
- **Network Failure**: Return cached data if available and valid; otherwise, prompt user for manual weather input
- **Invalid API Response**: Log error, notify user, and request manual input
- **Rate Limiting**: Use cached data and schedule retry

### Calendar Service Errors
- **Authentication Failure**: Prompt user to re-authenticate
- **No Events Found**: Generate casual outfit suggestions based on weather only
- **Parse Errors**: Skip malformed events and process valid ones

### Outfit Generation Errors
- **Insufficient Items**: Notify user that wardrobe needs more items in specific categories
- **No Valid Combinations**: Relax constraints progressively (formality, then color, then style)
- **Performance Timeout**: Return partial results with fewer options

### Data Storage Errors
- **Write Failure**: Retry up to 3 times with exponential backoff
- **Read Failure**: Return cached data if available; otherwise, return error to user
- **Corruption Detected**: Attempt recovery from backup; notify user if unrecoverable

## Testing Strategy

### Unit Testing
The system will use unit tests to verify specific behaviors and edge cases:

- Wardrobe operations (add, update, delete, retrieve)
- Color matching rules for specific color combinations
- Formality level calculations for known event types
- Cache expiration logic with specific timestamps
- Filter application for specific criteria
- Error handling for known failure scenarios

### Property-Based Testing
The system will use property-based testing to verify universal correctness properties across all inputs. We will use **fast-check** (for TypeScript/JavaScript) as the property-based testing library.

Each property-based test will:
- Run a minimum of 100 iterations with randomly generated inputs
- Be tagged with a comment referencing the specific correctness property from this design document
- Use the format: `// Feature: wardrobe-ai-planner, Property X: [property description]`
- Validate that the property holds across all generated test cases

Property-based tests will cover:
- Wardrobe CRUD operations maintaining data integrity (Property 1, 2)
- Weather caching behavior across various timestamps (Property 3)
- Outfit generation rules across diverse wardrobes (Properties 4-8, 11-12)
- Preference learning across different feedback patterns (Properties 9-10)
- Performance constraints across varying input sizes (Property 13)
- Security properties for data storage (Property 14)

### Integration Testing
- End-to-end outfit generation flow with real weather API (mocked in CI)
- Calendar integration with sample event data
- User feedback loop affecting subsequent recommendations
- Multi-day usage patterns and preference evolution

### Performance Testing
- Outfit generation with wardrobes of varying sizes (10, 50, 100, 500 items)
- Concurrent user requests
- Cache hit/miss ratios under load
- Database query optimization validation
