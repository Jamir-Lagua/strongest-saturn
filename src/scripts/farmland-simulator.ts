/**
 * Typhoon Simulator - Farmland Integration Module
 * Integrates Philippine farmland data with real-time damage calculation
 */

import { laguna_farmland_data, calculateFarmDamage, getAffectedFarms, generateDamageReport } from './farmland-integration';

// Re-export for main simulator
export { laguna_farmland_data };

declare const L: any;

// Store farm markers
let farmMarkers: Map<string, any> = new Map();
let farmDamageState: Map<string, number> = new Map();

/**
 * Initialize farmland integration with simulator
 */
export function initializeFarmlandIntegration(map: any, damageCalculator: any): any {
  console.log('🌾 Initializing Farmland Integration...');
  
  // Add all farms to map as circle markers
  addFarmMarkersToMap(map);

  // Add farmland control panel
  addFarmlandControlPanel(map);

  // Add farmland statistics display
  addFarmlandStatsDisplay();

  return { 
    updateFarmDamage: updateFarmDamageVisual,
    clearFarmDamage: clearFarmDamageVisual,
    getStatistics: getStatistics
  };
}

/**
 * Add farm markers to map
 */
function addFarmMarkersToMap(map: any): void {
  console.log('🌾 Adding', laguna_farmland_data.farms.length, 'farm markers to map');
  
  laguna_farmland_data.farms.forEach((farm, index) => {
    const color = getVulnerabilityColor(farm.vulnerability_index);
    
    // Verify coordinates are valid
    if (!farm.coordinates || farm.coordinates.length !== 2) {
      console.error(`Invalid coordinates for ${farm.farm_id}:`, farm.coordinates);
      return;
    }
    
    console.log(`  [${index + 1}] ${farm.farm_id} at [${farm.coordinates[0]}, ${farm.coordinates[1]}] - ${farm.municipality}, ${farm.province}`);
    
    const marker = L.circleMarker([farm.coordinates[0], farm.coordinates[1]], {
      radius: 8,
      fillColor: color,
      color: '#fff',
      weight: 2,
      opacity: 0.8,
      fillOpacity: 0.7
    }).addTo(map);

    // Add popup with farm information
    marker.bindPopup(`
      <div style="font-family: Arial; font-size: 12px;">
        <h6 style="margin: 0 0 8px 0; color: #1a202c;">${farm.farm_id}</h6>
        <div style="background: #f0f9ff; padding: 8px; border-radius: 4px; margin-bottom: 8px;">
          <div><strong>Crop:</strong> ${farm.primary_crop}</div>
          <div><strong>Area:</strong> ${farm.area_hectares} ha</div>
          <div><strong>Assets:</strong> ₱${farm.total_asset_value_php.toLocaleString()}</div>
          <div><strong>Vulnerability:</strong> ${farm.vulnerability_index}%</div>
        </div>
        <div id="damage-${farm.farm_id}" style="color: #d32f2f; font-weight: bold;">
          Damage: 0% | Loss: ₱0
        </div>
      </div>
    `);

    farmMarkers.set(farm.farm_id, marker);
    farmDamageState.set(farm.farm_id, 0);
  });

  console.log(`✅ Added ${laguna_farmland_data.farms.length} farm markers to map`);
}

/**
 * Get color based on vulnerability
 */
function getVulnerabilityColor(vulnerability: number): string {
  if (vulnerability < 30) return '#22c55e'; // Green
  if (vulnerability < 50) return '#eab308'; // Yellow
  if (vulnerability < 70) return '#f97316'; // Orange
  return '#dc2626'; // Red
}

/**
 * Get color based on damage percentage
 */
function getDamageColor(damagePercent: number): string {
  if (damagePercent < 10) return '#22c55e'; // Green
  if (damagePercent < 30) return '#84cc16'; // Light Green
  if (damagePercent < 50) return '#eab308'; // Yellow
  if (damagePercent < 70) return '#f97316'; // Orange
  return '#dc2626'; // Red
}

/**
 * Calculate damage to all farms from typhoon
 */
export function calculateTyphoonDamageToFarms(
  typhoonLat: number,
  typhoonLng: number,
  windSpeed: number,
  farmlandRenderer: any
): any {
  try {
    // Get farms affected by this typhoon position
    const affectedFarms = getAffectedFarms(laguna_farmland_data, typhoonLat, typhoonLng, 100);

    const assessments: any[] = [];
    let totalLoss = 0;

    affectedFarms.forEach(({ farm, distance }) => {
      // Calculate damage for each affected farm
      const assessment = calculateFarmDamage(farm, windSpeed, distance);
      assessments.push(assessment);
      totalLoss += assessment.economic_loss_php;

      // Update visual representation
      updateFarmDamageVisual(farm.farm_id, assessment);
      farmDamageState.set(farm.farm_id, assessment.damage_percentage);
    });

    // Generate comprehensive report
    const report = generateDamageReport(laguna_farmland_data, assessments);

    return {
      affected_farms: affectedFarms.length,
      assessments: assessments,
      report: report,
      total_damage_php: totalLoss
    };
  } catch (error) {
    console.error('Error in calculateTyphoonDamageToFarms:', error);
    return {
      affected_farms: 0,
      assessments: [],
      report: null,
      total_damage_php: 0
    };
  }
}

/**
 * Update farm marker visual based on damage
 */
function updateFarmDamageVisual(farmId: string, assessment: any): void {
  const marker = farmMarkers.get(farmId);
  if (!marker) return;

  const color = getDamageColor(assessment.damage_percentage);
  const opacity = 0.5 + (assessment.damage_percentage / 100) * 0.5;

  marker.setStyle({
    fillColor: color,
    fillOpacity: opacity
  });

  // Update popup if it exists
  const popupElement = document.getElementById(`damage-${farmId}`);
  if (popupElement) {
    popupElement.innerHTML = `Damage: ${assessment.damage_percentage.toFixed(1)}% | Loss: ₱${Math.round(assessment.economic_loss_php).toLocaleString()}`;
  }
}

/**
 * Clear farm damage visualization
 */
function clearFarmDamageVisual(): void {
  farmMarkers.forEach((marker, farmId) => {
    const farm = laguna_farmland_data.farms.find(f => f.farm_id === farmId);
    if (farm) {
      const color = getVulnerabilityColor(farm.vulnerability_index);
      marker.setStyle({
        fillColor: color,
        fillOpacity: 0.7
      });

      // Reset popup damage info
      const popupElement = document.getElementById(`damage-${farmId}`);
      if (popupElement) {
        popupElement.innerHTML = `Damage: 0% | Loss: ₱0`;
      }
    }

    farmDamageState.set(farmId, 0);
  });

  console.log('✅ Farm damage cleared');
}

/**
 * Get current statistics
 */
function getStatistics(): any {
  let totalDamage = 0;
  let affectedCount = 0;

  farmDamageState.forEach(damage => {
    if (damage > 0) {
      totalDamage += damage;
      affectedCount++;
    }
  });

  return {
    affected_farms: affectedCount,
    average_damage: affectedCount > 0 ? totalDamage / affectedCount : 0,
    total_farms: laguna_farmland_data.farms.length
  };
}

/**
 * Add farmland control panel to map
 */
function addFarmlandControlPanel(map: any): void {
  const control = L.control({ position: 'topleft' });

  control.onAdd = function() {
    const div = L.DomUtil.create('div', 'farmland-control');
    div.style.cssText = `
      background: white;
      padding: 12px;
      border-radius: 6px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
      font-family: Arial, sans-serif;
      min-width: 220px;
    `;

    div.innerHTML = `
      <div style="margin-bottom: 8px;">
        <strong style="font-size: 13px; color: #1a202c;">🌾 FARMLAND DATA</strong>
      </div>
      
      <div style="background: #f0f9ff; padding: 8px; border-radius: 4px; margin-bottom: 8px; font-size: 12px;">
        <div>Total Farms: <strong>${laguna_farmland_data.farms.length}</strong></div>
        <div>Total Area: <strong>${laguna_farmland_data.total_area_hectares.toFixed(1)} ha</strong></div>
        <div>Asset Value: <strong>₱${(laguna_farmland_data.total_asset_value_php / 1000000).toFixed(1)}M</strong></div>
      </div>

      <button id="btn-reset-damage" style="
        width: 100%;
        padding: 8px;
        background: #f59e0b;
        color: white;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-size: 12px;
        font-weight: bold;
      ">🔄 Reset Damage</button>
    `;

    L.DomEvent.disableClickPropagation(div);

    setTimeout(() => {
      document.getElementById('btn-reset-damage')?.addEventListener('click', () => {
        clearFarmDamageVisual();
        hideFarmlandDashboard();
        console.log('✅ All farm data reset');
      });
    }, 100);

    return div;
  };

  control.addTo(map);
}

/**
 * Add farmland statistics display container
 */
function addFarmlandStatsDisplay(): void {
  if (document.getElementById('farmland-stats')) return;

  const container = document.createElement('div');
  container.id = 'farmland-stats';
  container.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    background: white;
    padding: 12px;
    border-radius: 6px;
    box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    font-family: Arial, sans-serif;
    font-size: 12px;
    max-width: 320px;
    display: none;
    z-index: 1000;
    max-height: 400px;
    overflow-y: auto;
  `;
  container.innerHTML = `
    <div style="margin-bottom: 10px; border-bottom: 2px solid #10b981; padding-bottom: 8px;">
      <strong style="font-size: 13px;">📊 FARMLAND DAMAGE REPORT</strong>
    </div>
    <div id="stats-content"></div>
  `;
  document.body.appendChild(container);
}

/**
 * Update farmland dashboard with damage report
 */
export function updateFarmlandDashboard(report: any): void {
  const statsContainer = document.getElementById('farmland-stats');
  const statsContent = document.getElementById('stats-content');

  if (!statsContainer || !statsContent || !report) return;

  statsContainer.style.display = 'block';

  // Calculate percentages for severity distribution
  const totalAffected = report.total_farms_affected;
  const catastrophicPct = totalAffected > 0 ? (report.by_severity.catastrophic || 0) / totalAffected * 100 : 0;
  const heavyPct = totalAffected > 0 ? (report.by_severity.heavy || 0) / totalAffected * 100 : 0;
  const moderatePct = totalAffected > 0 ? (report.by_severity.moderate || 0) / totalAffected * 100 : 0;
  const lightPct = totalAffected > 0 ? (report.by_severity.light || 0) / totalAffected * 100 : 0;
  const minimalPct = totalAffected > 0 ? (report.by_severity.minimal || 0) / totalAffected * 100 : 0;

  let damageHTML = `
    <div style="margin-bottom: 8px; background: #f0f9ff; padding: 8px; border-radius: 4px;">
      <div>Affected Farms: <strong style="color: #d32f2f;">${report.total_farms_affected}</strong></div>
      <div>Affected Area: <strong>${report.total_area_affected_hectares.toFixed(1)} ha</strong></div>
      <div style="margin-top: 6px; border-top: 1px solid #ddd; padding-top: 6px;">
        Total Loss: <strong style="color: #d32f2f; font-size: 13px;">₱${(report.total_economic_loss_php / 1000000).toFixed(2)}M</strong>
      </div>
    </div>

    <div style="font-size: 11px; background: #fef3c7; padding: 10px; border-radius: 4px; margin-bottom: 8px;">
      <strong style="display: block; margin-bottom: 8px; font-size: 12px;">📊 Damage by Severity:</strong>
      
      <div style="margin-bottom: 6px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
          <span>🔴 Catastrophic</span>
          <strong>${report.by_severity.catastrophic || 0} (${catastrophicPct.toFixed(0)}%)</strong>
        </div>
        <div style="background: #fee; border-radius: 3px; height: 6px; overflow: hidden;">
          <div style="background: #dc2626; height: 100%; width: ${catastrophicPct}%; transition: width 0.3s ease;"></div>
        </div>
      </div>

      <div style="margin-bottom: 6px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
          <span>🟠 Heavy</span>
          <strong>${report.by_severity.heavy || 0} (${heavyPct.toFixed(0)}%)</strong>
        </div>
        <div style="background: #ffedd5; border-radius: 3px; height: 6px; overflow: hidden;">
          <div style="background: #ea580c; height: 100%; width: ${heavyPct}%; transition: width 0.3s ease;"></div>
        </div>
      </div>

      <div style="margin-bottom: 6px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
          <span>🟡 Moderate</span>
          <strong>${report.by_severity.moderate || 0} (${moderatePct.toFixed(0)}%)</strong>
        </div>
        <div style="background: #fef9c3; border-radius: 3px; height: 6px; overflow: hidden;">
          <div style="background: #eab308; height: 100%; width: ${moderatePct}%; transition: width 0.3s ease;"></div>
        </div>
      </div>

      <div style="margin-bottom: 6px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
          <span>🟢 Light</span>
          <strong>${report.by_severity.light || 0} (${lightPct.toFixed(0)}%)</strong>
        </div>
        <div style="background: #dcfce7; border-radius: 3px; height: 6px; overflow: hidden;">
          <div style="background: #22c55e; height: 100%; width: ${lightPct}%; transition: width 0.3s ease;"></div>
        </div>
      </div>

      <div style="margin-bottom: 0;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
          <span>🟢 Minimal</span>
          <strong>${report.by_severity.minimal || 0} (${minimalPct.toFixed(0)}%)</strong>
        </div>
        <div style="background: #dcfce7; border-radius: 3px; height: 6px; overflow: hidden;">
          <div style="background: #10b981; height: 100%; width: ${minimalPct}%; transition: width 0.3s ease;"></div>
        </div>
      </div>
    </div>

    <div style="font-size: 11px; background: #e0f2fe; padding: 8px; border-radius: 4px;">
      <div>Average Damage: <strong>${report.average_damage_percentage.toFixed(1)}%</strong></div>
      <div>Recovery Time: <strong>${report.average_recovery_time_months} months</strong></div>
    </div>
  `;

  statsContent.innerHTML = damageHTML;
}

/**
 * Hide farmland damage report
 */
export function hideFarmlandDashboard(): void {
  const statsContainer = document.getElementById('farmland-stats');
  if (statsContainer) {
    statsContainer.style.display = 'none';
  }
}
