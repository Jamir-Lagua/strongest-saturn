import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    // Path to the feature importance file
    const featureImportancePath = path.join(process.cwd(), 'exports', 'feature_importance.json');
    
    // Check if feature importance file exists
    if (!fs.existsSync(featureImportancePath)) {
      // Return default feature importance if file doesn't exist
      const defaultFeatures = [
        { feature: 'Temperature_C', importance: 0.0 },
        { feature: 'Rainfall_mm', importance: 0.0 },
        { feature: 'Humidity_percent', importance: 0.0 },
        { feature: 'WindSpeed_kmh', importance: 0.0 },
        { feature: 'SolarRadiation_MJm2', importance: 0.0 },
        { feature: 'Elevation_m', importance: 0.0 }
      ];
      
      return new Response(JSON.stringify({
        feature_importance: defaultFeatures,
        status: 'no_data',
        message: 'No feature importance data available. Train the model first.'
      }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    }

    // Read and parse feature importance file
    const featureData = JSON.parse(fs.readFileSync(featureImportancePath, 'utf8'));
    
    // Ensure it's an array
    const featureImportance = Array.isArray(featureData) ? featureData : [];
    
    // Format the response
    const response = {
      feature_importance: featureImportance,
      status: 'success',
      count: featureImportance.length
    };

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    });

  } catch (error) {
    console.error('Error reading feature importance:', error);
    
    return new Response(JSON.stringify({
      error: 'Failed to load feature importance data',
      message: error.message,
      status: 'error',
      feature_importance: []
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
}