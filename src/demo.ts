import { WardrobeApp } from './wardrobe-app';

async function main() {
  console.log('🎨 Wardrobe AI Planner Demo\n');

  // Initialize the app
  const app = new WardrobeApp({
    location: { latitude: 40.7128, longitude: -74.0060, city: 'New York' }
  });

  // Add some sample clothing items
  console.log('📦 Adding clothing items...');
  
  app.addClothingItem({
    name: 'Blue Jeans',
    type: 'bottom',
    colors: ['blue'],
    style: 'casual',
    season: ['spring', 'fall', 'winter'],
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

  app.addClothingItem({
    name: 'White T-Shirt',
    type: 'top',
    colors: ['white'],
    style: 'casual',
    season: ['spring', 'summer', 'fall'],
    formality: 1,
    weatherSuitability: {
      minTemp: 15,
      maxTemp: 35,
      waterResistant: false,
      windResistant: false
    },
    wearCount: 0,
    preferenceWeight: 1.0
  });

  app.addClothingItem({
    name: 'Black Blazer',
    type: 'outerwear',
    colors: ['black'],
    style: 'formal',
    season: ['spring', 'fall', 'winter'],
    formality: 5,
    weatherSuitability: {
      minTemp: 5,
      maxTemp: 20,
      waterResistant: false,
      windResistant: true
    },
    wearCount: 0,
    preferenceWeight: 1.0
  });

  app.addClothingItem({
    name: 'Sneakers',
    type: 'shoes',
    colors: ['white'],
    style: 'casual',
    season: ['spring', 'summer', 'fall'],
    formality: 2,
    weatherSuitability: {
      minTemp: 10,
      maxTemp: 35,
      waterResistant: false,
      windResistant: false
    },
    wearCount: 0,
    preferenceWeight: 1.0
  });

  app.addClothingItem({
    name: 'Gray Sweater',
    type: 'top',
    colors: ['gray'],
    style: 'casual',
    season: ['fall', 'winter', 'spring'],
    formality: 3,
    weatherSuitability: {
      minTemp: 5,
      maxTemp: 20,
      waterResistant: false,
      windResistant: true
    },
    wearCount: 0,
    preferenceWeight: 1.0
  });

  app.addClothingItem({
    name: 'Black Dress Pants',
    type: 'bottom',
    colors: ['black'],
    style: 'formal',
    season: ['spring', 'fall', 'winter'],
    formality: 5,
    weatherSuitability: {
      minTemp: 10,
      maxTemp: 25,
      waterResistant: false,
      windResistant: true
    },
    wearCount: 0,
    preferenceWeight: 1.0
  });

  // Get wardrobe stats
  const statsResult = app.getWardrobeStats();
  if (statsResult.success) {
    console.log('\n📊 Wardrobe Stats:');
    console.log(`Total items: ${statsResult.value.totalItems}`);
    console.log('Items by type:', statsResult.value.itemsByType);
  }

  // Set manual weather (since we don't have a real API)
  console.log('\n🌤️  Setting weather data...');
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
  console.log('\n👔 Generating outfit suggestions...');
  const outfitsResult = await app.generateOutfits();
  
  if (outfitsResult.success) {
    console.log(`\n✨ Generated ${outfitsResult.value.length} outfit(s):\n`);
    outfitsResult.value.forEach((outfit, index) => {
      console.log(`Outfit ${index + 1}:`);
      outfit.items.forEach(item => {
        console.log(`  - ${item.name} (${item.type})`);
      });
      console.log(`  Occasion: ${outfit.occasion}`);
      console.log(`  Created: ${outfit.createdAt.toLocaleTimeString()}\n`);
    });
  } else {
    console.log(`\n❌ Failed to generate outfits: ${outfitsResult.error.message}`);
  }

  // Show notifications
  const notifications = app.getRecentNotifications();
  console.log('📬 Recent notifications:');
  notifications.forEach(notif => {
    console.log(`  [${notif.type.toUpperCase()}] ${notif.message}`);
  });
}

main().catch(console.error);
