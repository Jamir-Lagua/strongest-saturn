export const prerender = false;

// ML Model API endpoint for rice crop loss prediction
export async function POST({ request }) {
  try {
    const requestData = await request.json();
    
    // Extract all model inputs
    const rainfall = requestData.rainfall || 0;
    const temperature = requestData.temperature || 0;
    const humidity = requestData.humidity || 0;
    const season = requestData.season || 'dry';
    const tempRange = requestData.tempRange || 0;
    const heatStress = requestData.heatStress || 0;
    const droughtCond = requestData.droughtCond || 0;
    const elevation = requestData.elevation || 42;
    
    // Extract farm data if available
    const farmData = requestData.farm_data || null;
    const soilType = farmData?.soil_type || 'unknown';
    const ndviValue = farmData?.ndvi || 0.5;
    
    console.log("Prediction request:", { 
      rainfall, temperature, humidity, season,
      farm: farmData ? `${soilType} soil, NDVI: ${ndviValue}` : 'No farm selected'
    });
    
    // Calculate risk based on our Random Forest model logic
    // For now this is simulated, but you'll replace this with a real ML model call
    let risk = 0;
    
    // Feature importance-based calculation (simulating your model)
    // TMEAN (mean temperature): ~0.48 importance
    const tempEffect = calculateTemperatureEffect(temperature) * 0.48;
    
    // TMIN (minimum temperature): ~0.18 importance 
    // Using tempRange as proxy for min temp
    const tminEffect = calculateTminEffect(temperature, tempRange) * 0.18;
    
    // RAINFALL: ~0.17 importance
    const rainfallEffect = calculateRainfallEffect(rainfall, season) * 0.17;
    
    // TMAX (maximum temperature): ~0.13 importance
    // Using tempRange as proxy for max temp
    const tmaxEffect = calculateTmaxEffect(temperature, tempRange) * 0.13;
    
    // TEMP_RANGE: ~0.05 importance
    const tempRangeEffect = tempRange * 0.1 * 0.05;
    
    // RH (humidity): ~0.04 importance
    const humidityEffect = calculateHumidityEffect(humidity) * 0.04;
    
    // Apply feature importance weights
    risk = tempEffect + tminEffect + rainfallEffect + tmaxEffect + tempRangeEffect + humidityEffect;
    
    // Add farm-specific factors if available
    if (farmData) {
      // NDVI adjustment
      if (ndviValue < 0.4) {
        risk += 10; // Poor vegetation health
      } else if (ndviValue > 0.7) {
        risk -= 5;  // Good vegetation health
      }
      
      // Soil type adjustment
      if (soilType === 'clay' && rainfall > 300) {
        risk += 5; // Clay soil with heavy rain - drainage issues
      } else if (soilType === 'sandy_loam' && rainfall < 150) {
        risk += 8; // Sandy soil with low rainfall - water retention issues
      }
    }
    
    // Ensure risk stays within 0-100 range
    risk = Math.min(100, Math.max(0, risk));
    
    return new Response(
      JSON.stringify({
        risk,
        modelType: "random_forest",
        confidenceScore: 0.89,
        featuresUsed: [
          "rainfall", "temperature", "humidity", "season", 
          "tempRange", "ndvi", "soilType"
        ]
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json"
        }
      }
    );
  } catch (error) {
    console.error('Error in ML prediction:', error);
    return new Response(
      JSON.stringify({ 
        error: error.message,
        success: false 
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json"
        }
      }
    );
  }
}

// Helper functions for risk calculation based on features
function calculateTemperatureEffect(temp) {
  if (temp > 33) return 75; // Severe heat stress
  if (temp > 31) return 45; // Significant heat stress  
  if (temp > 29) return 25; // Mild heat stress
  if (temp > 26) return 5;  // Optimal range
  if (temp > 24) return 10; // Slightly too cool
  return 30; // Too cool for optimal growth
}

function calculateTminEffect(avgTemp, tempRange) {
  // Estimate minimum temperature
  const minTemp = avgTemp - (tempRange / 2);
  if (minTemp < 19) return 60; // Too cold for rice
  if (minTemp < 21) return 30; // Cold stress
  return 10; // Acceptable minimum temperature
}

function calculateRainfallEffect(rainfall, season) {
  if (rainfall < 50) return 95;  // Severe drought
  if (rainfall < 100) return 70; // Moderate drought
  if (rainfall < 150) return 40; // Mild drought
  
  if (rainfall > 600) return 85; // Severe flooding
  if (rainfall > 450) return 60; // Significant flooding risk
  if (rainfall > 350) return 40; // High rainfall
  
  // Optimal range depends on season
  if (season === 'wet') {
    return rainfall > 250 ? 15 : 25; // Wet season needs more water
  } else {
    return rainfall > 200 ? 25 : 15; // Dry season is optimal with less water
  }
}

function calculateTmaxEffect(avgTemp, tempRange) {
  // Estimate maximum temperature
  const maxTemp = avgTemp + (tempRange / 2);
  if (maxTemp > 38) return 85; // Extreme heat
  if (maxTemp > 35) return 60; // High heat stress
  if (maxTemp > 32) return 35; // Moderate heat stress
  return 10; // Acceptable maximum temperature
}

function calculateHumidityEffect(humidity) {
  if (humidity > 90) return 70; // Very high - disease risk
  if (humidity > 85) return 50; // High - moderate disease risk
  if (humidity < 60) return 40; // Too dry
  if (humidity < 65) return 25; // Slightly dry
  return 10; // Optimal humidity range
}