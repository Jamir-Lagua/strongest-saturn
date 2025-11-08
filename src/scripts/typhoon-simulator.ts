// Typhoon Simulator - Zoom Earth Style Implementation
// Enhanced animation and damage calculation system

// Import physics engines
import { windEngine, type TyphoonPosition, type WindData } from './wind-physics';
import { damageCalculator, type DamageAssessment, type FarmAssets, type TyphoonData as DamTyphoonData } from './damage-calculator';
import { farmlandRenderer } from './farmland-renderer';

// Import farmland integration
import { 
  initializeFarmlandIntegration, 
  calculateTyphoonDamageToFarms,
  updateFarmlandDashboard,
  hideFarmlandDashboard,
  laguna_farmland_data 
} from './farmland-simulator';

// Leaflet type declarations
declare const L: any;

// Extend Window interface for additional properties
interface Window {
  L: any;
  typhoonPresets: any;
}

// Type definitions
interface TyphoonData {
  id: string;
  name: string;
  category: number;
  coordinates: number[][];
  windSpeeds: number[];
  timestamps: string[];
  pressure: number[];
  radius: number[];
  isCustom?: boolean;
}

interface RiceFarm {
  id: string;
  lat: number;
  lng: number;
  area: number;
  cropStage: string;
  soilType: string;
  currentDamage?: number;
  economicLoss?: number;
  lastImpactTime?: string;
  damageHistory?: DamageEvent[];
}

interface DamageEvent {
  timestamp: string;
  windSpeed: number;
  damagePercent: number;
  economicLoss: number;
}

interface AnimationState {
  isPlaying: boolean;
  currentFrame: number;
  totalFrames: number;
  frameRate: number;
  animationTimer: number | null;
  typhoonMarker: any;
  windZones: any[];
  damageHeatmap: any;
  typhoonPath: any;
  isRealTimeMode: boolean;
  realTimeInterval: number | null;
}

interface CustomPathData {
  isCreating: boolean;
  points: number[][];
  tempMarkers: any[];
  windSpeeds: number[];
  currentWindSpeed: number;
}

// Global variables
let map: any;
let currentTyphoonData: TyphoonData | null = null;
let customPathData: CustomPathData = {
  isCreating: false,
  points: [],
  tempMarkers: [],
  windSpeeds: [],
  currentWindSpeed: 150
};
let animationState: AnimationState = {
  isPlaying: false,
  currentFrame: 0,
  totalFrames: 0,
  frameRate: 1,
  animationTimer: null,
  typhoonMarker: null,
  windZones: [],
  damageHeatmap: null,
  typhoonPath: null,
  isRealTimeMode: false,
  realTimeInterval: null
};

// Create a compatibility layer for riceFarms to work with farmland data
// This allows existing damage calculation code to work seamlessly
const riceFarms: any[] = [];

// Initialize the map and all components
function initializeMap() {
  // Initialize Leaflet map
  // Initialize Leaflet map centered on Philippines
  map = L.map('typhoon-map').setView([12.5, 122.0], 5);

  // Create base layers
  // Satellite layer (Esri Imagery)
  const satelliteLayer = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    {
      attribution: '© Esri, DigitalGlobe, GeoEye, Earthstar Geographics',
      maxZoom: 19,
      minZoom: 1
    }
  );

  // Street map layer (OpenStreetMap)
  const streetLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  });

  // Add satellite imagery as default
  satelliteLayer.addTo(map);

  // Layer control for base maps
  const baseMaps = {
    "Satellite": satelliteLayer,
    "Street Map": streetLayer
  };

  L.control.layers(baseMaps).addTo(map);

  // ===== FARMLAND INTEGRATION INITIALIZATION =====
  console.log('🌾 Initializing Philippine Farmland Integration...');
  
  // Initialize farmland integration with map and damage calculator
  const farmlandRendererInstance = initializeFarmlandIntegration(map, damageCalculator);
  
  // Store for global access during animation
  (window as any).farmlandRenderer = farmlandRendererInstance;
  
  console.log('✅ Farmland integration ready with', laguna_farmland_data.farms.length, 'farms');
  
  // Populate riceFarms array from laguna farmland data for damage calculations
  laguna_farmland_data.farms.forEach(farm => {
    riceFarms.push({
      id: farm.farm_id,
      lat: farm.coordinates[0],
      lng: farm.coordinates[1],
      area: farm.area_hectares,
      cropStage: farm.primary_crop === 'rice' ? 'Vegetative' : 'Mature',
      soilType: farm.soil_type,
      currentDamage: 0,
      economicLoss: 0,
      damageHistory: []
    });
  });
  
  console.log(`✅ Initialized ${riceFarms.length} rice farms for damage tracking`);
  // ===== END FARMLAND INITIALIZATION =====

  // Add map click listener for custom path creation
  map.on('click', onMapClick);

  // Add legend
  addMapLegend();
}

function addMapLegend() {
  const legend = L.control({ position: 'bottomright' });
  
  legend.onAdd = function() {
    const div = L.DomUtil.create('div', 'typhoon-legend');
    div.innerHTML = `
      <div class="legend-title">Legend</div>
      <div class="legend-item">
        <div class="legend-color" style="background: #228B22;"></div>
        <span class="legend-text">Rice Farms</span>
      </div>
      <div class="legend-item">
        <div class="legend-color" style="background: #FF1493;"></div>
        <span class="legend-text">Typhoon Path</span>
      </div>
      <div class="legend-item">
        <div class="legend-color" style="background: #0066FF;"></div>
        <span class="legend-text">Custom Path Points</span>
      </div>
      <div class="legend-item">
        <div class="legend-color" style="background: linear-gradient(90deg, #00FF00, #FFFF00, #FFA500, #FF0000, #8B0000);"></div>
        <span class="legend-text">Wind/Damage Intensity</span>
      </div>
      <div class="legend-info">
        <small>Click map to create custom typhoon path</small>
      </div>
    `;
    return div;
  };
  
  legend.addTo(map);
}

// Initialize controls and event listeners
function initializeControls() {
  // Typhoon selector
  const selector = document.getElementById('typhoon-selector') as HTMLSelectElement;
  if (selector) {
    selector.addEventListener('change', (e) => {
      const target = e.target as HTMLSelectElement;
      loadTyphoonData(target.value);
    });
  }

  // Animation controls
  const playBtn = document.getElementById('play-btn');
  const pauseBtn = document.getElementById('pause-btn');
  const resetBtn = document.getElementById('reset-btn');

  if (playBtn) playBtn.addEventListener('click', startAnimation);
  if (pauseBtn) pauseBtn.addEventListener('click', pauseAnimation);
  if (resetBtn) resetBtn.addEventListener('click', resetAnimation);

  // Real-time simulation controls
  const realTimeBtn = document.getElementById('realtime-btn');
  const stopRealTimeBtn = document.getElementById('stop-realtime-btn');
  if (realTimeBtn) realTimeBtn.addEventListener('click', startRealTimeSimulation);
  if (stopRealTimeBtn) stopRealTimeBtn.addEventListener('click', stopRealTimeSimulation);

  // Custom path controls
  const createPathBtn = document.getElementById('create-path-btn');
  const finishPathBtn = document.getElementById('finish-path-btn');
  const clearPathBtn = document.getElementById('clear-path-btn');
  
  if (createPathBtn) createPathBtn.addEventListener('click', startCustomPath);
  if (finishPathBtn) finishPathBtn.addEventListener('click', finishCustomPath);
  if (clearPathBtn) clearPathBtn.addEventListener('click', clearCustomPath);

  // Wind speed control for custom path
  const windSpeedSlider = document.getElementById('custom-wind-speed') as HTMLInputElement;
  const windSpeedDisplay = document.getElementById('wind-speed-display');
  if (windSpeedSlider && windSpeedDisplay) {
    windSpeedSlider.addEventListener('input', (e) => {
      const target = e.target as HTMLInputElement;
      const windSpeed = parseInt(target.value);
      customPathData.currentWindSpeed = windSpeed;
      windSpeedDisplay.textContent = `${windSpeed} km/h`;
    });
  }

  // Speed control
  const speedSlider = document.getElementById('speed-slider') as HTMLInputElement;
  const speedDisplay = document.getElementById('speed-display');
  if (speedSlider && speedDisplay) {
    speedSlider.addEventListener('input', (e) => {
      const target = e.target as HTMLInputElement;
      const speed = parseFloat(target.value);
      animationState.frameRate = speed;
      speedDisplay.textContent = `${speed}x speed`;
    });
  }

  // Layer toggles
  const windZonesToggle = document.getElementById('show-wind-zones') as HTMLInputElement;
  const heatmapToggle = document.getElementById('show-damage-heatmap') as HTMLInputElement;

  if (windZonesToggle) windZonesToggle.addEventListener('change', toggleWindZones);
  if (heatmapToggle) heatmapToggle.addEventListener('change', toggleDamageHeatmap);

  // Clear buttons
  const clearTyphoonBtn = document.getElementById('clear-typhoon');
  const saveSimulationBtn = document.getElementById('save-simulation');
  
  if (clearTyphoonBtn) clearTyphoonBtn.addEventListener('click', clearAllSimulation);
  if (saveSimulationBtn) saveSimulationBtn.addEventListener('click', saveCurrentSimulation);
}

// Load preset typhoon data
function loadPresetTyphoonData() {
  const typhoonPresets: { [key: string]: TyphoonData } = {
    'yolanda': {
      id: 'yolanda_2013',
      name: 'Typhoon Yolanda (Haiyan)',
      category: 5,
      coordinates: [
        [11.0, 125.0], [11.2, 124.5], [11.5, 124.0], [11.8, 123.5], 
        [12.1, 123.0], [12.4, 122.5], [12.7, 122.0], [13.0, 121.5],
        [13.3, 121.0], [13.6, 120.5], [13.9, 120.0], [14.2, 119.5]
      ],
      windSpeeds: [195, 200, 205, 210, 215, 220, 215, 210, 200, 190, 180, 170],
      timestamps: [
        '2013-11-08T00:00:00Z', '2013-11-08T03:00:00Z', '2013-11-08T06:00:00Z',
        '2013-11-08T09:00:00Z', '2013-11-08T12:00:00Z', '2013-11-08T15:00:00Z',
        '2013-11-08T18:00:00Z', '2013-11-08T21:00:00Z', '2013-11-09T00:00:00Z',
        '2013-11-09T03:00:00Z', '2013-11-09T06:00:00Z', '2013-11-09T09:00:00Z'
      ],
      pressure: [895, 890, 885, 880, 875, 870, 875, 880, 890, 900, 910, 920],
      radius: [120, 125, 130, 135, 140, 145, 140, 135, 130, 125, 120, 115]
    },
    'odette': {
      id: 'odette_2021',
      name: 'Typhoon Odette (Rai)',
      category: 5,
      coordinates: [
        [6.5, 126.5], [7.0, 125.8], [7.5, 125.1], [8.0, 124.4],
        [8.5, 123.7], [9.0, 123.0], [9.5, 122.3], [10.0, 121.6],
        [10.5, 120.9], [11.0, 120.2], [11.5, 119.5], [12.0, 118.8]
      ],
      windSpeeds: [165, 175, 185, 195, 205, 215, 210, 200, 190, 180, 170, 160],
      timestamps: [
        '2021-12-16T00:00:00Z', '2021-12-16T03:00:00Z', '2021-12-16T06:00:00Z',
        '2021-12-16T09:00:00Z', '2021-12-16T12:00:00Z', '2021-12-16T15:00:00Z',
        '2021-12-16T18:00:00Z', '2021-12-16T21:00:00Z', '2021-12-17T00:00:00Z',
        '2021-12-17T03:00:00Z', '2021-12-17T06:00:00Z', '2021-12-17T09:00:00Z'
      ],
      pressure: [915, 910, 905, 900, 895, 890, 895, 900, 910, 920, 930, 940],
      radius: [100, 105, 110, 115, 120, 125, 120, 115, 110, 105, 100, 95]
    },
    'rolly': {
      id: 'rolly_2020',
      name: 'Typhoon Rolly (Goni)',
      category: 5,
      coordinates: [
        [12.5, 124.0], [12.8, 123.5], [13.1, 123.0], [13.4, 122.5],
        [13.7, 122.0], [14.0, 121.5], [14.3, 121.0], [14.6, 120.5],
        [14.9, 120.0], [15.2, 119.5], [15.5, 119.0], [15.8, 118.5]
      ],
      windSpeeds: [180, 190, 200, 210, 220, 225, 220, 210, 200, 190, 180, 170],
      timestamps: [
        '2020-11-01T00:00:00Z', '2020-11-01T03:00:00Z', '2020-11-01T06:00:00Z',
        '2020-11-01T09:00:00Z', '2020-11-01T12:00:00Z', '2020-11-01T15:00:00Z',
        '2020-11-01T18:00:00Z', '2020-11-01T21:00:00Z', '2020-11-02T00:00:00Z',
        '2020-11-02T03:00:00Z', '2020-11-02T06:00:00Z', '2020-11-02T09:00:00Z'
      ],
      pressure: [905, 900, 895, 890, 885, 880, 885, 890, 900, 910, 920, 930],
      radius: [110, 115, 120, 125, 130, 135, 130, 125, 120, 115, 110, 105]
    }
  };

  (window as any).typhoonPresets = typhoonPresets;
}

// Load specific typhoon data
function loadTyphoonData(typhoonId: string) {
  if (!typhoonId) {
    clearAnimation();
    return;
  }

  const presets = (window as any).typhoonPresets;
  if (presets && presets[typhoonId]) {
    currentTyphoonData = presets[typhoonId];
    animationState.totalFrames = currentTyphoonData!.coordinates.length;
    animationState.currentFrame = 0;
    
    updateTimeDisplay();
    enableAnimationControls(true);
    showTyphoonPath();
    
    // Increment active simulation counter
    activeSimulations++;
    updateActiveSimulationCounter();
    
    showNotification(`Typhoon ${currentTyphoonData!.name} loaded successfully.`, 'success');
  }
}

// Animation functions
function startAnimation() {
  if (!currentTyphoonData || animationState.isPlaying) return;

  animationState.isPlaying = true;
  updateAnimationControls();
  animateFrame();
}

function animateFrame() {
  if (!animationState.isPlaying || !currentTyphoonData) return;

  const frameData = getCurrentFrameData();
  if (!frameData) {
    pauseAnimation();
    return;
  }

  updateTyphoonMarker(frameData);
  updateWindSpeedZones(frameData);
  calculateCropDamage(frameData);  // Re-enabled for damage assessment
  updateDamageHeatmap();  // Re-enabled for visual feedback
  updateDamageStatistics();  // Update damage statistics in real-time
  updateAnimationProgress();
  updateTimeDisplay();

  animationState.currentFrame++;
  
  const frameDelay = 1000 / animationState.frameRate;
  animationState.animationTimer = setTimeout(animateFrame, frameDelay);
}

function getCurrentFrameData() {
  if (!currentTyphoonData || animationState.currentFrame >= currentTyphoonData.coordinates.length) {
    return null;
  }

  const index = animationState.currentFrame;
  return {
    coordinate: currentTyphoonData.coordinates[index],
    windSpeed: currentTyphoonData.windSpeeds[index],
    pressure: currentTyphoonData.pressure[index],
    radius: currentTyphoonData.radius[index],
    timestamp: currentTyphoonData.timestamps[index]
  };
}

function updateTyphoonMarker(frameData: any) {
  if (animationState.typhoonMarker) {
    map.removeLayer(animationState.typhoonMarker);
  }

  const windSpeed = frameData.windSpeed;
  const category = getTyphoonCategory(windSpeed);
  
  animationState.typhoonMarker = L.marker(frameData.coordinate, {
    icon: L.divIcon({
      className: 'typhoon-eye-realistic',
      html: `
        <div class="typhoon-eye-container">
          <div class="typhoon-spiral" style="animation-duration: ${2 - (windSpeed/300)}s;">
            <div class="eye-wall"></div>
            <div class="spiral-bands"></div>
          </div>
          <div class="typhoon-center">
            <i class="fas fa-hurricane"></i>
          </div>
          <div class="typhoon-info-box">
            <div class="typhoon-name">${currentTyphoonData?.name}</div>
            <div class="wind-speed">${windSpeed} km/h</div>
            <div class="category">Cat ${category}</div>
            <div class="pressure">${frameData.pressure} mb</div>
          </div>
        </div>
      `,
      iconSize: [120, 120],
      iconAnchor: [60, 60]
    })
  }).addTo(map);

  // ===== FARMLAND DAMAGE CALCULATION =====
  try {
    const farmlandRendererInstance = (window as any).farmlandRenderer;
    if (farmlandRendererInstance) {
      console.log(`🌾 Typhoon at [${frameData.coordinate[0]}, ${frameData.coordinate[1]}], Wind: ${windSpeed} km/h`);
      
      const damageData = calculateTyphoonDamageToFarms(
        frameData.coordinate[0],
        frameData.coordinate[1],
        windSpeed,
        farmlandRendererInstance
      );
      
      console.log(`🌾 Affected farms: ${damageData.affected_farms}, Report:`, damageData.report);
      
      // Update dashboard with current damage
      if (damageData.report && damageData.affected_farms > 0) {
        updateFarmlandDashboard(damageData.report);
        console.log(`✅ Dashboard updated with ${damageData.affected_farms} affected farms`);
      } else if (damageData.affected_farms === 0) {
        console.log(`⚠️ No farms within impact radius at this position`);
      }
    } else {
      console.warn('❌ Farmland renderer not initialized');
    }
  } catch (error) {
    console.error('Error calculating farmland damage:', error);
  }
  // ===== END FARMLAND DAMAGE CALCULATION =====
}

function updateWindSpeedZones(frameData: any) {
  animationState.windZones.forEach(zone => {
    if (zone) map.removeLayer(zone);
  });
  animationState.windZones = [];

  const windZonesToggle = document.getElementById('show-wind-zones') as HTMLInputElement;
  if (!windZonesToggle?.checked) return;

  const center = frameData.coordinate;
  const maxWindSpeed = frameData.windSpeed;
  const baseRadius = frameData.radius;

  // Define wind zones with realistic thresholds
  const windZones = [
    { threshold: 0.9, color: '#DC143C', opacity: 0.6, className: 'zone-extreme' },
    { threshold: 0.7, color: '#FF4500', opacity: 0.6, className: 'zone-strong' },
    { threshold: 0.5, color: '#FF8C00', opacity: 0.5, className: 'zone-moderate' },
    { threshold: 0.3, color: '#FFD700', opacity: 0.4, className: 'zone-calm' },
    { threshold: 0.1, color: '#006400', opacity: 0.3, className: 'zone-calm' }
  ];

  windZones.forEach((zone, index) => {
    const zoneWindSpeed = maxWindSpeed * zone.threshold;
    const zoneRadius = baseRadius * (1 - index * 0.15);
    
    if (zoneWindSpeed > 30) {
      const circle = L.circle(center, {
        radius: zoneRadius * 1000,
        fillColor: zone.color,
        color: zone.color,
        weight: 2,
        opacity: zone.opacity,
        fillOpacity: zone.opacity * 0.3,
        className: `wind-zone-marker ${zone.className}`
      }).addTo(map);

      circle.bindPopup(`
        <div class="wind-zone-popup">
          <h6>Wind Speed Zone</h6>
          <p><strong>Wind Speed:</strong> ${Math.round(zoneWindSpeed)} km/h</p>
          <p><strong>Radius:</strong> ${Math.round(zoneRadius)} km</p>
          <p><strong>Threat Level:</strong> ${getWindThreatLevel(zoneWindSpeed)}</p>
        </div>
      `);

      animationState.windZones.push(circle);
    }
  });

  // Add wind vector visualization
  visualizeWindVectors(frameData);
}

/**
 * Visualize wind vectors across the affected area
 */
function visualizeWindVectors(frameData: any) {
  const center = frameData.coordinate;
  const maxWindSpeed = frameData.windSpeed;
  const baseRadius = frameData.radius;

  // Create typhoon position object for wind physics engine
  const typhoonPos: TyphoonPosition = {
    lat: center[0],
    lng: center[1],
    heading: frameData.heading || 0,
    forwardSpeed: frameData.forwardSpeed || 20
  };

  // Grid density for wind vectors (adjust for performance)
  const gridSpacing = baseRadius * 5; // meters between grid points
  const gridPointsPerZone = Math.max(4, Math.ceil(baseRadius / gridSpacing));

  // Create wind vectors in a grid pattern
  for (let i = -gridPointsPerZone; i <= gridPointsPerZone; i++) {
    for (let j = -gridPointsPerZone; j <= gridPointsPerZone; j++) {
      // Calculate grid point position
      const offsetKm = gridSpacing / 1000;
      const pointLat = center[0] + (i * offsetKm / 111); // 1 degree ≈ 111 km
      const pointLng = center[1] + (j * offsetKm / (111 * Math.cos(center[0] * Math.PI / 180)));

      // Calculate distance from typhoon center
      const distance = calculateDistance(center, [pointLat, pointLng]);

      // Only show wind vectors within affected radius
      if (distance <= baseRadius * 1.5) {
        // Calculate wind data using physics engine
        const windData = windEngine.calculateWindSpeed(
          pointLat,
          pointLng,
          typhoonPos,
          maxWindSpeed
        );

        // Determine wind barb size and class based on speed
        let windClass = 'speed-low';
        let windSpeedDisplay = '';

        if (windData.speed >= maxWindSpeed * 0.9) {
          windClass = 'speed-extreme';
          windSpeedDisplay = '⚡';
        } else if (windData.speed >= maxWindSpeed * 0.7) {
          windClass = 'speed-high';
          windSpeedDisplay = '→→';
        } else if (windData.speed >= maxWindSpeed * 0.5) {
          windClass = 'speed-moderate';
          windSpeedDisplay = '→';
        } else if (windData.speed >= 30) {
          windClass = 'speed-low';
          windSpeedDisplay = '•';
        } else {
          continue; // Skip if wind speed too low
        }

        // Create SVG wind barb icon
        const windBarb = createWindBarb(windData.direction, windClass);

        // Add to map as custom marker
        const marker = L.marker([pointLat, pointLng], {
          icon: L.divIcon({
            html: `<div class="wind-barb ${windClass} active" style="transform: rotate(${windData.direction}deg);" title="Wind: ${Math.round(windData.speed)} km/h">${windSpeedDisplay}</div>`,
            className: 'wind-vector-marker',
            iconSize: [20, 20],
            iconAnchor: [10, 10]
          })
        }).addTo(map);

        marker.bindPopup(`
          <div class="wind-zone-popup">
            <h6>Wind Vector</h6>
            <p><strong>Speed:</strong> ${Math.round(windData.speed)} km/h</p>
            <p><strong>Direction:</strong> ${Math.round(windData.direction)}°</p>
            <p><strong>Category:</strong> ${windEngine.getWindCategory(windData.speed)}</p>
            <p><strong>Distance from center:</strong> ${Math.round(distance)} km</p>
          </div>
        `);

        animationState.windZones.push(marker);
      }
    }
  }
}

/**
 * Create an SVG wind barb icon
 */
function createWindBarb(direction: number, speedClass: string): string {
  const colors: { [key: string]: string } = {
    'speed-low': '#4CAF50',
    'speed-moderate': '#FFC107',
    'speed-high': '#FF9800',
    'speed-extreme': '#F44336'
  };

  const color = colors[speedClass] || '#999';

  // Create a simple arrow/barb pointing in the wind direction
  const svg = `
    <svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(${direction} 10 10)">
        <!-- Wind barb shaft -->
        <line x1="10" y1="15" x2="10" y2="4" stroke="${color}" stroke-width="2" stroke-linecap="round"/>
        <!-- Arrowhead -->
        <polygon points="10,4 7,8 13,8" fill="${color}"/>
        <!-- Wind flags for speed indication -->
        ${speedClass === 'speed-extreme' ? `
          <line x1="10" y1="7" x2="14" y2="7" stroke="${color}" stroke-width="1.5"/>
          <line x1="10" y1="10" x2="14" y2="10" stroke="${color}" stroke-width="1.5"/>
          <line x1="10" y1="13" x2="14" y2="13" stroke="${color}" stroke-width="1.5"/>
        ` : speedClass === 'speed-high' ? `
          <line x1="10" y1="8" x2="14" y2="8" stroke="${color}" stroke-width="1.5"/>
          <line x1="10" y1="11" x2="14" y2="11" stroke="${color}" stroke-width="1.5"/>
        ` : speedClass === 'speed-moderate' ? `
          <line x1="10" y1="9" x2="14" y2="9" stroke="${color}" stroke-width="1.5"/>
        ` : ''}
      </g>
    </svg>
  `;

  return svg;
}

function calculateCropDamage(frameData: any) {
  const typhoonCenter = frameData.coordinate;
  const windSpeed = frameData.windSpeed;
  const radius = frameData.radius;
  const timestamp = frameData.timestamp;

  riceFarms.forEach(farm => {
    const distance = calculateDistance(typhoonCenter, [farm.lat, farm.lng]);
    
    if (distance <= radius) {
      const windAtFarm = calculateWindAtDistance(windSpeed, distance, radius);
      const damagePercent = calculateDamagePercentage(windAtFarm, farm.cropStage, farm.soilType);
      
      // Only update if new damage is higher
      const previousDamage = farm.currentDamage || 0;
      if (damagePercent > previousDamage) {
        farm.currentDamage = damagePercent;
        farm.lastImpactTime = timestamp;
        
        const areaHectares = farm.area || 1;
        const yieldPerHectare = 4.5;
        const pricePerTon = 35000;
        
        farm.economicLoss = (farm.currentDamage / 100) * areaHectares * yieldPerHectare * pricePerTon;

        // Add to damage history
        if (!farm.damageHistory) farm.damageHistory = [];
        farm.damageHistory.push({
          timestamp,
          windSpeed: windAtFarm,
          damagePercent,
          economicLoss: farm.economicLoss
        });

        // Update farm popup
        const damageElement = document.getElementById(`damage-${farm.id}`);
        const lossElement = document.getElementById(`loss-${farm.id}`);
        if (damageElement) damageElement.textContent = `${farm.currentDamage.toFixed(1)}%`;
        if (lossElement) lossElement.textContent = farm.economicLoss.toLocaleString();

        // Update farm marker color based on damage
        updateFarmMarkerColor(farm);
      }
    }
  });

  // Update total damage statistics
  updateDamageStatistics();
}

function calculateWindAtDistance(centerWindSpeed: number, distance: number, maxRadius: number): number {
  // Using improved wind physics from WindPhysicsEngine
  // This maintains backward compatibility while using new calculations
  const normalizedDistance = distance / maxRadius;
  const windDecayFactor = Math.max(0, 1 - normalizedDistance);
  return centerWindSpeed * Math.pow(windDecayFactor, 0.5);
}

function calculateDamagePercentage(windSpeed: number, cropStage: string, soilType: string): number {
  // Use the new multi-factor damage calculator
  // Create simplified asset object for calculation
  const asset: FarmAssets = {
    crops: {
      type: 'rice',
      stage: cropStage,
      area_hectares: 1,
      value_per_hectare: 300000,
      soilType: soilType
    },
    infrastructure: { value: 0 },
    equipment: { value: 0 },
    livestock: { value: 0 }
  };

  const typhoon: DamTyphoonData = {
    windSpeed: windSpeed,
    rainfall: 200,
    rainfallIntensity: 16.67, // 200mm over 12 hours
    elevation: 0
  };

  const damage = damageCalculator.calculateTotalDamage(asset, typhoon);
  return Math.min(100, damage.damagePercent);
}

function updateDamageHeatmap() {
  if (animationState.damageHeatmap) {
    map.removeLayer(animationState.damageHeatmap);
    animationState.damageHeatmap = null;
  }

  const heatmapToggle = document.getElementById('show-damage-heatmap') as HTMLInputElement;
  if (!heatmapToggle?.checked) return;

  const heatmapData = riceFarms
    .filter(farm => farm.currentDamage && farm.currentDamage > 0)
    .map(farm => [farm.lat, farm.lng, farm.currentDamage! / 100]);

  if (heatmapData.length > 0 && L.heatLayer) {
    animationState.damageHeatmap = L.heatLayer(heatmapData, {
      radius: 25,
      blur: 15,
      maxZoom: 17,
      max: 1.0,
      gradient: {
        0.0: '#00FF00',
        0.2: '#FFFF00',
        0.4: '#FFA500',
        0.6: '#FF4500',
        0.8: '#FF0000',
        1.0: '#FF4500'
      }
    }).addTo(map);
  }
}

function pauseAnimation() {
  animationState.isPlaying = false;
  if (animationState.animationTimer) {
    clearTimeout(animationState.animationTimer);
  }
  updateAnimationControls();
}

function resetAnimation() {
  pauseAnimation();
  animationState.currentFrame = 0;
  
  if (animationState.typhoonMarker) {
    map.removeLayer(animationState.typhoonMarker);
    animationState.typhoonMarker = null;
  }
  
  animationState.windZones.forEach(zone => {
    if (zone) map.removeLayer(zone);
  });
  animationState.windZones = [];
  
  if (animationState.damageHeatmap) {
    map.removeLayer(animationState.damageHeatmap);
    animationState.damageHeatmap = null;
  }
  
  riceFarms.forEach(farm => {
    farm.currentDamage = 0;
    farm.economicLoss = 0;
    farm.lastImpactTime = undefined;
  });
  
  // Reset both assessment panels
  resetAssessmentPanels();
  
  updateAnimationProgress();
  updateTimeDisplay();
  updateAnimationControls();
}

function clearAnimation() {
  resetAnimation();
  
  if (animationState.typhoonPath) {
    map.removeLayer(animationState.typhoonPath);
    animationState.typhoonPath = null;
  }
  
  // ===== FARMLAND CLEANUP =====
  try {
    const farmlandRendererInstance = (window as any).farmlandRenderer;
    if (farmlandRendererInstance) {
      farmlandRendererInstance.clearFarmDamage();
      hideFarmlandDashboard();
      console.log('🌾 Farm damages reset and dashboard hidden');
    }
  } catch (error) {
    console.error('Error clearing farmland data:', error);
  }
  // ===== END FARMLAND CLEANUP =====
  
  // Reset assessment panels
  resetAssessmentPanels();
  
  enableAnimationControls(false);
}

function toggleWindZones() {
  const isVisible = (document.getElementById('show-wind-zones') as HTMLInputElement)?.checked;
  
  if (!isVisible) {
    animationState.windZones.forEach(zone => {
      if (zone) map.removeLayer(zone);
    });
    animationState.windZones = [];
  } else if (animationState.isPlaying) {
    const frameData = getCurrentFrameData();
    if (frameData) updateWindSpeedZones(frameData);
  }
}

function toggleDamageHeatmap() {
  const isVisible = (document.getElementById('show-damage-heatmap') as HTMLInputElement)?.checked;
  
  if (!isVisible && animationState.damageHeatmap) {
    map.removeLayer(animationState.damageHeatmap);
    animationState.damageHeatmap = null;
  } else if (isVisible) {
    updateDamageHeatmap();
  }
}

function updateAnimationControls() {
  const playBtn = document.getElementById('play-btn') as HTMLButtonElement;
  const pauseBtn = document.getElementById('pause-btn') as HTMLButtonElement;
  
  if (playBtn && pauseBtn) {
    playBtn.disabled = animationState.isPlaying;
    pauseBtn.disabled = !animationState.isPlaying;
  }
}

function enableAnimationControls(enabled: boolean) {
  const controls = ['play-btn', 'pause-btn', 'reset-btn', 'speed-slider'];
  controls.forEach(id => {
    const element = document.getElementById(id) as HTMLButtonElement | HTMLInputElement;
    if (element) element.disabled = !enabled;
  });
}

function updateAnimationProgress() {
  const progressBar = document.getElementById('animation-progress') as HTMLProgressElement;
  const progressText = document.getElementById('progress-text');
  
  if (progressBar && currentTyphoonData) {
    const progress = animationState.currentFrame / animationState.totalFrames;
    progressBar.value = progress * 100;
    
    if (progressText) {
      progressText.textContent = `${animationState.currentFrame}/${animationState.totalFrames} frames`;
    }
  }
}

function updateTimeDisplay() {
  const timeDisplay = document.getElementById('current-time');
  
  if (timeDisplay && currentTyphoonData && currentTyphoonData.timestamps[animationState.currentFrame]) {
    const timestamp = currentTyphoonData.timestamps[animationState.currentFrame];
    const date = new Date(timestamp);
    timeDisplay.textContent = date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Manila'
    });
  }
}

function showTyphoonPath() {
  if (animationState.typhoonPath) {
    map.removeLayer(animationState.typhoonPath);
  }

  if (!currentTyphoonData) return;

  animationState.typhoonPath = L.polyline(currentTyphoonData.coordinates, {
    color: '#FF1493',
    weight: 3,
    opacity: 0.7,
    dashArray: '10, 5'
  }).addTo(map);

  currentTyphoonData.coordinates.forEach((coord, index) => {
    const windSpeed = currentTyphoonData!.windSpeeds[index];
    const category = getTyphoonCategory(windSpeed);
    
    L.circleMarker(coord, {
      radius: 4 + category,
      fillColor: getCategoryColor(category),
      color: '#fff',
      weight: 1,
      opacity: 0.8,
      fillOpacity: 0.6
    }).addTo(map)
      .bindPopup(`
        <div class="path-point-popup">
          <strong>Point ${index + 1}</strong><br>
          Wind Speed: ${windSpeed} km/h<br>
          Category: ${category}<br>
          Time: ${new Date(currentTyphoonData!.timestamps[index]).toLocaleString()}
        </div>
      `);
  });

  map.fitBounds(animationState.typhoonPath.getBounds(), { padding: [20, 20] });
}

// Utility functions
function calculateDistance(coord1: number[], coord2: number[]): number {
  const R = 6371;
  const dLat = toRadians(coord2[0] - coord1[0]);
  const dLon = toRadians(coord2[1] - coord1[1]);
  const lat1 = toRadians(coord1[0]);
  const lat2 = toRadians(coord2[0]);

  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.sin(dLon/2) * Math.sin(dLon/2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return R * c;
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

function getTyphoonCategory(windSpeed: number): number {
  if (windSpeed >= 252) return 5;
  if (windSpeed >= 209) return 4;
  if (windSpeed >= 178) return 3;
  if (windSpeed >= 154) return 2;
  if (windSpeed >= 119) return 1;
  return 0;
}

function getCategoryColor(category: number): string {
  const colors = ['#00FF00', '#FFFF00', '#FFA500', '#FF4500', '#FF0000', '#8B0000'];
  return colors[category] || '#808080';
}

function getWindThreatLevel(windSpeed: number): string {
  if (windSpeed >= 220) return 'Catastrophic';
  if (windSpeed >= 180) return 'Extreme';
  if (windSpeed >= 150) return 'Severe';
  if (windSpeed >= 120) return 'High';
  if (windSpeed >= 90) return 'Moderate';
  if (windSpeed >= 60) return 'Low';
  return 'Minimal';
}

// ==============================
// CUSTOM PATH CREATION FUNCTIONS
// ==============================

function onMapClick(e: any) {
  if (!customPathData.isCreating) return;
  
  const lat = e.latlng.lat;
  const lng = e.latlng.lng;
  
  customPathData.points.push([lat, lng]);
  customPathData.windSpeeds.push(customPathData.currentWindSpeed);
  
  // Add temporary marker
  const marker = L.circleMarker([lat, lng], {
    radius: 8,
    fillColor: '#0066FF',
    color: '#ffffff',
    weight: 2,
    opacity: 1,
    fillOpacity: 0.8
  }).addTo(map);
  
  marker.bindPopup(`
    <div class="path-point-popup">
      <strong>Path Point ${customPathData.points.length}</strong><br>
      Wind Speed: ${customPathData.currentWindSpeed} km/h<br>
      <button onclick="removePathPoint(${customPathData.points.length - 1})">Remove Point</button>
    </div>
  `);
  
  customPathData.tempMarkers.push(marker);
  
  // Draw line if we have more than one point
  if (customPathData.points.length > 1) {
    const lastTwo = customPathData.points.slice(-2);
    L.polyline(lastTwo, {
      color: '#0066FF',
      weight: 3,
      opacity: 0.7
    }).addTo(map);
  }
  
  updatePathCreationStatus();
}

function startCustomPath() {
  customPathData.isCreating = true;
  customPathData.points = [];
  customPathData.windSpeeds = [];
  customPathData.tempMarkers = [];
  
  // Clear existing typhoon data
  clearAnimation();
  
  // Update UI
  updateCustomPathControls();
  
  // Show instructions
  showNotification('Click on the map to create typhoon path points. Adjust wind speed as needed.', 'info');
}

function finishCustomPath() {
  if (customPathData.points.length < 2) {
    showNotification('Please add at least 2 points to create a typhoon path.', 'warning');
    return;
  }
  
  customPathData.isCreating = false;
  
  // Create custom typhoon data
  const customTyphoon: TyphoonData = {
    id: 'custom_' + Date.now(),
    name: 'Custom Typhoon',
    category: Math.max(...customPathData.windSpeeds.map(ws => getTyphoonCategory(ws))),
    coordinates: [...customPathData.points],
    windSpeeds: [...customPathData.windSpeeds],
    timestamps: generateTimestamps(customPathData.points.length),
    pressure: customPathData.windSpeeds.map(ws => calculatePressure(ws)),
    radius: customPathData.windSpeeds.map(ws => calculateRadius(ws)),
    isCustom: true
  };
  
  // Clear temporary markers
  customPathData.tempMarkers.forEach(marker => map.removeLayer(marker));
  customPathData.tempMarkers = [];
  
  // Load the custom typhoon
  currentTyphoonData = customTyphoon;
  animationState.totalFrames = currentTyphoonData.coordinates.length;
  animationState.currentFrame = 0;
  
  updateTimeDisplay();
  enableAnimationControls(true);
  showTyphoonPath();
  updateCustomPathControls();
  
  // Increment active simulation counter
  activeSimulations++;
  updateActiveSimulationCounter();
  
  showNotification('Custom typhoon path created successfully! You can now run the simulation.', 'success');
}

function clearCustomPath() {
  customPathData.isCreating = false;
  customPathData.points = [];
  customPathData.windSpeeds = [];
  
  // Clear temporary markers
  customPathData.tempMarkers.forEach(marker => map.removeLayer(marker));
  customPathData.tempMarkers = [];
  
  // If there was an active custom typhoon, decrease counter
  if (currentTyphoonData && currentTyphoonData.isCustom) {
    if (activeSimulations > 0) {
      activeSimulations--;
      updateActiveSimulationCounter();
    }
  }
  
  updateCustomPathControls();
  
  showNotification('Custom path cleared.', 'info');
}

function removePathPoint(index: number) {
  if (index >= 0 && index < customPathData.points.length) {
    customPathData.points.splice(index, 1);
    customPathData.windSpeeds.splice(index, 1);
    
    if (customPathData.tempMarkers[index]) {
      map.removeLayer(customPathData.tempMarkers[index]);
      customPathData.tempMarkers.splice(index, 1);
    }
    
    updatePathCreationStatus();
  }
}

function updateCustomPathControls() {
  const createBtn = document.getElementById('create-path-btn') as HTMLButtonElement;
  const finishBtn = document.getElementById('finish-path-btn') as HTMLButtonElement;
  const clearBtn = document.getElementById('clear-path-btn') as HTMLButtonElement;
  
  if (createBtn) createBtn.disabled = customPathData.isCreating;
  if (finishBtn) finishBtn.disabled = !customPathData.isCreating || customPathData.points.length < 2;
  if (clearBtn) clearBtn.disabled = false;
}

function updatePathCreationStatus() {
  const statusElement = document.getElementById('path-status');
  if (statusElement) {
    statusElement.textContent = `Path points: ${customPathData.points.length}`;
  }
  updateCustomPathControls();
}

// ===============================
// REAL-TIME SIMULATION FUNCTIONS
// ===============================

function startRealTimeSimulation() {
  if (!currentTyphoonData) {
    showNotification('Please select or create a typhoon first.', 'warning');
    return;
  }
  
  animationState.isRealTimeMode = true;
  animationState.currentFrame = 0;
  
  // Real-time simulation runs every 5 seconds (simulating 3-hour intervals)
  animationState.realTimeInterval = setInterval(() => {
    if (animationState.currentFrame >= animationState.totalFrames) {
      stopRealTimeSimulation();
      return;
    }
    
    const frameData = getCurrentFrameData();
    if (frameData) {
      updateTyphoonMarker(frameData);
      updateWindSpeedZones(frameData);
      calculateCropDamage(frameData);
      updateDamageHeatmap();
      updateDamageStatistics();  // Update both damage and preparedness assessments
      updateAnimationProgress();
      updateTimeDisplay();
      
      // Send real-time alerts
      checkForDamageAlerts(frameData);
    }
    
    animationState.currentFrame++;
  }, 5000); // 5 seconds = 3 hours in simulation
  
  updateRealTimeControls();
  showNotification('Real-time simulation started. Damage will be calculated every 5 seconds.', 'info');
}

function stopRealTimeSimulation() {
  animationState.isRealTimeMode = false;
  
  if (animationState.realTimeInterval) {
    clearInterval(animationState.realTimeInterval);
    animationState.realTimeInterval = null;
  }
  
  updateRealTimeControls();
  showNotification('Real-time simulation stopped.', 'info');
}

function updateRealTimeControls() {
  const realTimeBtn = document.getElementById('realtime-btn') as HTMLButtonElement;
  const stopRealTimeBtn = document.getElementById('stop-realtime-btn') as HTMLButtonElement;
  
  if (realTimeBtn) realTimeBtn.disabled = animationState.isRealTimeMode;
  if (stopRealTimeBtn) stopRealTimeBtn.disabled = !animationState.isRealTimeMode;
}

function checkForDamageAlerts(frameData: any) {
  riceFarms.forEach(farm => {
    if (farm.currentDamage && farm.currentDamage > 50) {
      showNotification(`High damage alert: Farm ${farm.id} - ${farm.currentDamage.toFixed(1)}% damage`, 'danger');
    }
  });
}

// ===========================
// ENHANCED DAMAGE FUNCTIONS
// ===========================

function updateFarmMarkerColor(farm: RiceFarm) {
  const damage = farm.currentDamage || 0;
  let color = '#228B22'; // Green (no damage)
  
  if (damage > 80) color = '#8B0000'; // Dark red
  else if (damage > 60) color = '#FF0000'; // Red
  else if (damage > 40) color = '#FF4500'; // Orange red
  else if (damage > 20) color = '#FFA500'; // Orange
  else if (damage > 5) color = '#FFFF00'; // Yellow
  
  // Find and update the farm marker (simplified - in real implementation you'd store marker references)
  // This is a placeholder for the marker update logic
}

function updateDamageStatistics() {
  const damagedFarms = riceFarms.filter(farm => (farm.currentDamage || 0) > 0);
  const totalFarms = riceFarms.length > 0 ? riceFarms.length : laguna_farmland_data.farms.length;
  
  // Calculate damage metrics
  const totalDamage = damagedFarms.reduce((sum, farm) => sum + (farm.currentDamage || 0), 0);
  const avgDamage = damagedFarms.length > 0 ? totalDamage / damagedFarms.length : 0;
  const totalEconomicLoss = damagedFarms.reduce((sum, farm) => sum + (farm.economicLoss || 0), 0);
  const totalArea = damagedFarms.reduce((sum, farm) => sum + (farm.area || 0), 0);
  
  // Count risk levels
  const lowRisk = damagedFarms.filter(f => (f.currentDamage || 0) < 30).length;
  const moderateRisk = damagedFarms.filter(f => (f.currentDamage || 0) >= 30 && (f.currentDamage || 0) < 60).length;
  const highRisk = damagedFarms.filter(f => (f.currentDamage || 0) >= 60).length;
  
  const totalRiskFarms = lowRisk + moderateRisk + highRisk;
  
  // Update Damage Assessment UI
  const statsElement = document.getElementById('damage-stats');
  const summaryElement = document.getElementById('damage-summary');
  const detailsElement = document.getElementById('damage-details');
  
  if (damagedFarms.length > 0) {
    // Hide summary, show details
    if (summaryElement) summaryElement.style.display = 'none';
    if (detailsElement) detailsElement.classList.remove('d-none');
    
    // Update statistics
    if (document.getElementById('affected-area')) {
      document.getElementById('affected-area')!.textContent = `${totalArea.toFixed(1)} hectares`;
    }
    if (document.getElementById('crop-loss')) {
      document.getElementById('crop-loss')!.textContent = `${avgDamage.toFixed(1)}%`;
    }
    if (document.getElementById('economic-impact')) {
      document.getElementById('economic-impact')!.textContent = `₱${totalEconomicLoss.toLocaleString('en-PH')}`;
    }
    
    // Update risk breakdown bars
    if (totalRiskFarms > 0) {
      const lowPercent = (lowRisk / totalRiskFarms) * 100;
      const moderatePercent = (moderateRisk / totalRiskFarms) * 100;
      const highPercent = (highRisk / totalRiskFarms) * 100;
      
      if (document.getElementById('low-risk-bar')) {
        document.getElementById('low-risk-bar')!.style.width = `${lowPercent}%`;
      }
      if (document.getElementById('moderate-risk-bar')) {
        document.getElementById('moderate-risk-bar')!.style.width = `${moderatePercent}%`;
      }
      if (document.getElementById('high-risk-bar')) {
        document.getElementById('high-risk-bar')!.style.width = `${highPercent}%`;
      }
      
      if (document.getElementById('low-risk-percent')) {
        document.getElementById('low-risk-percent')!.textContent = `${lowPercent.toFixed(0)}%`;
      }
      if (document.getElementById('moderate-risk-percent')) {
        document.getElementById('moderate-risk-percent')!.textContent = `${moderatePercent.toFixed(0)}%`;
      }
      if (document.getElementById('high-risk-percent')) {
        document.getElementById('high-risk-percent')!.textContent = `${highPercent.toFixed(0)}%`;
      }
    }
    
    // Update Preparedness Assessment (make them work together!)
    updatePreparednessAssessment(avgDamage, damagedFarms.length, totalFarms);
    
  } else {
    // No damage yet - show summary messages
    if (summaryElement) summaryElement.style.display = 'block';
    if (detailsElement) detailsElement.classList.add('d-none');
  }
}

/**
 * Display detailed damage report with breakdown by crop stage, soil type, and damage category
 */
function updateDetailedDamageReport() {
  const reportPanel = document.getElementById('damage-report-panel') || createDamageReportPanel();
  
  if (!reportPanel) return;

  // Calculate comprehensive damage statistics
  const totalEconomicLoss = riceFarms.reduce((sum, farm) => sum + (farm.economicLoss || 0), 0);
  const damagedFarms = riceFarms.filter(farm => (farm.currentDamage || 0) > 0);
  
  // Group farms by crop stage for damage breakdown
  const damageByStage: { [key: string]: { count: number; avgDamage: number; loss: number } } = {};
  const damageBySoilType: { [key: string]: { count: number; avgDamage: number; loss: number } } = {};
  
  damagedFarms.forEach(farm => {
    // By crop stage
    if (!damageByStage[farm.cropStage]) {
      damageByStage[farm.cropStage] = { count: 0, avgDamage: 0, loss: 0 };
    }
    damageByStage[farm.cropStage].count++;
    damageByStage[farm.cropStage].avgDamage += farm.currentDamage || 0;
    damageByStage[farm.cropStage].loss += farm.economicLoss || 0;
    
    // By soil type
    if (!damageBySoilType[farm.soilType]) {
      damageBySoilType[farm.soilType] = { count: 0, avgDamage: 0, loss: 0 };
    }
    damageBySoilType[farm.soilType].count++;
    damageBySoilType[farm.soilType].avgDamage += farm.currentDamage || 0;
    damageBySoilType[farm.soilType].loss += farm.economicLoss || 0;
  });

  // Calculate averages
  Object.keys(damageByStage).forEach(stage => {
    damageByStage[stage].avgDamage /= damageByStage[stage].count;
  });
  Object.keys(damageBySoilType).forEach(soil => {
    damageBySoilType[soil].avgDamage /= damageBySoilType[soil].count;
  });

  // Estimate recovery time (based on max damage)
  const maxDamage = Math.max(...riceFarms.map(f => f.currentDamage || 0));
  const recoveryDays = Math.ceil(30 + (maxDamage / 100) * 60); // 30-90 days scale

  // Build damage report HTML
  let reportHTML = `
    <div class="damage-report-detailed">
      <h5>Typhoon Impact Assessment Report</h5>
      
      <div class="report-section">
        <h6>Executive Summary</h6>
        <div class="summary-cards">
          <div class="card">
            <div class="card-body">
              <h6 class="card-title">Total Economic Loss</h6>
              <p class="card-text text-danger"><strong>₱${totalEconomicLoss.toLocaleString()}</strong></p>
            </div>
          </div>
          <div class="card">
            <div class="card-body">
              <h6 class="card-title">Affected Farmlands</h6>
              <p class="card-text"><strong>${damagedFarms.length}</strong> out of ${riceFarms.length}</p>
            </div>
          </div>
          <div class="card">
            <div class="card-body">
              <h6 class="card-title">Est. Recovery Time</h6>
              <p class="card-text"><strong>${recoveryDays}</strong> days</p>
            </div>
          </div>
        </div>
      </div>

      <div class="report-section">
        <h6>Damage by Crop Stage</h6>
        <div class="breakdown-table">
          <table class="table table-sm table-bordered">
            <thead>
              <tr>
                <th>Crop Stage</th>
                <th>Farms Affected</th>
                <th>Avg. Damage %</th>
                <th>Total Loss (₱)</th>
              </tr>
            </thead>
            <tbody>
              ${Object.entries(damageByStage).map(([stage, data]) => `
                <tr>
                  <td>${stage}</td>
                  <td>${data.count}</td>
                  <td><span class="damage-badge ${getDamageSeverityClass(data.avgDamage)}">${data.avgDamage.toFixed(1)}%</span></td>
                  <td>${data.loss.toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="report-section">
        <h6>Damage by Soil Type</h6>
        <div class="breakdown-table">
          <table class="table table-sm table-bordered">
            <thead>
              <tr>
                <th>Soil Type</th>
                <th>Farms Affected</th>
                <th>Avg. Damage %</th>
                <th>Total Loss (₱)</th>
              </tr>
            </thead>
            <tbody>
              ${Object.entries(damageBySoilType).map(([soil, data]) => `
                <tr>
                  <td>${soil}</td>
                  <td>${data.count}</td>
                  <td><span class="damage-badge ${getDamageSeverityClass(data.avgDamage)}">${data.avgDamage.toFixed(1)}%</span></td>
                  <td>${data.loss.toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="report-section">
        <h6>Most Affected Farms</h6>
        <div class="affected-farms-list">
          ${damagedFarms
            .sort((a, b) => (b.currentDamage || 0) - (a.currentDamage || 0))
            .slice(0, 5)
            .map(farm => `
              <div class="farm-impact-card">
                <div class="farm-info">
                  <strong>${farm.id}</strong> - ${farm.cropStage}
                  <br><small>${farm.soilType} soil | Area: ${farm.area} ha</small>
                </div>
                <div class="farm-damage">
                  <div class="damage-bar">
                    <div class="damage-fill ${getDamageSeverityClass(farm.currentDamage || 0)}" style="width: ${farm.currentDamage}%"></div>
                  </div>
                  <small>${(farm.currentDamage || 0).toFixed(1)}% | Loss: ₱${(farm.economicLoss || 0).toLocaleString()}</small>
                </div>
              </div>
            `)
            .join('')}
        </div>
      </div>

      <div class="report-section">
        <h6>Recovery Recommendations</h6>
        <ul class="recommendations-list">
          <li>Assess and document crop damage for insurance claims</li>
          <li>Clear debris and repair irrigation infrastructure</li>
          <li>Monitor soil conditions for proper rehabilitation</li>
          <li>Plan crop rotation or emergency replanting</li>
          <li>Coordinate with agricultural extension services</li>
          <li>Consider government assistance programs</li>
        </ul>
      </div>

      <div class="report-footer">
        <small>Report generated: ${new Date().toLocaleString()}</small>
        <button class="btn btn-sm btn-primary" onclick="exportDamageReport()">Export Report</button>
      </div>
    </div>
  `;

  reportPanel.innerHTML = reportHTML;
  
  // Add CSS styles for damage report if not already present
  addDamageReportStyles();
}

/**
 * Create the damage report panel if it doesn't exist
 */
function createDamageReportPanel(): HTMLElement | null {
  let panel = document.getElementById('damage-report-panel');
  
  if (!panel) {
    panel = document.createElement('div');
    panel.id = 'damage-report-panel';
    panel.className = 'damage-report-panel';
    
    // Try to find a suitable parent container or create one
    const simulationContainer = document.getElementById('typhoon-simulation');
    if (simulationContainer) {
      // Create a collapsible panel
      const panelContainer = document.createElement('div');
      panelContainer.className = 'damage-panel-container';
      panelContainer.innerHTML = `
        <div class="panel-header">
          <h5>Damage Assessment Report</h5>
          <button class="btn-close" onclick="this.closest('.damage-panel-container').style.display='none'"></button>
        </div>
        <div id="damage-report-panel" style="max-height: 500px; overflow-y: auto;"></div>
      `;
      
      simulationContainer.appendChild(panelContainer);
      return document.getElementById('damage-report-panel');
    }
  }
  
  return panel;
}

/**
 * Get CSS class based on damage severity
 */
function getDamageSeverityClass(damagePercent: number): string {
  if (damagePercent >= 80) return 'severity-critical';
  if (damagePercent >= 60) return 'severity-severe';
  if (damagePercent >= 40) return 'severity-high';
  if (damagePercent >= 20) return 'severity-moderate';
  return 'severity-low';
}

/**
 * Add CSS styles for damage report components
 */
function addDamageReportStyles() {
  let styleElement = document.getElementById('damage-report-styles');
  
  if (!styleElement) {
    styleElement = document.createElement('style');
    styleElement.id = 'damage-report-styles';
    styleElement.innerHTML = `
      .damage-report-detailed {
        padding: 15px;
        font-size: 0.9rem;
        background: rgba(255,255,255,0.98);
        border-radius: 8px;
      }

      @media (prefers-color-scheme: dark) {
        .damage-report-detailed {
          background: rgba(30,30,30,0.98);
          color: #fff;
        }
      }

      .report-section {
        margin-bottom: 20px;
        padding-bottom: 15px;
        border-bottom: 1px solid #ddd;
      }

      @media (prefers-color-scheme: dark) {
        .report-section {
          border-bottom-color: #444;
        }
      }

      .report-section h6 {
        margin-bottom: 10px;
        font-weight: 600;
      }

      .summary-cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 10px;
      }

      .summary-cards .card {
        border: 1px solid #ddd;
        background: #f8f9fa;
      }

      @media (prefers-color-scheme: dark) {
        .summary-cards .card {
          background: #2a2a2a;
          border-color: #444;
          color: #fff;
        }
      }

      .breakdown-table {
        overflow-x: auto;
      }

      .breakdown-table table {
        font-size: 0.85rem;
      }

      .damage-badge {
        padding: 2px 8px;
        border-radius: 4px;
        font-weight: 600;
      }

      .severity-critical { background: rgba(244,67,54,0.2); color: #c62828; }
      .severity-severe { background: rgba(255,152,0,0.2); color: #e65100; }
      .severity-high { background: rgba(255,193,7,0.2); color: #f57f17; }
      .severity-moderate { background: rgba(255,193,7,0.2); color: #f9a825; }
      .severity-low { background: rgba(76,175,80,0.2); color: #2e7d32; }

      .affected-farms-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .farm-impact-card {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px;
        background: #f5f5f5;
        border-radius: 6px;
        border-left: 4px solid #ff9800;
      }

      @media (prefers-color-scheme: dark) {
        .farm-impact-card {
          background: #2a2a2a;
          border-left-color: #ff9800;
        }
      }

      .farm-info {
        flex: 1;
        padding-right: 10px;
      }

      .farm-damage {
        min-width: 200px;
      }

      .damage-bar {
        width: 100%;
        height: 6px;
        background: #e0e0e0;
        border-radius: 3px;
        overflow: hidden;
        margin-bottom: 4px;
      }

      @media (prefers-color-scheme: dark) {
        .damage-bar {
          background: #444;
        }
      }

      .damage-fill {
        height: 100%;
        background: linear-gradient(90deg, #76c7c0 0%, #76c7c0 33%, #ffd700 66%, #ff4500 100%);
        transition: width 0.3s ease;
      }

      .recommendations-list {
        padding-left: 20px;
        list-style: none;
      }

      .recommendations-list li {
        padding: 5px 0;
        position: relative;
        padding-left: 20px;
      }

      .recommendations-list li:before {
        content: "✓";
        position: absolute;
        left: 0;
        color: #4caf50;
        font-weight: bold;
      }

      .report-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 15px;
        padding-top: 10px;
        border-top: 1px solid #ddd;
        font-size: 0.85rem;
      }

      @media (prefers-color-scheme: dark) {
        .report-footer {
          border-top-color: #444;
        }
      }

      .damage-panel-container {
        background: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        margin-top: 15px;
        overflow: hidden;
      }

      @media (prefers-color-scheme: dark) {
        .damage-panel-container {
          background: #1e1e1e;
        }
      }

      .panel-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 12px 15px;
        background: #f8f9fa;
        border-bottom: 1px solid #ddd;
      }

      @media (prefers-color-scheme: dark) {
        .panel-header {
          background: #2a2a2a;
          border-bottom-color: #444;
        }
      }

      .panel-header h5 {
        margin: 0;
        font-size: 1.1rem;
      }
    `;
    document.head.appendChild(styleElement);
  }
}

/**
 * Export damage report as CSV
 */
function exportDamageReport() {
  const damagedFarms = riceFarms.filter(farm => (farm.currentDamage || 0) > 0);
  
  // Create CSV content
  let csv = 'Farm ID,Latitude,Longitude,Crop Stage,Soil Type,Area (ha),Current Damage %,Economic Loss (₱),Last Impact Time\n';
  
  damagedFarms.forEach(farm => {
    csv += `"${farm.id}",${farm.lat},${farm.lng},"${farm.cropStage}","${farm.soilType}",${farm.area},${(farm.currentDamage || 0).toFixed(1)},${farm.economicLoss || 0},"${farm.lastImpactTime || ''}"\n`;
  });
  
  // Create and trigger download
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `typhoon-damage-report-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
  
  showNotification('Damage report exported successfully!', 'success');
}

function updatePreparednessAssessment(avgDamage: number, damagedFarms: number, totalFarms: number) {
  const preparednessStats = document.getElementById('preparedness-stats');
  const preparednessSummary = document.getElementById('preparedness-summary');
  const preparednessDetails = document.getElementById('preparedness-details');
  
  if (preparednessStats && preparednessSummary) {
    if (damagedFarms > 0 || avgDamage > 0) {
      // Hide summary, show stats with content
      preparednessSummary.style.display = 'none';
      if (preparednessDetails) preparednessDetails.classList.remove('d-none');
      
      // Calculate preparedness metrics based on damage assessment
      const riskLevel = avgDamage > 70 ? 'High' : avgDamage > 40 ? 'Moderate' : 'Low';
      const priorityActions = avgDamage > 50 ? 5 : avgDamage > 25 ? 3 : 1;
      const timeToPrepareFarms = Math.max(0, totalFarms - damagedFarms);
      
      // Generate action list based on risk level
      let actionList = '';
      if (avgDamage > 50) {
        actionList = '• Harvest mature crops immediately<br>• Secure equipment and livestock<br>• Reinforce drainage systems<br>• Apply emergency crop protection<br>• Coordinate with local authorities';
      } else if (avgDamage > 25) {
        actionList = '• Monitor weather updates closely<br>• Prepare harvesting equipment<br>• Check irrigation and drainage<br>• Stock emergency supplies';
      } else {
        actionList = '• Continue monitoring conditions<br>• Maintain regular farm operations<br>• Keep emergency contacts ready';
      }
      
      // Update preparedness details elements
      if (document.getElementById('priority-actions')) {
        document.getElementById('priority-actions')!.textContent = `${priorityActions}`;
      }
      if (document.getElementById('preparation-time')) {
        document.getElementById('preparation-time')!.textContent = 
          timeToPrepareFarms > 0 ? `${timeToPrepareFarms} farms still safe` : 'All farms affected';
      }
      if (document.getElementById('preparedness-risk')) {
        const riskElement = document.getElementById('preparedness-risk')!;
        riskElement.textContent = riskLevel;
        riskElement.className = riskLevel === 'High' ? 'text-danger' : riskLevel === 'Moderate' ? 'text-warning' : 'text-success';
      }
      if (document.getElementById('action-list')) {
        document.getElementById('action-list')!.innerHTML = actionList;
      }
      
    } else {
      // No damage yet - show summary message
      preparednessSummary.style.display = 'block';
      if (preparednessDetails) preparednessDetails.classList.add('d-none');
    }
  }
}

function resetAssessmentPanels() {
  // Reset Damage Assessment panel
  const damageSummary = document.getElementById('damage-summary');
  const damageDetails = document.getElementById('damage-details');
  
  if (damageSummary) damageSummary.style.display = 'block';
  if (damageDetails) damageDetails.classList.add('d-none');
  
  // Reset Preparedness Assessment panel
  const preparednessSummary = document.getElementById('preparedness-summary');
  const preparednessDetails = document.getElementById('preparedness-details');
  
  if (preparednessSummary) preparednessSummary.style.display = 'block';
  if (preparednessDetails) preparednessDetails.classList.add('d-none');
}

function resetFarmDamage(farmId: string) {
  const farm = riceFarms.find(f => f.id === farmId);
  if (farm) {
    farm.currentDamage = 0;
    farm.economicLoss = 0;
    farm.lastImpactTime = undefined;
    farm.damageHistory = [];
    
    // Update UI
    const damageElement = document.getElementById(`damage-${farm.id}`);
    const lossElement = document.getElementById(`loss-${farm.id}`);
    if (damageElement) damageElement.textContent = '0%';
    if (lossElement) lossElement.textContent = '0';
    
    updateDamageStatistics();
    showNotification(`Farm ${farmId} damage reset.`, 'info');
  }
}

function showFarmDetails(farmId: string) {
  const farm = riceFarms.find(f => f.id === farmId);
  if (!farm) return;
  
  const history = farm.damageHistory || [];
  let historyHtml = '<h6>Damage History</h6>';
  
  if (history.length === 0) {
    historyHtml += '<p>No damage recorded yet.</p>';
  } else {
    historyHtml += '<div class="damage-history">';
    history.forEach((event: DamageEvent, index: number) => {
      const date = new Date(event.timestamp).toLocaleString();
      historyHtml += `
        <div class="history-item">
          <strong>Event ${index + 1}</strong> - ${date}<br>
          Wind Speed: ${event.windSpeed.toFixed(1)} km/h<br>
          Damage: ${event.damagePercent.toFixed(1)}%<br>
          Loss: ₱${event.economicLoss.toLocaleString()}
        </div>
      `;
    });
    historyHtml += '</div>';
  }
  
  // Show in a modal or popup (simplified)
  const popup = L.popup()
    .setLatLng([farm.lat, farm.lng])
    .setContent(`
      <div class="farm-details">
        <h5>Farm ${farm.id} Details</h5>
        <p><strong>Current Status:</strong></p>
        <p>Damage: ${(farm.currentDamage || 0).toFixed(1)}%</p>
        <p>Loss: ₱${(farm.economicLoss || 0).toLocaleString()}</p>
        ${historyHtml}
      </div>
    `)
    .openOn(map);
}

// =====================
// UTILITY FUNCTIONS
// =====================

function generateTimestamps(count: number): string[] {
  const timestamps = [];
  const startTime = new Date();
  
  for (let i = 0; i < count; i++) {
    const time = new Date(startTime.getTime() + (i * 3 * 60 * 60 * 1000)); // 3-hour intervals
    timestamps.push(time.toISOString());
  }
  
  return timestamps;
}

function calculatePressure(windSpeed: number): number {
  // Simplified pressure calculation based on wind speed
  return Math.max(880, 1013 - (windSpeed * 0.6));
}

function calculateRadius(windSpeed: number): number {
  // Simplified radius calculation based on wind speed
  return Math.min(200, 50 + (windSpeed * 0.4));
}

function showNotification(message: string, type: 'info' | 'success' | 'warning' | 'danger') {
  // Simple notification system (can be enhanced with actual notification library)
  const notification = document.createElement('div');
  notification.className = `alert alert-${type} notification`;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10000;
    max-width: 300px;
    border-radius: 5px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  `;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  // Auto-remove after 5 seconds
  setTimeout(() => {
    if (notification.parentNode) {
      notification.parentNode.removeChild(notification);
    }
  }, 5000);
}

// Make functions available globally for HTML onclick handlers
(window as any).showFarmDetails = showFarmDetails;
(window as any).resetFarmDamage = resetFarmDamage;
(window as any).removePathPoint = removePathPoint;

// ===========================
// SIMULATION MANAGEMENT
// ===========================

let activeSimulations = 0;

function updateActiveSimulationCounter() {
  const counter = document.getElementById('active-simulations');
  if (counter) {
    counter.textContent = activeSimulations.toString();
  }
}

function clearAllSimulation() {
  // Stop any running animations
  pauseAnimation();
  stopRealTimeSimulation();
  
  // Clear current typhoon data
  currentTyphoonData = null;
  
  // Reset animation state
  animationState = {
    isPlaying: false,
    currentFrame: 0,
    totalFrames: 0,
    frameRate: 1,
    animationTimer: null,
    typhoonMarker: null,
    windZones: [],
    damageHeatmap: null,
    typhoonPath: null,
    isRealTimeMode: false,
    realTimeInterval: null
  };
  
  // Clear custom path data
  customPathData = {
    isCreating: false,
    points: [],
    tempMarkers: [],
    windSpeeds: [],
    currentWindSpeed: 150
  };
  
  // Clear all map layers
  clearAnimation();
  
  // Reset all farms
  riceFarms.forEach(farm => {
    farm.currentDamage = 0;
    farm.economicLoss = 0;
    farm.lastImpactTime = undefined;
    farm.damageHistory = [];
  });
  
  // Reset UI elements
  const selector = document.getElementById('typhoon-selector') as HTMLSelectElement;
  if (selector) selector.value = '';
  
  const timeDisplay = document.getElementById('current-time');
  if (timeDisplay) timeDisplay.textContent = 'No typhoon selected';
  
  const progressBar = document.getElementById('animation-progress') as HTMLProgressElement;
  if (progressBar) progressBar.value = 0;
  
  const progressText = document.getElementById('progress-text');
  if (progressText) progressText.textContent = '0/0 frames';
  
  // Update farm popups
  riceFarms.forEach(farm => {
    const damageElement = document.getElementById(`damage-${farm.id}`);
    const lossElement = document.getElementById(`loss-${farm.id}`);
    if (damageElement) damageElement.textContent = '0%';
    if (lossElement) lossElement.textContent = '0';
  });
  
  // Update statistics
  updateDamageStatistics();
  updateCustomPathControls();
  enableAnimationControls(false);
  
  // Decrease active simulation counter
  if (activeSimulations > 0) {
    activeSimulations--;
    updateActiveSimulationCounter();
  }
  
  showNotification('Simulation cleared successfully.', 'info');
}

function saveCurrentSimulation() {
  if (!currentTyphoonData) {
    showNotification('No active simulation to save.', 'warning');
    return;
  }
  
  const simulationData = {
    id: Date.now().toString(),
    name: currentTyphoonData.name || 'Custom Simulation',
    timestamp: new Date().toISOString(),
    typhoonData: currentTyphoonData,
    damageData: riceFarms.map(farm => ({
      farmId: farm.id,
      damage: farm.currentDamage || 0,
      economicLoss: farm.economicLoss || 0,
      lastImpactTime: farm.lastImpactTime,
      damageHistory: farm.damageHistory || []
    })),
    totalEconomicLoss: riceFarms.reduce((sum, farm) => sum + (farm.economicLoss || 0), 0),
    affectedFarms: riceFarms.filter(farm => (farm.currentDamage || 0) > 0).length
  };
  
  // Save to localStorage for now (in production, this would go to a database)
  const savedSimulations = JSON.parse(localStorage.getItem('typhoon-simulations') || '[]');
  savedSimulations.push(simulationData);
  localStorage.setItem('typhoon-simulations', JSON.stringify(savedSimulations));
  
  showNotification(`Simulation "${simulationData.name}" saved successfully.`, 'success');
}

function loadSavedSimulation(simulationId: string) {
  const savedSimulations = JSON.parse(localStorage.getItem('typhoon-simulations') || '[]');
  const simulation = savedSimulations.find((sim: any) => sim.id === simulationId);
  
  if (!simulation) {
    showNotification('Simulation not found.', 'danger');
    return;
  }
  
  // Clear current simulation
  clearAllSimulation();
  
  // Load typhoon data
  currentTyphoonData = simulation.typhoonData;
  animationState.totalFrames = currentTyphoonData!.coordinates.length;
  animationState.currentFrame = 0;
  
  // Restore damage data
  simulation.damageData.forEach((farmData: any) => {
    const farm = riceFarms.find(f => f.id === farmData.farmId);
    if (farm) {
      farm.currentDamage = farmData.damage;
      farm.economicLoss = farmData.economicLoss;
      farm.lastImpactTime = farmData.lastImpactTime;
      farm.damageHistory = farmData.damageHistory || [];
      
      // Update UI
      const damageElement = document.getElementById(`damage-${farm.id}`);
      const lossElement = document.getElementById(`loss-${farm.id}`);
      if (damageElement) damageElement.textContent = `${(farm.currentDamage || 0).toFixed(1)}%`;
      if (lossElement) lossElement.textContent = (farm.economicLoss || 0).toLocaleString();
    }
  });
  
  // Update UI
  updateTimeDisplay();
  enableAnimationControls(true);
  showTyphoonPath();
  updateDamageStatistics();
  updateDamageHeatmap();
  
  // Increase active simulation counter
  activeSimulations++;
  updateActiveSimulationCounter();
  
  showNotification(`Simulation "${simulation.name}" loaded successfully.`, 'success');
}

// Make loadSavedSimulation available globally
(window as any).loadSavedSimulation = loadSavedSimulation;

// Initialize everything when DOM is loaded
function initializeSimulator() {
  initializeMap();
  loadPresetTyphoonData();
  initializeControls();
  
  // Initialize active simulation counter
  updateActiveSimulationCounter();
  
  // Don't auto-load any typhoon - let user select
  console.log('Typhoon simulator initialized. Select a typhoon to begin.');
}

// Handle both DOMContentLoaded and already-loaded cases
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeSimulator);
} else {
  // DOM is already loaded, run immediately
  initializeSimulator();
}
