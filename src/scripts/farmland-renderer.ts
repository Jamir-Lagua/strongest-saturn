/**
 * Farmland Renderer - Enhanced Version
 * Visualize farmland data on map with damage assessment
 * Shows farm locations, vulnerability, asset values, and real-time damage
 */

// Declare Leaflet types
declare const L: any;

interface FarmlandFeature {
  type: 'Feature';
  geometry: {
    type: 'MultiPolygon' | 'Polygon';
    coordinates: number[][][];
  };
  properties: {
    farm_id: string;
    municipality: string;
    province: string;
    area_hectares: number;
    primary_crop: string;
    crop_variety?: string;
    crop_stage?: string;
    irrigation_type?: string;
    soil_type?: string;
    total_asset_value_php?: number;
    land_value_php_per_hectare?: number;
    vulnerability_index?: number;
    climate_vulnerability?: Record<string, number>;
    typhoon_damage_history?: Array<{
      event: string;
      damage_php: number;
      recovery_time_months: number;
      crop_loss_percentage: number;
    }>;
  };
}

interface FarmlandGeoJSON {
  type: 'FeatureCollection';
  features: FarmlandFeature[];
}

interface FarmlandDamageReport {
  totalFarmsAffected: number;
  totalAreaDamaged: number;
  estimatedLoss: number;
  byProvince: Record<string, { farms: number; area: number; loss: number }>;
  byCropType: Record<string, { farms: number; area: number; loss: number }>;
}

interface FarmMarkerData {
  id: string;
  marker: any;
  popup: any;
  asset_value: number;
  vulnerability: number;
  damage_percentage: number;
  economic_loss: number;
}

/**
 * Farmland Renderer - Displays and manages farmland layer
 */
class FarmlandRenderer {
  private farmlandData: FarmlandGeoJSON | null = null;
  private farmlandLayer: any = null;
  private isVisible: boolean = false;

  /**
   * Load Philippine farmlands from GeoJSON
   */
  loadPhilippineFarmlands(geojsonData: FarmlandGeoJSON, map: any): void {
    this.farmlandData = geojsonData;

    // Create GeoJSON layer with styling
    this.farmlandLayer = L.geoJSON(geojsonData, {
      style: (feature: any) => this.getFeatureStyle(feature),
      onEachFeature: (feature: any, layer: any) => this.onEachFeature(feature, layer)
    });

    // Don't add to map by default (controlled by toggle)
    this.isVisible = false;
  }

  /**
   * Get styling for a farmland feature
   */
  private getFeatureStyle(feature: any): any {
    const props = feature.properties;
    const color = this.getCropColor(props.primary_crop || 'rice');
    const vulnerability = (props.vulnerability_index || 50) / 100;

    // Opacity based on vulnerability (more vulnerable = darker)
    const opacity = 0.4 + (vulnerability * 0.3);

    return {
      color: color,
      weight: 1,
      opacity: opacity + 0.2, // Border opacity
      fillOpacity: opacity,
      fillColor: color
    };
  }

  /**
   * Bind popup to each farmland feature
   */
  private onEachFeature(feature: FarmlandFeature, layer: any): void {
    const props = feature.properties;

    // Build popup content
    const popupContent = `
      <div style="font-family: Arial, sans-serif; min-width: 250px;">
        <h5 style="margin: 0 0 8px 0; color: #1a202c;">
          ${props.municipality}, ${props.province}
        </h5>
        <table style="font-size: 12px; width: 100%;">
          <tr>
            <td><strong>Crop Type:</strong></td>
            <td>${this.formatCropType(props.primary_crop || 'Unknown')}</td>
          </tr>
          <tr>
            <td><strong>Area:</strong></td>
            <td>${props.area_hectares.toFixed(1)} hectares</td>
          </tr>
          <tr>
            <td><strong>Crop Stage:</strong></td>
            <td>${props.crop_stage || 'Unknown'}</td>
          </tr>
          <tr>
            <td><strong>Irrigation:</strong></td>
            <td>${props.irrigation_type || 'Unknown'}</td>
          </tr>
          <tr>
            <td><strong>Soil Type:</strong></td>
            <td>${props.soil_type || 'Unknown'}</td>
          </tr>
          <tr>
            <td><strong>Asset Value:</strong></td>
            <td>₱${(props.total_asset_value_php || 0).toLocaleString()}</td>
          </tr>
          <tr>
            <td><strong>Vulnerability:</strong></td>
            <td>${((props.vulnerability_index || 0)).toFixed(0)}%</td>
          </tr>
        </table>
      </div>
    `;

    layer.bindPopup(popupContent);
  }

  /**
   * Get color for crop type
   */
  private getCropColor(cropType: string): string {
    const colors: Record<string, string> = {
      'rice': '#10b981',        // Green
      'corn': '#f59e0b',        // Amber
      'coconut': '#a16207',     // Brown
      'sugarcane': '#7c3aed',   // Purple
      'vegetables': '#06b6d4',  // Cyan
      'citrus': '#f97316',      // Orange
      'fishing': '#0284c7',     // Blue
      'other': '#6b7280'        // Gray
    };
    return colors[cropType] || '#999999';
  }

  /**
   * Format crop type for display
   */
  private formatCropType(cropType: string): string {
    return cropType.charAt(0).toUpperCase() + cropType.slice(1).replace('_', ' ');
  }

  /**
   * Toggle farmland visibility on map
   */
  toggleVisibility(map: any): boolean {
    if (!this.farmlandLayer) {
      console.warn('Farmland layer not loaded');
      return false;
    }

    if (this.isVisible) {
      map.removeLayer(this.farmlandLayer);
      this.isVisible = false;
    } else {
      this.farmlandLayer.addTo(map);
      this.isVisible = true;
    }

    return this.isVisible;
  }

  /**
   * Get current visibility state
   */
  isVisibleOnMap(): boolean {
    return this.isVisible;
  }

  /**
   * Calculate damage to farmlands in typhoon path
   * 
   * @param typhoonPath - Array of typhoon positions over time
   * @param damageCalculator - Instance of DamageCalculator
   * @returns Damage report
   */
  calculateDamageToFarmlands(typhoonPath: any[], damageCalculator: any): FarmlandDamageReport {
    const report: FarmlandDamageReport = {
      totalFarmsAffected: 0,
      totalAreaDamaged: 0,
      estimatedLoss: 0,
      byProvince: {},
      byCropType: {}
    };

    if (!this.farmlandData) {
      return report;
    }

    // Iterate through each farmland feature
    this.farmlandData.features.forEach(feature => {
      const props = feature.properties;
      const damageZone = 100; // km - distance from typhoon path to check

      // Check if farm is in damage zone
      let maxDamage = 0;
      let typhoonAtMax = null;

      typhoonPath.forEach(position => {
        // Calculate distance from farm to typhoon position
        const distance = this.calculateDistance(
          props.municipality, // Using as placeholder - would use actual coords
          position.lat,
          position.lng
        );

        // If within damage zone, calculate damage
        if (distance < damageZone) {
          const damagePercent = Math.max(0, 1 - (distance / damageZone));
          if (damagePercent > maxDamage) {
            maxDamage = damagePercent;
            typhoonAtMax = position;
          }
        }
      });

      // If farm was in damage zone, calculate loss
      if (maxDamage > 0 && typhoonAtMax) {
        const cropValue = props.area_hectares * (props.total_asset_value_php || 300000);
        const estimatedLoss = cropValue * maxDamage;

        report.totalFarmsAffected++;
        report.totalAreaDamaged += props.area_hectares;
        report.estimatedLoss += estimatedLoss;

        // Add to province breakdown
        const province = props.province;
        if (!report.byProvince[province]) {
          report.byProvince[province] = { farms: 0, area: 0, loss: 0 };
        }
        report.byProvince[province].farms++;
        report.byProvince[province].area += props.area_hectares;
        report.byProvince[province].loss += estimatedLoss;

        // Add to crop type breakdown
        const cropType = props.primary_crop;
        if (!report.byCropType[cropType]) {
          report.byCropType[cropType] = { farms: 0, area: 0, loss: 0 };
        }
        report.byCropType[cropType].farms++;
        report.byCropType[cropType].area += props.area_hectares;
        report.byCropType[cropType].loss += estimatedLoss;
      }
    });

    return report;
  }

  /**
   * Placeholder for distance calculation (would use actual farm coordinates)
   * This is simplified for framework purposes
   */
  private calculateDistance(farmId: string, lat: number, lng: number): number {
    // TODO: Use actual farmland coordinates from GeoJSON geometry
    // This is a placeholder that returns distance based on farm ID
    return Math.random() * 150; // Placeholder
  }

  /**
   * Get summary statistics of loaded farmlands
   */
  getSummaryStats(): { totalFarms: number; totalArea: number; byProvince: Record<string, number> } {
    const stats = {
      totalFarms: 0,
      totalArea: 0,
      byProvince: {} as Record<string, number>
    };

    if (!this.farmlandData) {
      return stats;
    }

    this.farmlandData.features.forEach(feature => {
      stats.totalFarms++;
      stats.totalArea += feature.properties.area_hectares;

      const province = feature.properties.province;
      if (!stats.byProvince[province]) {
        stats.byProvince[province] = 0;
      }
      stats.byProvince[province] += feature.properties.area_hectares;
    });

    return stats;
  }
}

// Export singleton instance and types
export const farmlandRenderer = new FarmlandRenderer();
export type { FarmlandGeoJSON, FarmlandFeature, FarmlandDamageReport };
