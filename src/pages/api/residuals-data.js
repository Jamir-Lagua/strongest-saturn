import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    // Path to the main metrics file for predictions and residuals
    const metricsPath = path.join(process.cwd(), 'exports', 'model_metrics.json');
    
    // Check if metrics file exists
    if (!fs.existsSync(metricsPath)) {
      return new Response(JSON.stringify({
        predictions: [],
        actuals: [],
        residuals: [],
        status: 'no_data',
        message: 'No residuals data available. Run model evaluation first.'
      }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    }

    // Read and parse metrics file
    const metricsData = JSON.parse(fs.readFileSync(metricsPath, 'utf8'));
    
    // Extract prediction data
    const predictions = metricsData.predictions || [];
    const actuals = metricsData.actuals || [];
    const residuals = metricsData.residuals || [];
    
    // Ensure all arrays have the same length
    const minLength = Math.min(predictions.length, actuals.length, residuals.length);
    
    const response = {
      predictions: predictions.slice(0, minLength),
      actuals: actuals.slice(0, minLength),
      residuals: residuals.slice(0, minLength),
      status: 'success',
      count: minLength,
      timestamp: metricsData.timestamp || new Date().toISOString()
    };

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    });

  } catch (error) {
    console.error('Error reading residuals data:', error);
    
    return new Response(JSON.stringify({
      error: 'Failed to load residuals data',
      message: error.message,
      status: 'error',
      predictions: [],
      actuals: [],
      residuals: []
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
}