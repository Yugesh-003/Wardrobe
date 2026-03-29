# Wardrobe AI Planner

Smart outfit recommendation system that helps users decide what to wear each day by analyzing weather conditions, calendar events, and their existing wardrobe.

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Choose How to Run

**Option A: Web Interface (Recommended)**
```bash
npm run serve
```
Then open **http://localhost:3000** in your browser.

**Option B: Command-Line Demo**
```bash
npm run demo
```

**Option C: Run Tests**
```bash
npm test
```

## Features

- 👕 Digital wardrobe management (add, edit, delete clothing items)
- 🌤️ Weather-based outfit recommendations
- 📅 Calendar event integration for appropriate outfit suggestions
- 🎨 Color compatibility matching using color theory
- 🧠 Machine learning from user feedback
- 🔍 Advanced filtering (by color, style, exclusions)
- ⚡ Fast outfit generation (<2 seconds)

## Running the Application

### Web Interface (Frontend) - Recommended

The easiest way to use the application:

```bash
npm run serve
```

Then open your browser to: **http://localhost:3000**

**What you can do:**
- 👕 View your wardrobe items (8 pre-loaded sample items)
- ➕ Add new clothing items using the "Add Item" button
- 🌤️ See current weather conditions (temperature, precipitation, wind)
- ✨ Click "Generate Outfits" to get 3 outfit suggestions
- ⭐ Rate outfits (1-5 stars) to improve recommendations
- 👔 Mark outfits as worn to track usage
- 📱 Works on desktop and mobile browsers

**How it works:**
- The frontend runs entirely in the browser using vanilla JavaScript
- No backend server needed - it simulates the outfit generation logic
- All data is stored in memory (resets when you refresh)
- Perfect for testing and demonstration

**To stop the server:** Press `Ctrl+C` in the terminal

### Command-Line Demo

Run a quick demo in your terminal:

```bash
npm run demo
```

This will:
1. Add 6 sample clothing items to the wardrobe
2. Set weather conditions (22°C, sunny)
3. Generate outfit suggestions
4. Display wardrobe statistics

**Example output:**
```
🎨 Wardrobe AI Planner Demo

📦 Adding clothing items...

📊 Wardrobe Stats:
Total items: 6
Items by type: { bottom: 2, top: 2, outerwear: 1, shoes: 1 }

🌤️  Setting weather data...

👔 Generating outfit suggestions...

✨ Generated 1 outfit(s):

Outfit 1:
  - White T-Shirt (top)
  - Blue Jeans (bottom)
  - Sneakers (shoes)
  Occasion: Daily wear
```

### Manual Build and Run

If you want to build and run manually:

```bash
# Build TypeScript to JavaScript
npm run build

# Run the demo
node dist/demo.js
```

## Testing

Run all tests (102 tests across 8 files):

```bash
npm test
```

Run tests in watch mode (auto-rerun on file changes):

```bash
npm run test:watch
```

The test suite includes:
- **Unit tests** for all core functionality
- **Property-based tests** using `fast-check` (100+ iterations each)
- Tests for wardrobe management, outfit generation, weather service, calendar service, and more

## Available Commands

| Command | Description |
|---------|-------------|
| `npm install` | Install all dependencies |
| `npm run serve` | Start web interface at http://localhost:3000 |
| `npm run demo` | Run command-line demo |
| `npm test` | Run all tests once |
| `npm run test:watch` | Run tests in watch mode |
| `npm run build` | Compile TypeScript to JavaScript |
| `npm run dev` | Watch mode for TypeScript compilation |

## Project Structure

```
src/
├── domain/          # Domain models and business logic
│   └── wardrobe-manager.ts
├── services/        # External service integrations
│   ├── weather-service.ts
│   ├── calendar-service.ts
│   ├── outfit-generator.ts
│   └── preference-learner.ts
├── utils/           # Utility functions and helpers
│   └── color-matcher.ts
├── types/           # TypeScript type definitions
├── test-utils/      # Testing utilities and configurations
├── wardrobe-app.ts  # Main application class
└── demo.ts          # Command-line demo

public/
├── index.html       # Web interface HTML
└── app.js           # Frontend JavaScript (vanilla JS)
```

## Programmatic Usage

To use the application programmatically in your own TypeScript/JavaScript code:

```typescript
import { WardrobeApp } from './wardrobe-app';

// Initialize the app
const app = new WardrobeApp({
  location: { latitude: 40.7128, longitude: -74.0060, city: 'New York' }
});

// Add clothing items
app.addClothingItem({
  name: 'Blue Jeans',
  type: 'bottom',
  colors: ['blue'],
  style: 'casual',
  season: ['spring', 'fall'],
  formality: 2,
  weatherSuitability: {
    minTemp: 10,
    maxTemp: 25,
    waterResistant: false,
    windResistant: true
  },
  wearCount: 0,
  preferenceWeight: 1.0
});

// Set weather manually
app.setManualWeather({
  temperature: 22,
  feelsLike: 20,
  condition: 'sunny',
  humidity: 60,
  windSpeed: 10,
  precipitation: 0,
  timestamp: new Date()
});

// Generate outfits
const outfits = await app.generateOutfits();
if (outfits.success) {
  console.log('Generated outfits:', outfits.value);
}
```

## API Overview

The main `WardrobeApp` class provides these key methods:

### Wardrobe Management
- `addClothingItem(item)` - Add a new clothing item
- `updateClothingItem(id, updates)` - Update an existing item
- `deleteClothingItem(id)` - Remove an item
- `getAllClothingItems()` - Get all items
- `getWardrobeStats()` - Get wardrobe statistics

### Outfit Generation
- `generateOutfits(date?, filters?, preferences?)` - Generate outfit suggestions
- `generateAlternativeOutfits(currentOutfits, filters?)` - Get alternative suggestions

### Feedback & Learning
- `recordOutfitFeedback(outfit, rating)` - Rate an outfit (1-5 stars)
- `recordOutfitWorn(outfit, date?)` - Mark an outfit as worn

### Weather & Calendar
- `setManualWeather(weatherData)` - Set weather manually
- `addCalendarEvent(event)` - Add a calendar event
- `updateLocation(location)` - Change location for weather

### Notifications
- `getNotifications()` - Get all notifications
- `getRecentNotifications(count?)` - Get recent notifications
- `clearNotifications()` - Clear all notifications

## Architecture

The system follows a layered architecture:

```
Presentation Layer (UI)
        ↓
Application Layer (WardrobeApp, OutfitGenerator)
        ↓
Domain Layer (WardrobeManager, ColorMatcher)
        ↓
Infrastructure Layer (WeatherService, CalendarService)
```

## Requirements & Design

Full requirements and design documentation can be found in:
- `.kiro/specs/wardrobe-ai-planner/requirements.md`
- `.kiro/specs/wardrobe-ai-planner/design.md`
- `.kiro/specs/wardrobe-ai-planner/tasks.md`

## Troubleshooting

**Port 3000 already in use?**
```bash
# Kill the process using port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or use a different port by modifying package.json serve script
```

**Tests failing?**
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
npm test
```

**Build errors?**
```bash
# Clean build
rm -rf dist
npm run build
```

## Future Enhancements

- Real weather API integration (OpenWeatherMap, Weather.com)
- Real calendar API integration (Google Calendar, Outlook)
- Image upload and storage for clothing items
- Data persistence (database integration)
- User authentication and authorization
- Data encryption at rest
- Mobile app version
- Web frontend with modern bundler (Vite/Webpack)

## License

MIT
