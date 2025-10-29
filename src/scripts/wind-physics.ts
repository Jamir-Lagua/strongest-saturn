/**
 * Wind Physics Engine for Typhoon Simulator
 * ==========================================
 * 
 * Implements realistic meteorological wind calculations using the Rankine vortex model.
 * - Asymmetric wind patterns (stronger on right side of path)
 * - Distance-based wind decay (exponential outside core)
 * - Coriolis-like effects
 * - Directional wind vectors
 */

/**
 * Wind data at a specific point
 */
interface WindData {
  speed: number;    // km/h
  direction: number; // degrees from north (0-360)
}

/**
 * Typhoon center coordinates and motion parameters
 */
interface TyphoonPosition {
  lat: number;
  lng: number;
  heading?: number;      // degrees (0-360), direction of movement
  forwardSpeed?: number; // km/h, speed of typhoon movement
}

/**
 * Wind Physics Engine - Calculates realistic wind patterns around typhoon
 */
class WindPhysicsEngine {
  /**
   * Calculate wind speed and direction at a specific point
   * 
   * Uses meteorological models:
   * 1. Rankine vortex for core wind structure
   * 2. Asymmetry for forward motion effects
   * 3. Directional inflow angle (Coriolis-like)
   * 
   * @param pointLat - Latitude of point to calculate wind for
   * @param pointLng - Longitude of point to calculate wind for
   * @param typhoonCenter - Center position of typhoon
   * @param maxWindSpeed - Maximum sustained wind speed (km/h)
   * 
   * @returns Wind speed and direction
   */
  calculateWindSpeed(
    pointLat: number,
    pointLng: number,
    typhoonCenter: TyphoonPosition,
    maxWindSpeed: number
  ): WindData {
    // 1. Calculate distance from typhoon center
    const distance = this.calculateDistance(
      pointLat, pointLng,
      typhoonCenter.lat, typhoonCenter.lng
    );

    // 2. Calculate angle/bearing to point
    const bearing = this.calculateBearing(
      typhoonCenter.lat, typhoonCenter.lng,
      pointLat, pointLng
    );

    // 3. Apply asymmetry from forward motion
    const typhoonHeading = typhoonCenter.heading || 0;
    const forwardSpeed = typhoonCenter.forwardSpeed || 0;
    const relativeAngle = bearing - typhoonHeading;
    const asymmetryFactor = 1 + (forwardSpeed / maxWindSpeed) * Math.sin(relativeAngle * Math.PI / 180);

    // 4. Calculate wind speed using Rankine vortex model
    const coreRadius = 30; // km - typical eye wall radius
    let windAtDistance: number;

    if (distance < coreRadius) {
      // Inside core: wind increases rapidly toward center
      windAtDistance = maxWindSpeed * (distance / coreRadius);
    } else {
      // Outside core: exponential decay
      const decayRate = 40; // km - decay distance
      windAtDistance = maxWindSpeed * Math.exp(-(distance - coreRadius) / decayRate);
    }

    // 5. Apply asymmetry factor
    const asymmetricWind = windAtDistance * asymmetryFactor;
    const finalWind = Math.max(0, asymmetricWind);

    // 6. Calculate wind direction (inflow angle ~25° toward center)
    // Wind spirals inward with angle based on latitude (Coriolis effect)
    const inflowAngle = 25; // degrees inward
    const coriolisEffect = (forwardSpeed / 10) * Math.sin(pointLat * Math.PI / 180);
    const windDirection = (bearing + inflowAngle + coriolisEffect) % 360;

    return {
      speed: Math.min(maxWindSpeed, finalWind),
      direction: windDirection < 0 ? windDirection + 360 : windDirection
    };
  }

  /**
   * Calculate great circle distance between two points (Haversine formula)
   * 
   * @param lat1 - Latitude of first point
   * @param lng1 - Longitude of first point
   * @param lat2 - Latitude of second point
   * @param lng2 - Longitude of second point
   * @returns Distance in kilometers
   */
  private calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth radius in kilometers

    // Convert to radians
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lng2 - lng1) * Math.PI / 180;

    // Haversine formula
    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  /**
   * Calculate bearing (direction) from point 1 to point 2
   * 
   * @param lat1 - Latitude of first point
   * @param lng1 - Longitude of first point
   * @param lat2 - Latitude of second point
   * @param lng2 - Longitude of second point
   * @returns Bearing in degrees (0-360, where 0 = North)
   */
  private calculateBearing(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δλ = (lng2 - lng1) * Math.PI / 180;

    const y = Math.sin(Δλ) * Math.cos(φ2);
    const x = Math.cos(φ1) * Math.sin(φ2) -
              Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

    const bearing = Math.atan2(y, x) * 180 / Math.PI;

    // Normalize to 0-360
    return (bearing + 360) % 360;
  }

  /**
   * Get wind color based on intensity (speed ratio)
   * Green -> Yellow -> Orange -> Red gradient
   * 
   * @param speed - Current wind speed
   * @param maxSpeed - Maximum/reference wind speed
   * @returns Hex color code
   */
  getWindColor(speed: number, maxSpeed: number): string {
    const intensity = Math.min(1, speed / maxSpeed);

    if (intensity < 0.25) return '#4ade80';  // Green
    if (intensity < 0.5) return '#fbbf24';   // Amber
    if (intensity < 0.75) return '#fb923c';  // Orange
    return '#ef4444';                        // Red
  }

  /**
   * Get wind speed category (for UI display)
   * 
   * @param speed - Wind speed in km/h
   * @returns Category name and severity
   */
  getWindCategory(speed: number): { category: string; severity: string } {
    if (speed < 63) return { category: 'Tropical Storm', severity: 'Low' };
    if (speed < 118) return { category: 'Typhoon', severity: 'Medium' };
    if (speed < 151) return { category: 'Severe Typhoon', severity: 'High' };
    return { category: 'Super Typhoon', severity: 'Extreme' };
  }
}

// Export singleton instance
export const windEngine = new WindPhysicsEngine();
export type { WindData, TyphoonPosition };
