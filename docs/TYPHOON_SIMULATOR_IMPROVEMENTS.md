# TYPHOON SIMULATOR - COMPREHENSIVE IMPROVEMENT ROADMAP

## 📋 Executive Summary

Your typhoon simulator has a solid foundation but can be significantly enhanced in 4 key areas:

1. **🗺️ Satellite Map Integration** - Switch to satellite imagery like index.astro
2. **💨 Realistic Wind Physics** - Add wind vectors, Coriolis effects, and spiral patterns
3. **🌾 PH Farmland Distribution** - Integrate nationwide agricultural data
4. **💰 Enhanced Damage Calculation** - Move from generic formula to asset-based assessment

---

## 🎯 PHASE 1: SATELLITE MAP INTEGRATION (1-2 hours)

### Current State
- Uses basic Leaflet tiles (standard OSM style)
- Simple cartographic map

### Target State
- Satellite imagery like `index.astro`
- Better visual context for typhoon tracking
- Real terrain visibility for damage assessment

### Implementation Steps

#### Step 1: Check index.astro Satellite Setup
```bash
# Look for this pattern in src/pages/index.astro
# to see which satellite provider is used
```

**Expected setup (Esri Satellite):**
```javascript
const satelliteLayer = L.tileLayer(
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  {
    attribution: '© Esri, DigitalGlobe, GeoEye, Earthstar Geographics',
    maxZoom: 19
  }
);
```

#### Step 2: Update typhoon-simulator.ts
In `src/scripts/typhoon-simulator.ts`, find the `initializeMap()` function and add satellite layer:

```typescript
// FIND: Where tiles are added to map
// BEFORE (current):
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {...}).addTo(map);

// AFTER (new):
// Add multiple layer options
const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap',
  maxZoom: 19
});

const satelliteLayer = L.tileLayer(
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  {
    attribution: '© Esri',
    maxZoom: 19
  }
);

// Default to satellite
satelliteLayer.addTo(map);

// Add layer switcher
L.control.layers(
  {
    'Satellite': satelliteLayer,
    'Street Map': osmLayer
  },
  {},
  { position: 'topright' }
).addTo(map);
```

#### Step 3: Update CSS for Better Map Visibility
In `src/styles/typhoon-simulator.css`:

```css
/* Enhanced map styling for satellite view */
#typhoon-map {
  background-color: #1a1a2e;  /* Darker fallback while loading */
}

.leaflet-container {
  background-color: #0f3460;  /* Ocean-like blue while loading */
}

/* Improve legend readability over satellite */
.map-legend {
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(5px);
  font-weight: 500;
}

/* Satellite-specific adjustments */
.satellite-mode .map-legend {
  background: rgba(0, 0, 0, 0.7);
  color: #ffffff;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5);
}
```

---

## 💨 PHASE 2: REALISTIC WIND PHYSICS (2-4 hours)

### Current State
```typescript
// src/scripts/typhoon-simulator.ts (line ~538)
function calculateWindAtDistance(centerWindSpeed, distance, maxRadius) {
  // Simple linear decrease
  return centerWindSpeed * (1 - distance / maxRadius);
}
```

### Issues
- No spiral structure
- No Coriolis effect
- Wind zones too uniform
- No directional variation

### Enhancement: Wind Physics System

#### 2A: Add Wind Vector Visualization

```typescript
// NEW FILE: src/scripts/wind-physics.ts
class WindPhysicsEngine {
  /**
   * Calculate wind speed at point considering:
   * - Distance from eye
   * - Azimuthal angle
   * - Coriolis effect
   * - Asymmetry due to forward motion
   */
  calculateWindSpeed(
    pointLat: number,
    pointLng: number,
    typhoonCenter: { lat: number; lng: number },
    typhoonHeading: number,
    forwardSpeed: number,
    maxWindSpeed: number
  ): { speed: number; direction: number } {
    // 1. Distance from eye
    const distance = this.calculateDistance(pointLat, pointLng, typhoonCenter.lat, typhoonCenter.lng);
    
    // 2. Angle from north
    const bearing = this.calculateBearing(
      typhoonCenter.lat, typhoonCenter.lng,
      pointLat, pointLng
    );
    
    // 3. Asymmetry: right side of motion path is stronger
    const relativeAngle = bearing - typhoonHeading;
    const asymmetryFactor = 1 + (forwardSpeed / maxWindSpeed) * Math.sin(relativeAngle * Math.PI / 180);
    
    // 4. Eye wall wind model (Rankine vortex)
    const coreRadius = 30; // km
    let windAtDistance: number;
    
    if (distance < coreRadius) {
      // Inside core: wind increases rapidly
      windAtDistance = maxWindSpeed * (distance / coreRadius);
    } else {
      // Outside core: exponential decay
      windAtDistance = maxWindSpeed * Math.exp(-(distance - coreRadius) / 40);
    }
    
    // 5. Apply asymmetry and forward speed effects
    const finalWind = windAtDistance * asymmetryFactor;
    
    // 6. Wind direction (inflow angle ~25° toward center, rotated by motion)
    const inflowAngle = bearing + 25 + (forwardSpeed / 10); // Coriolis-like effect
    
    return {
      speed: Math.max(0, finalWind),
      direction: inflowAngle % 360
    };
  }
  
  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth radius in km
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lng2 - lng1) * Math.PI / 180;
    
    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    
    return R * c;
  }
  
  private calculateBearing(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δλ = (lng2 - lng1) * Math.PI / 180;
    
    const y = Math.sin(Δλ) * Math.cos(φ2);
    const x = Math.cos(φ1) * Math.sin(φ2) -
              Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
    
    const bearing = Math.atan2(y, x) * 180 / Math.PI;
    return (bearing + 360) % 360;
  }
}

export const windEngine = new WindPhysicsEngine();
```

#### 2B: Visualize Wind Vectors on Map

```typescript
// In typhoon-simulator.ts, update updateWindSpeedZones()

function updateWindSpeedZones(frameData: any) {
  // Remove old wind vectors
  if (animationState.windZones.length > 0) {
    animationState.windZones.forEach(marker => map.removeLayer(marker));
    animationState.windZones = [];
  }
  
  // Create wind vector grid
  const gridSpacing = 0.05; // ~5km grid
  const bounds = map.getBounds();
  
  for (let lat = bounds.getSouth(); lat < bounds.getNorth(); lat += gridSpacing) {
    for (let lng = bounds.getWest(); lng < bounds.getEast(); lng += gridSpacing) {
      // Calculate wind at this point
      const wind = windEngine.calculateWindSpeed(
        lat, lng,
        { lat: frameData.lat, lng: frameData.lng },
        frameData.heading || 0,
        frameData.forwardSpeed || 20,
        frameData.windSpeed || 150
      );
      
      // Create wind barb (arrow showing direction and intensity)
      const windArrow = createWindBarb(lat, lng, wind.direction, wind.speed, frameData.windSpeed);
      windArrow.addTo(map);
      animationState.windZones.push(windArrow);
    }
  }
}

function createWindBarb(lat: number, lng: number, direction: number, speed: number, maxSpeed: number) {
  // Barb styling based on wind intensity
  const intensity = Math.min(1, speed / maxSpeed);
  const color = getWindColor(intensity);
  const size = 2 + (intensity * 8); // Scale 2-10px
  
  // Create arrow marker
  const html = `
    <div style="
      transform: rotate(${direction}deg);
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border-radius: 50%;
      opacity: ${0.6 + intensity * 0.4};
      box-shadow: 0 0 ${5 + intensity * 15}px ${color}80;
    "></div>
  `;
  
  return L.marker([lat, lng], {
    icon: L.divIcon({
      html,
      iconSize: [size, size],
      className: 'wind-barb'
    })
  });
}

function getWindColor(intensity: number): string {
  // Green -> Yellow -> Orange -> Red gradient
  if (intensity < 0.25) return '#4ade80'; // Light green
  if (intensity < 0.5) return '#fbbf24';  // Amber
  if (intensity < 0.75) return '#fb923c'; // Orange
  return '#ef4444'; // Red
}
```

#### 2C: Add Wind Direction Animation

```typescript
// In typhoon-simulator.ts, update calculateCropDamage()

function calculateCropDamage(frameData: any) {
  // ... existing code ...
  
  // NEW: Wind direction changes the damage pattern
  const windDirectionEffect = 1 + (Math.cos(frameData.windDirection || 0) * 0.3);
  
  riceFarms.forEach(farm => {
    const distance = calculateDistance(
      [farm.lat, farm.lng],
      [frameData.lat, frameData.lng]
    );
    
    // Get directional wind
    const wind = windEngine.calculateWindSpeed(
      farm.lat, farm.lng,
      { lat: frameData.lat, lng: frameData.lng },
      frameData.heading,
      frameData.forwardSpeed,
      frameData.windSpeed
    );
    
    // Wind direction affects different crop orientations differently
    const cropOrientation = farm.cropStage === 'flowering' ? 45 : 0; // Varies by growth stage
    const orientationEffect = 1 + (Math.cos((wind.direction - cropOrientation) * Math.PI / 180) * 0.2);
    
    const damagePercent = calculateDamagePercentage(
      wind.speed * orientationEffect,
      farm.cropStage,
      farm.soilType
    );
    
    // ... rest of damage calculation ...
  });
}
```

---

## 🌾 PHASE 3: PH FARMLAND DISTRIBUTION (Once data gathered)

### What to Tell Your Other AI

**Exact Prompt:**
```
I need Philippine farmland/agricultural data for a typhoon simulation system. 
Please gather and compile in GeoJSON format:

PRIORITY 1 - RICE FIELD DATA:
- Rice paddy field locations and boundaries (all 17 regions, all provinces)
- Separate layers for: irrigated vs rainfed
- Include current crop stage distribution maps
- Source: OpenStreetMap (landuse=farmland + crop=rice tags), Sentinel-2 satellite imagery

PRIORITY 2 - FARMLAND STATISTICS:
- Farm size distribution by province
- Crop types breakdown by municipality
- Asset values (equipment, irrigation infrastructure, storage)
- From: Philippine Statistics Authority (PSA) reports, BARs regional data

PRIORITY 3 - VULNERABILITY DATA:
- Historical typhoon damage assessments by area
- Recovery time statistics by region
- Soil types and flood vulnerability maps
- Irrigation system quality ratings

RETURN FORMAT:
1. File: ph_farmlands_complete.geojson
   - MultiPolygon features for each farm
   - Properties: province, municipality, area_hectares, crop_type, 
     irrigation_type, soil_type, asset_value_php, vulnerability_score
   - Include timestamp, data_source

2. File: ph_agricultural_statistics.json
   - By province: total_area, avg_farm_size, equipment_value, etc.
   - By crop_stage: percentage of fields in each growth stage

3. File: typhoon_vulnerability_index.json
   - By municipality: damage_multiplier, recovery_days, etc.

Expected size: ~100-200MB total (geojson can be large with full geometry)
Data freshness: Latest available (2024 preferred)
```

### Integration Points (Awaiting Data)

Once you get the farmland data, I'll help integrate it:

```typescript
// src/scripts/farmland-renderer.ts (NEW FILE - awaiting data)

class FarmlandRenderer {
  private farmlandData: GeoJSON.FeatureCollection;
  private farmlandLayer: any;
  
  loadPhilippineFarmlands(geojsonData: any) {
    this.farmlandData = geojsonData;
    
    // Color code by crop type
    this.farmlandLayer = L.geoJSON(geojsonData, {
      style: (feature) => {
        const cropType = feature.properties.crop_type;
        const color = this.getCropColor(cropType);
        return {
          color: color,
          weight: 1,
          opacity: 0.6,
          fillOpacity: 0.4
        };
      },
      onEachFeature: (feature, layer) => {
        const props = feature.properties;
        const popup = `
          <b>${props.municipality}, ${props.province}</b><br>
          Crop: ${props.crop_type} (${props.crop_stage})<br>
          Area: ${props.area_hectares} ha<br>
          Asset Value: ₱${props.asset_value_php.toLocaleString()}
        `;
        layer.bindPopup(popup);
      }
    });
    
    this.farmlandLayer.addTo(map);
  }
  
  calculateDamageToFarmlands(typhoonPath: any[]): FarmlandDamageReport {
    const damageReport = {
      totalFarmsAffected: 0,
      totalAreaDamaged: 0,
      estimatedLoss: 0,
      byProvince: {},
      byStage: {}
    };
    
    // Calculate which farms are in damage path
    // ... implementation ...
    
    return damageReport;
  }
  
  private getCropColor(cropType: string): string {
    const colors: Record<string, string> = {
      'rice': '#4ade80',
      'corn': '#fbbf24',
      'coconut': '#a16207',
      'sugarcane': '#7c3aed',
      'vegetables': '#06b6d4'
    };
    return colors[cropType] || '#999999';
  }
}
```

---

## 💰 PHASE 4: ENHANCED DAMAGE CALCULATION (2-4 hours)

### Current State
```typescript
// Simplified damage formula
function calculateDamagePercentage(windSpeed, cropStage, soilType) {
  if (windSpeed > 200) return 1.0;
  if (windSpeed > 150) return 0.8;
  // ... etc - too simplistic
}
```

### Issues
- Only considers wind speed
- Ignores rainfall damage
- No asset differentiation
- No soil erosion calculation
- Recovery time not estimated

### New System: Asset-Based Damage Model

```typescript
// NEW FILE: src/scripts/damage-calculator.ts

interface FarmAssets {
  crops: CropAsset;
  infrastructure: InfrastructureAsset;
  equipment: EquipmentAsset;
  livestock: LivestockAsset;
}

interface CropAsset {
  type: string;
  stage: string;
  area_hectares: number;
  value_per_hectare: number;
  soilType: string;
}

interface DamageAssessment {
  windDamage: number;
  floodDamage: number;
  erosionDamage: number;
  totalLoss: number;
  damageByAsset: Record<string, number>;
  recoveryDays: number;
}

class DamageCalculator {
  /**
   * Calculate total damage to all assets
   */
  calculateTotalDamage(
    assets: FarmAssets,
    typhoonData: {
      windSpeed: number;
      windDirection: number;
      rainfall: number;
      rainfallIntensity: number;
      elevation: number;
    }
  ): DamageAssessment {
    const windDamage = this.calculateWindDamage(assets.crops, typhoonData);
    const floodDamage = this.calculateFloodDamage(assets, typhoonData);
    const erosionDamage = this.calculateSoilErosion(assets.crops, typhoonData);
    const infrastructureLoss = this.assessInfrastructure(assets.infrastructure, typhoonData);
    const equipmentLoss = this.assessEquipment(assets.equipment, typhoonData);
    
    const totalLoss = windDamage + floodDamage + erosionDamage + infrastructureLoss + equipmentLoss;
    
    return {
      windDamage,
      floodDamage,
      erosionDamage,
      totalLoss,
      damageByAsset: {
        crops: windDamage + floodDamage + erosionDamage,
        infrastructure: infrastructureLoss,
        equipment: equipmentLoss
      },
      recoveryDays: this.estimateRecoveryTime(windDamage, floodDamage, assets.crops.soilType)
    };
  }
  
  /**
   * Wind damage depends on:
   * - Wind speed (exponential)
   * - Crop growth stage (vulnerability varies)
   * - Soil type (anchoring strength)
   * - Duration of strong winds
   */
  private calculateWindDamage(crop: CropAsset, typhoonData: any): number {
    const baseValue = crop.area_hectares * crop.value_per_hectare;
    
    // Stage vulnerability (0-1)
    const stageVulnerability = this.getCropStageVulnerability(crop.stage);
    
    // Soil anchoring strength (0-1, higher = more resistant)
    const soilStrength = this.getSoilAnchoringStrength(crop.soilType);
    
    // Wind damage formula (exponential)
    // At 150 km/h: moderate damage
    // At 200 km/h: severe damage
    // At 250+ km/h: near-total loss
    const damageMultiplier = Math.min(1, (typhoonData.windSpeed / 100) ** 2 / 4);
    
    // Apply vulnerabilities
    const finalDamagePercent = damageMultiplier * stageVulnerability / (soilStrength + 0.5);
    
    return baseValue * Math.min(1, finalDamagePercent);
  }
  
  /**
   * Flood damage depends on:
   * - Rainfall amount and intensity
   * - Soil saturation level
   * - Elevation and drainage
   * - Crop stage (early stages drown easier)
   */
  private calculateFloodDamage(assets: FarmAssets, typhoonData: any): number {
    const baseValue = assets.crops.area_hectares * assets.crops.value_per_hectare;
    
    // Rainfall damage (mm per hour)
    const rainfallIntensity = typhoonData.rainfallIntensity || (typhoonData.rainfall / 12); // Assume 12 hours
    
    // Standing water depth estimation (mm)
    const drainageCapacity = this.getDrainageCapacity(assets.crops.soilType);
    const standingWater = Math.max(0, rainfallIntensity * 24 - drainageCapacity * 24);
    
    // Flooding threshold (rice tolerates up to ~30cm for short periods)
    const floodDamagePercent = Math.min(1, Math.max(0, (standingWater - 300) / 500));
    
    // Crop stage matters (seedlings: high risk, flowering: medium risk, mature: low risk)
    const stageFactor = this.getFloodStageFactor(assets.crops.stage);
    
    return baseValue * floodDamagePercent * stageFactor;
  }
  
  /**
   * Soil erosion damage:
   * - Wind erosion from strong winds
   * - Water erosion from heavy rain
   * - Loss of topsoil nutrients
   * - Recovery time: 3-5 years
   */
  private calculateSoilErosion(crop: CropAsset, typhoonData: any): number {
    const baseValue = crop.area_hectares * crop.value_per_hectare;
    
    // Erosion index (wind + rainfall)
    const windErosion = (typhoonData.windSpeed / 100) * 0.3; // 0-0.3
    const rainfallErosion = Math.min(0.5, typhoonData.rainfall / 500); // 0-0.5
    const totalErosion = windErosion + rainfallErosion;
    
    // Soil type resistance
    const erodibility = this.getSoilErodibility(crop.soilType);
    
    // Long-term damage (only ~5% of erosion loss counted as immediate)
    const immediateLoss = baseValue * totalErosion * erodibility * 0.05;
    
    return immediateLoss;
  }
  
  /**
   * Infrastructure damage:
   * - Irrigation canals/systems
   * - Access roads
   * - Electrical lines
   * - Storage facilities
   */
  private assessInfrastructure(infrastructure: InfrastructureAsset, typhoonData: any): number {
    const damageMultiplier = Math.min(1, (typhoonData.windSpeed / 150) ** 1.5);
    return (infrastructure.value || 0) * damageMultiplier;
  }
  
  /**
   * Equipment damage (tractors, harvesters, pumps, etc.)
   */
  private assessEquipment(equipment: EquipmentAsset, typhoonData: any): number {
    // Equipment more vulnerable than crops
    const damageMultiplier = Math.min(1, (typhoonData.windSpeed / 100) ** 2 / 3);
    return (equipment.value || 0) * damageMultiplier;
  }
  
  /**
   * Estimate recovery time in days
   */
  private estimateRecoveryTime(windDamage: number, floodDamage: number, soilType: string): number {
    let recoveryDays = 0;
    
    if (windDamage > 0) {
      // Crop recovery: 60-120 days for new planting
      recoveryDays = Math.max(60, 120 * (windDamage / 100000));
    }
    
    if (floodDamage > 0) {
      // Flood recovery: 40-90 days (soil needs drying)
      recoveryDays = Math.max(recoveryDays, 50 * (floodDamage / 100000));
    }
    
    // Soil erosion recovery: much longer (1-3 years = 365-1095 days)
    // But only count if significant
    if (soilType === 'sandy') {
      recoveryDays += 180; // Sandy soils recover slower
    }
    
    return recoveryDays;
  }
  
  // Helper functions for vulnerability/resistance factors
  private getCropStageVulnerability(stage: string): number {
    const vulnerabilities: Record<string, number> = {
      'seedling': 0.9,        // Very vulnerable
      'tillering': 0.7,       // Moderately vulnerable
      'boot': 0.8,            // Vulnerable (critical stage)
      'flowering': 0.6,       // Less vulnerable but critical for yield
      'grain_filling': 0.5,   // Fairly resistant
      'maturity': 0.3         // Most resistant
    };
    return vulnerabilities[stage] || 0.5;
  }
  
  private getFloodStageFactor(stage: string): number {
    const factors: Record<string, number> = {
      'seedling': 1.5,        // Die easily in water
      'tillering': 1.2,
      'boot': 1.0,
      'flowering': 0.8,
      'grain_filling': 0.6,
      'maturity': 0.4
    };
    return factors[stage] || 1.0;
  }
  
  private getSoilAnchoringStrength(soilType: string): number {
    // How well soil holds crops (clay > loam > sandy)
    const strengths: Record<string, number> = {
      'clay': 0.9,
      'loam': 0.7,
      'sandy': 0.4,
      'silty': 0.6
    };
    return strengths[soilType] || 0.5;
  }
  
  private getDrainageCapacity(soilType: string): number {
    // mm/day drainage capability
    const drainage: Record<string, number> = {
      'clay': 5,      // Poor drainage
      'loam': 15,     // Moderate
      'sandy': 40,    // Good drainage
      'silty': 10
    };
    return drainage[soilType] || 15;
  }
  
  private getSoilErodibility(soilType: string): number {
    // Higher = more erodible
    const erodibility: Record<string, number> = {
      'clay': 0.3,
      'loam': 0.5,
      'sandy': 0.9,   // Very erodible
      'silty': 0.7
    };
    return erodibility[soilType] || 0.5;
  }
}

export const damageCalculator = new DamageCalculator();
```

---

## 📊 PHASE 5: UI IMPROVEMENTS

### Add Damage Report Panel

```typescript
// Update src/scripts/typhoon-simulator.ts

function displayDamageReport(typhoonData: any) {
  const reportPanel = document.getElementById('damage-report-panel');
  if (!reportPanel) return;
  
  let totalDamage = 0;
  let totalAreaAffected = 0;
  let highestRiskFarm = null;
  let highestRisk = 0;
  
  // Calculate damages across all farms
  riceFarms.forEach(farm => {
    const distance = calculateDistance([farm.lat, farm.lng], [typhoonData.lat, typhoonData.lng]);
    const wind = windEngine.calculateWindSpeed(
      farm.lat, farm.lng,
      { lat: typhoonData.lat, lng: typhoonData.lng },
      typhoonData.heading,
      typhoonData.forwardSpeed,
      typhoonData.windSpeed
    );
    
    const damage = damageCalculator.calculateTotalDamage(
      {
        crops: { type: 'rice', stage: farm.cropStage, area_hectares: farm.area, value_per_hectare: 300000, soilType: farm.soilType },
        infrastructure: { value: 500000 },
        equipment: { value: 200000 },
        livestock: { value: 100000 }
      },
      {
        windSpeed: wind.speed,
        windDirection: wind.direction,
        rainfall: typhoonData.rainfall || 200,
        rainfallIntensity: (typhoonData.rainfall || 200) / 12,
        elevation: 0
      }
    );
    
    totalDamage += damage.totalLoss;
    if (distance < 100) totalAreaAffected += farm.area;
    
    if (damage.totalLoss > highestRisk) {
      highestRisk = damage.totalLoss;
      highestRiskFarm = farm;
    }
  });
  
  // Render report
  reportPanel.innerHTML = `
    <div class="damage-summary">
      <h5><i class="fas fa-exclamation-triangle text-danger me-2"></i>Damage Assessment</h5>
      <div class="metric-row">
        <span>Total Est. Loss:</span>
        <strong>₱${(totalDamage / 1000000).toFixed(1)}M</strong>
      </div>
      <div class="metric-row">
        <span>Area Affected:</span>
        <strong>${totalAreaAffected.toFixed(1)} ha</strong>
      </div>
      <div class="metric-row">
        <span>Most At-Risk Farm:</span>
        <strong>${highestRiskFarm?.id || 'N/A'}</strong>
      </div>
      <div class="metric-row">
        <span>Potential Loss:</span>
        <strong>₱${(highestRisk / 1000000).toFixed(2)}M</strong>
      </div>
    </div>
  `;
}
```

---

## 🗺️ LAYER SWITCHER UPDATE

Update typhoon-animation.css for better satellite support:

```css
/* Satellite mode styles */
.leaflet-control-layers {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
}

.dark-theme .leaflet-control-layers {
  background: rgba(30, 41, 59, 0.95);
  color: #e2e8f0;
}

/* Wind vector visibility */
.wind-barb {
  filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.3));
}

.satellite-mode .wind-barb {
  filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.5));
}
```

---

## 📋 INTEGRATION CHECKLIST

### ✅ Quick Wins (No External Data)
- [ ] Add satellite map layer switcher (1 hour)
- [ ] Implement wind physics engine (2 hours)
- [ ] Add wind vector visualization (1 hour)
- [ ] Enhance damage calculation (2 hours)
- [ ] Add damage report panel (1 hour)

### ⏳ Awaiting External Data
- [ ] Gather PH farmland GeoJSON data
- [ ] Gather agricultural statistics
- [ ] Gather typhoon vulnerability data
- [ ] Integrate farmland layer renderer

### 📊 Testing
- [ ] Test satellite map on various zoom levels
- [ ] Verify wind physics with real typhoon data
- [ ] Compare damage calculations with historical data
- [ ] Performance test with full PH farmland dataset

---

## 🚀 DEPLOYMENT ORDER

1. **Week 1:** Satellite map + wind physics (Phase 1-2)
2. **Week 2:** Data gathering for farmlands (Parallel with Week 1)
3. **Week 3:** Farmland integration (Phase 3)
4. **Week 4:** Damage calculation enhancements (Phase 4)
5. **Week 5:** UI polish and testing

---

## 📞 NEXT STEPS

1. **Confirm satellite provider** from index.astro
2. **Get approval** for wind physics changes
3. **Send data request** to your other AI
4. **Review estimated costs** (mostly dev time, data is free)
5. **Start with Phase 1** (satellite map - easiest quick win)

---

## 💡 Notes

- All code examples are TypeScript/modern JavaScript
- CSS follows existing dark-mode patterns
- No breaking changes to current functionality
- Performance optimized for real-time animation
- Data structures support future ML integration

**Questions? Need code walkthrough for any phase?** 🚀
