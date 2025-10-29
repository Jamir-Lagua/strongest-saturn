# TYPHOON SIMULATOR - QUICK ACTION GUIDE

## 🎯 What You Asked For (DECODED)

Your request in plain English:
> "Make the typhoon simulator better - use satellite maps like index.astro, add realistic wind animations with wind paths, improve damage calculations, and add farmland data across PH"

---

## 📋 WHAT TO DO RIGHT NOW

### Option A: Tell Your Other AI (For Farmland Data)

**Copy and paste this exactly:**

```
I need Philippine farmland/agricultural data for a typhoon simulation system.

REQUIRED DATA:
1. Rice field locations and boundaries (GeoJSON) - all provinces
   - Mark as: irrigated vs rainfed
   - Include crop stages (seedling, flowering, mature, etc.)

2. Agricultural statistics by province:
   - Farm sizes (hectares)
   - Equipment values (tractors, harvesters)
   - Irrigation infrastructure costs
   - Storage facilities

3. Vulnerability/Risk data:
   - Historical typhoon damage by province
   - Recovery times
   - Soil types and erosion risk

SOURCES TO SEARCH:
- OpenStreetMap (landuse=farmland tags)
- Sentinel-2 satellite imagery
- Philippine Statistics Authority (PSA)
- Regional Bureau of Agricultural Research (BARs)
- CGIAR climate databases

RETURN FORMAT: 3 files
- ph_farmlands.geojson (multipolygon features with properties)
- ph_farm_statistics.json (stats by province)
- typhoon_risk_index.json (damage multipliers by location)
```

### Option B: Implement Improvements Yourself (1-3 hours)

**Phase 1 - Satellite Map (Easiest, 1 hour):**
1. Read: `docs/TYPHOON_SIMULATOR_IMPROVEMENTS.md` (Phase 1 section)
2. Find where maps are set up in `src/scripts/typhoon-simulator.ts`
3. Copy the satellite layer code from Phase 1
4. Add layer switcher for "Satellite" vs "Street Map"

**Phase 2 - Wind Physics (Better simulation, 2 hours):**
1. Create new file: `src/scripts/wind-physics.ts`
2. Copy WindPhysicsEngine class from Phase 2A
3. Update `updateWindSpeedZones()` function with new code
4. Add `createWindBarb()` and `getWindColor()` functions
5. Test with typhoon animation

**Phase 3 - Better Damage Calculation (2 hours):**
1. Create new file: `src/scripts/damage-calculator.ts`
2. Copy DamageCalculator class from Phase 4
3. Replace old simple calculation with new system
4. Add damage report panel display
5. Test with different farm types

---

## 🎬 IMPLEMENTATION PRIORITY

### THIS WEEK (Quick Wins)
✅ Add satellite map layer switcher
✅ Add wind vector visualization
✅ Improve damage calculations

### NEXT WEEK (Requires Data)
⏳ Integrate PH farmland distribution
⏳ Add regional vulnerability data

---

## 📁 KEY FILES TO MODIFY

```
src/
├── scripts/
│   ├── typhoon-simulator.ts (Main - modify here)
│   ├── wind-physics.ts (CREATE NEW)
│   ├── damage-calculator.ts (CREATE NEW)
│   └── farmland-renderer.ts (CREATE later)
├── styles/
│   ├── typhoon-simulator.css (Update for satellite)
│   └── typhoon-animation.css (Add wind styles)
└── pages/
    └── typhoon-simulator.astro (Check map setup)

docs/
└── TYPHOON_SIMULATOR_IMPROVEMENTS.md ← YOU ARE HERE
```

---

## 💬 EXACTLY WHAT TO SAY TO YOUR OTHER AI

### For Data Gathering:

**Full Prompt (Copy-Paste Ready):**

```
I need complete Philippine farmland and agricultural vulnerability data 
for a typhoon impact simulation system. Please compile and return as:

1. ph_farmlands_complete.geojson
   Features: Polygons for each farm/field
   Properties needed:
   - province (string)
   - municipality (string)
   - area_hectares (number)
   - crop_type (rice/corn/coconut/etc)
   - crop_stage (seedling/tillering/flowering/maturity)
   - irrigation_type (irrigated/rainfed)
   - soil_type (clay/loam/sandy)
   - asset_value_php (₱ equipment + infrastructure)
   - vulnerability_score (0-1, historical typhoon data)
   - data_source (where this came from)
   - date_collected (YYYY-MM-DD)

2. ph_farm_statistics.json
   Grouped by province, containing:
   - total_area_hectares
   - avg_farm_size
   - total_equipment_value
   - total_irrigation_investment
   - avg_recovery_days_from_typhoon
   - crops_produced: { crop_type: percentage }

3. ph_typhoon_vulnerability_matrix.json
   By municipality, containing:
   - municipality_name
   - province
   - avg_wind_damage_percent
   - avg_flood_damage_percent
   - avg_recovery_days
   - equipment_vulnerability (0-1)
   - soil_erosion_risk (0-1)

DATA SOURCES TO CHECK:
- OpenStreetMap (best for mapping farmland)
- Copernicus/Sentinel-2 satellite (current crop distribution)
- Philippine Statistics Authority (PSA) - official farm data
- Bureau of Agricultural Research (BAR) - regional reports
- Historical typhoon records (damage assessments)
- Local municipal agricultural offices

PRIORITY: Rice fields first (highest value), then other crops
COVERAGE: All 17 regions, all provinces of Philippines
FORMAT: GeoJSON for geographic features, JSON for statistics
DEADLINE: Best effort - data freshness from 2024 preferred
```

---

## 🛠️ CODE IMPLEMENTATION WALKTHROUGH

### Step 1: Add Satellite Map (10 minutes)

In `src/scripts/typhoon-simulator.ts`, find the `initializeMap()` function and add:

```typescript
// AFTER the existing map initialization

const satelliteLayer = L.tileLayer(
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  { attribution: '© Esri', maxZoom: 19 }
);

const osmLayer = L.tileLayer(
  'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  { attribution: '© OpenStreetMap', maxZoom: 19 }
);

satelliteLayer.addTo(map);

L.control.layers(
  { 'Satellite': satelliteLayer, 'Street Map': osmLayer },
  {},
  { position: 'topright' }
).addTo(map);
```

### Step 2: Test It

```bash
npm run dev
# Visit http://localhost:4321/typhoon-simulator
# Look for layer switcher in top-right corner
```

---

## ❓ WHAT'S HAPPENING BEHIND THE SCENES

### Current System (Simple)
```
Wind Speed → Damage %
(Linear, too simplistic)
```

### New System (Better)
```
Wind Speed ↓          ← Physical wind model
Rainfall ↓            ← Water damage calculation
Soil Type ↓      →    ← Asset-based calculation
Crop Stage ↓          ← Vulnerability matrix
Elevation ↓           
Infrastructure ↓      → Total Loss Estimate
Equipment ↓           ← By farm, by asset type
Livestock ↓           ← Recovery time estimate
```

### Why It's Better
✅ Physically accurate (Rankine vortex model)
✅ Considers all damage types (wind, water, erosion)
✅ Different farms get different damage (not one-size-fits-all)
✅ Infrastructure costs calculated separately
✅ Recovery time more realistic
✅ Ready for real historical validation

---

## 🎓 UNDERSTANDING THE IMPROVEMENTS

### Wind Physics (Phase 2)
Current: Typhoon center = max wind, decreases uniformly in all directions
Better: 
- Right side of typhoon path has stronger winds (forward asymmetry)
- Inside core (eye wall): wind increases rapidly toward center
- Outside core: exponential decay
- Wind direction changes relative to observer
- Coriolis-like effects included

Result: More realistic damage patterns on satellite maps

### Damage Calculation (Phase 4)
Current: `damage = windSpeed²` (same for all farms)
Better:
- Different crop stages have different vulnerabilities
- Soil types matter (clay vs sandy)
- Rainfall causes water damage
- Soil erosion causes long-term impact
- Equipment and infrastructure calculated separately
- Recovery time estimated based on damage type

Result: Can predict which farms need help first, realistic damage reports

### Farmland Integration (Phase 3)
Current: 8 sample farms hardcoded
Better:
- Load all real farms from Philippines
- Color-coded by crop type
- Asset values from real data
- Historical vulnerability included
- Accurate province/municipality tracking

Result: Real typhoon impact assessment across entire PH

---

## 📊 EXPECTED OUTCOMES

### After Phase 1 (Satellite Map)
- Maps show actual terrain/buildings
- Better visual context for typhoon tracking
- Professional appearance

### After Phase 2 (Wind Physics)
- Wind zones look more realistic
- Asymmetric damage patterns visible
- Can see spiral wind structure

### After Phase 3 (PH Farmlands)
- All rice fields from PH appear on map
- Color-coded by crop type
- Can select and see asset values
- Damage reports show real farm info

### After Phase 4 (Better Calculations)
- Damage reports show breakdown by asset type
- Recovery time estimates more realistic
- Can identify high-risk regions
- Compare different typhoon scenarios

---

## 🚀 READY TO START?

### Option 1: I Code It (Recommended)
→ Give me approval and I'll implement all 4 phases

### Option 2: You Send Data First
→ Data collection takes 1-3 days
→ Then I implement phases 1-4

### Option 3: You Try Phase 1
→ Read Phase 1 in TYPHOON_SIMULATOR_IMPROVEMENTS.md
→ I'll help debug if something breaks

**Which would you prefer? 🎯**
