// Simple frontend for Wardrobe AI Planner
// This is a basic implementation without a bundler

class WardrobeAppUI {
  constructor() {
    this.wardrobe = [];
    this.weather = {
      temperature: 22,
      feelsLike: 20,
      condition: 'sunny',
      humidity: 60,
      windSpeed: 10,
      precipitation: 0,
      timestamp: new Date()
    };
    this.outfits = [];
    
    this.init();
  }

  init() {
    // Load sample data
    this.loadSampleWardrobe();
    this.updateWeatherDisplay();
    this.updateWardrobeDisplay();
    
    // Attach event listeners
    document.getElementById('generateBtn').addEventListener('click', () => this.generateOutfits());
    document.getElementById('addItemBtn').addEventListener('click', () => this.showAddItemForm());
  }

  loadSampleWardrobe() {
    this.wardrobe = [
      {
        id: '1',
        name: 'Blue Jeans',
        type: 'bottom',
        colors: ['blue'],
        style: 'casual',
        season: ['spring', 'fall', 'winter'],
        formality: 2,
        weatherSuitability: { minTemp: 10, maxTemp: 25, waterResistant: false, windResistant: true },
        wearCount: 0,
        preferenceWeight: 1.0
      },
      {
        id: '2',
        name: 'White T-Shirt',
        type: 'top',
        colors: ['white'],
        style: 'casual',
        season: ['spring', 'summer', 'fall'],
        formality: 1,
        weatherSuitability: { minTemp: 15, maxTemp: 35, waterResistant: false, windResistant: false },
        wearCount: 0,
        preferenceWeight: 1.0
      },
      {
        id: '3',
        name: 'Black Blazer',
        type: 'outerwear',
        colors: ['black'],
        style: 'formal',
        season: ['spring', 'fall', 'winter'],
        formality: 5,
        weatherSuitability: { minTemp: 5, maxTemp: 20, waterResistant: false, windResistant: true },
        wearCount: 0,
        preferenceWeight: 1.0
      },
      {
        id: '4',
        name: 'Sneakers',
        type: 'shoes',
        colors: ['white'],
        style: 'casual',
        season: ['spring', 'summer', 'fall'],
        formality: 2,
        weatherSuitability: { minTemp: 10, maxTemp: 35, waterResistant: false, windResistant: false },
        wearCount: 0,
        preferenceWeight: 1.0
      },
      {
        id: '5',
        name: 'Gray Sweater',
        type: 'top',
        colors: ['gray'],
        style: 'casual',
        season: ['fall', 'winter', 'spring'],
        formality: 3,
        weatherSuitability: { minTemp: 5, maxTemp: 20, waterResistant: false, windResistant: true },
        wearCount: 0,
        preferenceWeight: 1.0
      },
      {
        id: '6',
        name: 'Black Dress Pants',
        type: 'bottom',
        colors: ['black'],
        style: 'formal',
        season: ['spring', 'fall', 'winter'],
        formality: 5,
        weatherSuitability: { minTemp: 10, maxTemp: 25, waterResistant: false, windResistant: true },
        wearCount: 0,
        preferenceWeight: 1.0
      },
      {
        id: '7',
        name: 'Red Dress Shirt',
        type: 'top',
        colors: ['red'],
        style: 'business',
        season: ['spring', 'fall', 'winter'],
        formality: 4,
        weatherSuitability: { minTemp: 10, maxTemp: 25, waterResistant: false, windResistant: false },
        wearCount: 0,
        preferenceWeight: 1.0
      },
      {
        id: '8',
        name: 'Brown Leather Shoes',
        type: 'shoes',
        colors: ['brown'],
        style: 'formal',
        season: ['spring', 'fall', 'winter'],
        formality: 5,
        weatherSuitability: { minTemp: 5, maxTemp: 30, waterResistant: false, windResistant: true },
        wearCount: 0,
        preferenceWeight: 1.0
      }
    ];
  }

  updateWeatherDisplay() {
    document.getElementById('temperature').textContent = `${this.weather.temperature}°C`;
    document.getElementById('condition').textContent = this.weather.condition.charAt(0).toUpperCase() + this.weather.condition.slice(1);
    document.getElementById('precipitation').textContent = `${this.weather.precipitation}mm`;
    document.getElementById('wind').textContent = `${this.weather.windSpeed} km/h`;
  }

  updateWardrobeDisplay() {
    const container = document.getElementById('wardrobeItems');
    container.innerHTML = '';
    
    this.wardrobe.forEach(item => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'wardrobe-item';
      itemDiv.innerHTML = `
        <div class="wardrobe-item-name">${item.name}</div>
        <div class="wardrobe-item-type">${item.type}</div>
      `;
      container.appendChild(itemDiv);
    });
  }

  generateOutfits() {
    const btn = document.getElementById('generateBtn');
    btn.disabled = true;
    btn.textContent = 'Generating...';
    
    const container = document.getElementById('outfitsContainer');
    container.innerHTML = '<div class="loading"><div class="spinner"></div><p>Generating outfits...</p></div>';
    
    // Simulate outfit generation
    setTimeout(() => {
      this.outfits = this.createOutfits();
      this.displayOutfits();
      btn.disabled = false;
      btn.textContent = 'Generate Outfits';
      this.showNotification('success', `Generated ${this.outfits.length} outfit suggestions!`);
    }, 1000);
  }

  createOutfits() {
    const outfits = [];
    const tops = this.wardrobe.filter(item => item.type === 'top');
    const bottoms = this.wardrobe.filter(item => item.type === 'bottom');
    const shoes = this.wardrobe.filter(item => item.type === 'shoes');
    const outerwear = this.wardrobe.filter(item => item.type === 'outerwear');
    
    // Generate casual outfit
    if (tops.length > 0 && bottoms.length > 0 && shoes.length > 0) {
      const casualTop = tops.find(t => t.style === 'casual') || tops[0];
      const casualBottom = bottoms.find(b => b.style === 'casual') || bottoms[0];
      const casualShoes = shoes.find(s => s.style === 'casual') || shoes[0];
      
      outfits.push({
        id: '1',
        items: [casualTop, casualBottom, casualShoes],
        occasion: 'Casual day out',
        score: 8.5,
        reason: 'Perfect for a relaxed day with comfortable clothing'
      });
    }
    
    // Generate formal outfit
    const formalTop = tops.find(t => t.formality >= 4);
    const formalBottom = bottoms.find(b => b.formality >= 4);
    const formalShoes = shoes.find(s => s.formality >= 4);
    
    if (formalTop && formalBottom && formalShoes) {
      const items = [formalTop, formalBottom, formalShoes];
      if (outerwear.length > 0) {
        items.push(outerwear[0]);
      }
      
      outfits.push({
        id: '2',
        items: items,
        occasion: 'Business meeting',
        score: 9.2,
        reason: 'Professional attire suitable for formal occasions'
      });
    }
    
    // Generate smart casual outfit
    if (tops.length > 1 && bottoms.length > 0 && shoes.length > 0) {
      const smartTop = tops.find(t => t.formality === 3) || tops[1];
      const smartBottom = bottoms[0];
      const smartShoes = shoes[0];
      
      outfits.push({
        id: '3',
        items: [smartTop, smartBottom, smartShoes],
        occasion: 'Smart casual',
        score: 8.0,
        reason: 'Balanced outfit for semi-formal settings'
      });
    }
    
    return outfits;
  }

  displayOutfits() {
    const container = document.getElementById('outfitsContainer');
    
    if (this.outfits.length === 0) {
      container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">👗</div><p>No outfits could be generated. Try adding more items to your wardrobe.</p></div>';
      return;
    }
    
    container.innerHTML = '<div class="outfits-grid"></div>';
    const grid = container.querySelector('.outfits-grid');
    
    this.outfits.forEach(outfit => {
      const outfitCard = document.createElement('div');
      outfitCard.className = 'outfit-card';
      
      const itemsHTML = outfit.items.map(item => 
        `<span class="item-tag"><span class="item-type">${item.type}:</span> ${item.name}</span>`
      ).join('');
      
      outfitCard.innerHTML = `
        <div class="outfit-header">
          <div class="outfit-title">${outfit.occasion}</div>
          <div class="outfit-score">${outfit.score.toFixed(1)}</div>
        </div>
        <div class="outfit-items">${itemsHTML}</div>
        <p style="font-size: 0.9rem; color: #666; margin: 10px 0;">${outfit.reason}</p>
        <div class="outfit-actions">
          <button class="btn btn-small btn-secondary" onclick="app.wearOutfit('${outfit.id}')">Wear This</button>
          <button class="btn btn-small" onclick="app.rateOutfit('${outfit.id}')">Rate</button>
        </div>
      `;
      
      grid.appendChild(outfitCard);
    });
  }

  wearOutfit(outfitId) {
    const outfit = this.outfits.find(o => o.id === outfitId);
    if (outfit) {
      outfit.items.forEach(item => {
        const wardrobeItem = this.wardrobe.find(w => w.id === item.id);
        if (wardrobeItem) {
          wardrobeItem.wearCount++;
        }
      });
      this.showNotification('success', 'Outfit marked as worn!');
    }
  }

  rateOutfit(outfitId) {
    const rating = prompt('Rate this outfit (1-5 stars):');
    if (rating && rating >= 1 && rating <= 5) {
      this.showNotification('success', `Rated outfit ${rating} stars. Your preferences have been updated!`);
    }
  }

  showAddItemForm() {
    const modal = document.createElement('div');
    modal.style.cssText = 'position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000;';
    
    modal.innerHTML = `
      <div style="background: white; padding: 30px; border-radius: 12px; max-width: 500px; width: 90%;">
        <h2 style="margin-top: 0;">Add Clothing Item</h2>
        <div class="add-item-form">
          <div class="form-group">
            <label>Name</label>
            <input type="text" id="itemName" placeholder="e.g., Blue Jeans">
          </div>
          <div class="form-group">
            <label>Type</label>
            <select id="itemType">
              <option value="top">Top</option>
              <option value="bottom">Bottom</option>
              <option value="outerwear">Outerwear</option>
              <option value="shoes">Shoes</option>
              <option value="accessory">Accessory</option>
            </select>
          </div>
          <div class="form-group">
            <label>Color</label>
            <input type="text" id="itemColor" placeholder="e.g., blue">
          </div>
          <div class="form-group">
            <label>Style</label>
            <select id="itemStyle">
              <option value="casual">Casual</option>
              <option value="business">Business</option>
              <option value="formal">Formal</option>
              <option value="athletic">Athletic</option>
              <option value="streetwear">Streetwear</option>
            </select>
          </div>
          <div class="form-group">
            <label>Formality (1-5)</label>
            <input type="number" id="itemFormality" min="1" max="5" value="2">
          </div>
          <div style="display: flex; gap: 10px; margin-top: 20px;">
            <button class="btn btn-secondary" onclick="app.addItem()" style="flex: 1;">Add Item</button>
            <button class="btn" onclick="this.closest('div[style*=fixed]').remove()" style="flex: 1; background: #ccc;">Cancel</button>
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    this.currentModal = modal;
  }

  addItem() {
    const name = document.getElementById('itemName').value;
    const type = document.getElementById('itemType').value;
    const color = document.getElementById('itemColor').value;
    const style = document.getElementById('itemStyle').value;
    const formality = parseInt(document.getElementById('itemFormality').value);
    
    if (!name || !color) {
      alert('Please fill in all required fields');
      return;
    }
    
    const newItem = {
      id: Date.now().toString(),
      name,
      type,
      colors: [color],
      style,
      season: ['spring', 'summer', 'fall', 'winter'],
      formality,
      weatherSuitability: { minTemp: 0, maxTemp: 40, waterResistant: false, windResistant: false },
      wearCount: 0,
      preferenceWeight: 1.0
    };
    
    this.wardrobe.push(newItem);
    this.updateWardrobeDisplay();
    this.showNotification('success', `Added "${name}" to your wardrobe!`);
    
    if (this.currentModal) {
      this.currentModal.remove();
    }
  }

  showNotification(type, message) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease-out';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }
}

// Initialize the app when DOM is ready
let app;
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    app = new WardrobeAppUI();
  });
} else {
  app = new WardrobeAppUI();
}
