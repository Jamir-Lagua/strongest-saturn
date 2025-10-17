import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    // Path to the metrics file
    const metricsPath = path.join(process.cwd(), 'exports', 'model_metrics.json');
    
    // Check if metrics file exists
    if (!fs.existsSync(metricsPath)) {
      // Return default metrics if file doesn't exist
      return new Response(JSON.stringify({
        rmse: 0.0,
        mae: 0.0,
        r2_score: 0.0,
        accuracy_percentage: 0.0,
        mape: 0.0,
        n_samples: 0,
        feature_count: 0,
        timestamp: new Date().toISOString(),
        status: 'no_data',
        message: 'No metrics available. Train the model first.'
      }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    }

    // Read and parse metrics file
    const metricsData = JSON.parse(fs.readFileSync(metricsPath, 'utf8'));
    
    // Format the response
    const response = {
      rmse: metricsData.rmse || 0.0,
      mae: metricsData.mae || 0.0,
      r2_score: metricsData.r2_score || 0.0,
      accuracy_percentage: metricsData.accuracy_percentage || 0.0,
      mape: metricsData.mape || 0.0,
      n_samples: metricsData.n_samples || 0,
      feature_count: metricsData.feature_count || 0,
      mean_residual: metricsData.mean_residual || 0.0,
      std_residual: metricsData.std_residual || 0.0,
      max_error: metricsData.max_error || 0.0,
      min_error: metricsData.min_error || 0.0,
      timestamp: metricsData.timestamp || new Date().toISOString(),
      status: 'success'
    };

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    });

  } catch (error) {
    console.error('Error reading model metrics:', error);
    
    return new Response(JSON.stringify({
      error: 'Failed to load model metrics',
      message: error.message,
      status: 'error'
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
}