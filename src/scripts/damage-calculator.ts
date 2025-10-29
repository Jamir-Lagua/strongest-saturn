/**
 * Damage Calculator for Typhoon Simulator
 * =======================================
 * 
 * Calculates realistic multi-factor damage assessment:
 * - Wind damage (crop lodging, structural damage)
 * - Flood/water damage (submersion, soil saturation)
 * - Soil erosion (topsoil loss, nutrient depletion)
 * - Infrastructure damage (irrigation, roads)
 * - Equipment damage (machinery, storage)
 * - Recovery time estimation
 */

interface CropAsset {
  type: string;           // 'rice', 'corn', 'coconut', etc.
  stage: string;          // 'seedling', 'tillering', 'flowering', 'maturity'
  area_hectares: number;  // Total area in hectares
  value_per_hectare: number; // PHP per hectare
  soilType: string;       // 'clay', 'loam', 'sandy', 'silty'
}

interface InfrastructureAsset {
  value?: number;         // PHP - irrigation systems, roads, electrical lines
}

interface EquipmentAsset {
  value?: number;         // PHP - tractors, harvesters, pumps, storage
}

interface LivestockAsset {
  value?: number;         // PHP - animals
}

interface FarmAssets {
  crops: CropAsset;
  infrastructure: InfrastructureAsset;
  equipment: EquipmentAsset;
  livestock: LivestockAsset;
}

interface TyphoonData {
  windSpeed: number;      // km/h
  windDirection?: number; // degrees
  rainfall: number;       // mm
  rainfallIntensity?: number; // mm/hour
  elevation?: number;     // meters above sea level
}

interface DamageAssessment {
  windDamage: number;
  floodDamage: number;
  erosionDamage: number;
  infrastructureLoss: number;
  equipmentLoss: number;
  livestockLoss: number;
  totalLoss: number;
  damagePercent: number;
  recoveryDays: number;
  breakdown: {
    crops: number;
    infrastructure: number;
    equipment: number;
  };
}

/**
 * Damage Calculator - Multi-factor typhoon damage assessment
 */
class DamageCalculator {
  /**
   * Calculate total damage to all farm assets
   */
  calculateTotalDamage(
    assets: FarmAssets,
    typhoonData: TyphoonData
  ): DamageAssessment {
    const windDamage = this.calculateWindDamage(assets.crops, typhoonData);
    const floodDamage = this.calculateFloodDamage(assets.crops, typhoonData);
    const erosionDamage = this.calculateSoilErosion(assets.crops, typhoonData);
    const infrastructureLoss = this.assessInfrastructure(assets.infrastructure, typhoonData);
    const equipmentLoss = this.assessEquipment(assets.equipment, typhoonData);
    const livestockLoss = this.assessLivestock(assets.livestock, typhoonData);

    const cropDamage = windDamage + floodDamage + erosionDamage;
    const totalLoss = cropDamage + infrastructureLoss + equipmentLoss + livestockLoss;
    
    // Calculate damage percentage of total crop asset value
    const cropValue = assets.crops.area_hectares * assets.crops.value_per_hectare;
    const damagePercent = cropValue > 0 ? (cropDamage / cropValue) * 100 : 0;

    return {
      windDamage,
      floodDamage,
      erosionDamage,
      infrastructureLoss,
      equipmentLoss,
      livestockLoss,
      totalLoss,
      damagePercent: Math.min(100, damagePercent),
      recoveryDays: this.estimateRecoveryTime(windDamage, floodDamage, assets.crops.soilType),
      breakdown: {
        crops: cropDamage,
        infrastructure: infrastructureLoss,
        equipment: equipmentLoss
      }
    };
  }

  /**
   * Calculate wind damage to crops
   * 
   * Wind damage depends on:
   * - Wind speed (exponential - damage increases rapidly above 150 km/h)
   * - Crop growth stage (vulnerable stages: boot, flowering)
   * - Soil type (sandy soils provide less anchorage)
   * - Duration of extreme winds
   */
  private calculateWindDamage(crop: CropAsset, typhoonData: TyphoonData): number {
    const baseValue = crop.area_hectares * crop.value_per_hectare;

    // Stage vulnerability factor (0-1, higher = more vulnerable)
    const stageVulnerability = this.getCropStageVulnerability(crop.stage);

    // Soil anchoring strength (0-1, higher = more resistant)
    const soilStrength = this.getSoilAnchoringStrength(crop.soilType);

    // Wind damage formula
    // At 150 km/h: ~25% damage
    // At 200 km/h: ~60% damage
    // At 250+ km/h: ~95% damage
    const windDamageMultiplier = Math.min(1, (typhoonData.windSpeed / 100) ** 1.8 / 3);

    // Combine factors
    const finalDamagePercent = windDamageMultiplier * stageVulnerability / (soilStrength + 0.5);

    return baseValue * Math.min(1, finalDamagePercent);
  }

  /**
   * Calculate flood/water damage to crops
   * 
   * Flood damage depends on:
   * - Rainfall amount and intensity
   * - Soil drainage capacity
   * - Standing water depth
   * - Crop growth stage (seedlings most vulnerable)
   * - Elevation (lower areas flood more)
   */
  private calculateFloodDamage(crop: CropAsset, typhoonData: TyphoonData): number {
    const baseValue = crop.area_hectares * crop.value_per_hectare;

    // Estimate rainfall intensity (assume distributed over 12 hours if not provided)
    const rainfallIntensity = typhoonData.rainfallIntensity || (typhoonData.rainfall / 12);

    // Get soil drainage capacity (mm/day)
    const drainageCapacity = this.getDrainageCapacity(crop.soilType);

    // Estimate standing water depth after 24 hours
    // Standing water = rainfall - (drainage capacity × 1 day)
    const standingWater = Math.max(0, (rainfallIntensity * 24) - drainageCapacity);

    // Flooding threshold for rice: ~30cm (300mm) for short periods
    // Beyond 30cm: damage increases
    const floodingThreshold = 300; // mm
    const floodDamagePercent = Math.min(1, Math.max(0, (standingWater - floodingThreshold) / 500));

    // Crop stage factor (seedlings very vulnerable, mature fairly resistant)
    const stageFactor = this.getFloodStageFactor(crop.stage);

    // Elevation factor (elevation penalty: -50m = +10% damage)
    const elevationFactor = 1 + ((100 - (typhoonData.elevation || 0)) / 500);

    return baseValue * floodDamagePercent * stageFactor * elevationFactor;
  }

  /**
   * Calculate soil erosion damage
   * 
   * Erosion damage depends on:
   * - Wind erosion (strong winds blow away topsoil)
   * - Water erosion (heavy rain causes runoff)
   * - Soil type (sandy soils most erodible)
   * - Vegetation cover (crops help protect soil)
   * 
   * Note: Erosion damage is long-term, only ~5% of loss counted immediately
   */
  private calculateSoilErosion(crop: CropAsset, typhoonData: TyphoonData): number {
    const baseValue = crop.area_hectares * crop.value_per_hectare;

    // Erosion index (combination of wind and rainfall)
    const windErosion = (typhoonData.windSpeed / 100) * 0.3; // 0-0.3
    const rainfallErosion = Math.min(0.5, typhoonData.rainfall / 500); // 0-0.5
    const totalErosion = windErosion + rainfallErosion;

    // Soil erodibility factor (sandy = 0.9, clay = 0.3)
    const erodibility = this.getSoilErodibility(crop.soilType);

    // Immediate loss is only 5% of potential erosion
    // Rest is long-term (recovery takes years)
    const immediateLoss = baseValue * totalErosion * erodibility * 0.05;

    return immediateLoss;
  }

  /**
   * Assess infrastructure damage
   * - Irrigation canals and systems
   * - Access roads and bridges
   * - Electrical lines
   * - Storage facilities
   */
  private assessInfrastructure(infrastructure: InfrastructureAsset, typhoonData: TyphoonData): number {
    const infrastructureValue = infrastructure.value || 0;

    // Infrastructure more vulnerable to high winds
    // At 150 km/h: ~30% damage
    // At 200 km/h: ~70% damage
    const damageMultiplier = Math.min(1, (typhoonData.windSpeed / 100) ** 2 / 2.5);

    return infrastructureValue * damageMultiplier;
  }

  /**
   * Assess equipment damage
   * - Tractors and machinery
   * - Harvesters and tools
   * - Pumps and electrical equipment
   * - Storage containers
   */
  private assessEquipment(equipment: EquipmentAsset, typhoonData: TyphoonData): number {
    const equipmentValue = equipment.value || 0;

    // Equipment somewhat more vulnerable than crops
    const damageMultiplier = Math.min(1, (typhoonData.windSpeed / 100) ** 2 / 3);

    return equipmentValue * damageMultiplier;
  }

  /**
   * Assess livestock damage (if applicable)
   */
  private assessLivestock(livestock: LivestockAsset, typhoonData: TyphoonData): number {
    const livestockValue = livestock.value || 0;

    // Livestock can seek shelter; assume 10-40% loss in extreme winds
    const mortalityRate = Math.min(0.4, typhoonData.windSpeed / 500);

    return livestockValue * mortalityRate;
  }

  /**
   * Estimate recovery time in days
   * - Crop recovery: 60-120 days for replanting
   * - Flood recovery: 40-90 days (soil needs drying)
   * - Soil erosion: 1-3 years (but only long-term)
   */
  private estimateRecoveryTime(windDamage: number, floodDamage: number, soilType: string): number {
    let recoveryDays = 0;

    if (windDamage > 0) {
      // Crop recovery: scale from 30-90 days based on damage severity
      const windRecovery = 30 + (windDamage / 10000) * 60;
      recoveryDays = Math.max(recoveryDays, windRecovery);
    }

    if (floodDamage > 0) {
      // Flood recovery: scale from 20-60 days
      const floodRecovery = 20 + (floodDamage / 10000) * 40;
      recoveryDays = Math.max(recoveryDays, floodRecovery);
    }

    // Sandy soils recover slower from erosion
    if (soilType === 'sandy') {
      recoveryDays += 15; // Additional recovery time
    }

    return Math.ceil(recoveryDays);
  }

  // ============================================
  // VULNERABILITY & RESISTANCE FACTORS
  // ============================================

  /**
   * Crop stage vulnerability (0-1)
   * Different growth stages have different susceptibilities
   */
  private getCropStageVulnerability(stage: string): number {
    const vulnerabilities: Record<string, number> = {
      'seedling': 0.9,        // Very vulnerable - can be completely uprooted
      'tillering': 0.7,       // Moderately vulnerable
      'boot': 0.8,            // Vulnerable - critical stage
      'flowering': 0.6,       // Less vulnerable but critical for yield
      'grain_filling': 0.5,   // Fairly resistant
      'maturity': 0.3         // Most resistant - can tolerate high winds
    };
    return vulnerabilities[stage] || 0.5;
  }

  /**
   * Flood damage stage factor (0-1)
   * How susceptible crop is to water damage at different stages
   */
  private getFloodStageFactor(stage: string): number {
    const factors: Record<string, number> = {
      'seedling': 1.5,        // Very vulnerable - die easily in water
      'tillering': 1.2,       // Moderately vulnerable
      'boot': 1.0,            // Neutral
      'flowering': 0.8,       // Better tolerant
      'grain_filling': 0.6,   // Fairly tolerant
      'maturity': 0.4         // Most tolerant
    };
    return factors[stage] || 1.0;
  }

  /**
   * Soil anchoring strength (0-1)
   * How well soil holds crops in place (clay > loam > sandy)
   */
  private getSoilAnchoringStrength(soilType: string): number {
    const strengths: Record<string, number> = {
      'clay': 0.9,   // Excellent anchoring
      'loam': 0.7,   // Good anchoring
      'sandy': 0.4,  // Poor anchoring
      'silty': 0.6   // Moderate anchoring
    };
    return strengths[soilType] || 0.5;
  }

  /**
   * Soil drainage capacity (mm/day)
   * How quickly water drains through soil
   */
  private getDrainageCapacity(soilType: string): number {
    const drainage: Record<string, number> = {
      'clay': 5,      // Very poor drainage - water stays
      'loam': 15,     // Moderate drainage
      'sandy': 40,    // Excellent drainage
      'silty': 10     // Fair drainage
    };
    return drainage[soilType] || 15;
  }

  /**
   * Soil erodibility factor (0-1)
   * How easily soil erodes (higher = more erodible)
   */
  private getSoilErodibility(soilType: string): number {
    const erodibility: Record<string, number> = {
      'clay': 0.3,    // Fairly resistant
      'loam': 0.5,    // Moderate erodibility
      'sandy': 0.9,   // Highly erodible
      'silty': 0.7    // Erodible
    };
    return erodibility[soilType] || 0.5;
  }
}

// Export singleton instance
export const damageCalculator = new DamageCalculator();
export type { DamageAssessment, FarmAssets, CropAsset, TyphoonData };
