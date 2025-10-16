import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    // Check for model files
    const modelPath = path.join(process.cwd(), 'models', 'palayan_rf_model.pkl');
    const scalerPath = path.join(process.cwd(), 'models', 'palayan_scaler.pkl');
    const metricsPath = path.join(process.cwd(), 'exports', 'model_metrics.json');
    const dataPath = path.join(process.cwd(), 'data', 'processed_rice_data.csv');
    
    // Check file existence
    const modelExists = fs.existsSync(modelPath);
    const scalerExists = fs.existsSync(scalerPath);
    const metricsExists = fs.existsSync(metricsPath);
    const dataExists = fs.existsSync(dataPath);
    
    // Get file stats if they exist
    let modelInfo = null;
    let lastEvaluation = null;
    let dataInfo = null;
    
    if (modelExists) {
      const modelStats = fs.statSync(modelPath);
      const scalerStats = scalerExists ? fs.statSync(scalerPath) : null;
      
      modelInfo = {
        model_file: 'palayan_rf_model.pkl',
        scaler_file: scalerExists ? 'palayan_scaler.pkl' : null,
        model_size_mb: (modelStats.size / (1024 * 1024)).toFixed(2),
        scaler_size_mb: scalerStats ? (scalerStats.size / (1024 * 1024)).toFixed(2) : null,
        created_date: modelStats.birthtime.toISOString(),
        modified_date: modelStats.mtime.toISOString()
      };
    }
    
    if (metricsExists) {
      try {
        const metricsData = JSON.parse(fs.readFileSync(metricsPath, 'utf8'));
        lastEvaluation = {
          timestamp: metricsData.timestamp || null,
          rmse: metricsData.rmse || 0.0,
          r2_score: metricsData.r2_score || 0.0,
          accuracy_percentage: metricsData.accuracy_percentage || 0.0,
          n_samples: metricsData.n_samples || 0
        };
      } catch (parseError) {
        console.warn('Error parsing metrics file:', parseError);
      }
    }
    
    if (dataExists) {
      const dataStats = fs.statSync(dataPath);
      dataInfo = {
        file_name: 'processed_rice_data.csv',
        size_mb: (dataStats.size / (1024 * 1024)).toFixed(2),
        modified_date: dataStats.mtime.toISOString()
      };
    }
    
    // Determine model status
    let status = 'not_trained';
    let statusMessage = 'Model has not been trained yet.';
    
    if (modelExists && scalerExists) {
      if (metricsExists) {
        status = 'ready';
        statusMessage = 'Model is trained and evaluated. Ready for predictions.';
      } else {
        status = 'trained_not_evaluated';
        statusMessage = 'Model is trained but not evaluated. Run evaluation to get metrics.';
      }
    } else if (modelExists) {
      status = 'incomplete';
      statusMessage = 'Model file exists but scaler is missing. Retrain the model.';
    }
    
    const response = {
      status: status,
      message: statusMessage,
      model_info: modelInfo,
      last_evaluation: lastEvaluation,
      data_info: dataInfo,
      files_status: {
        model_exists: modelExists,
        scaler_exists: scalerExists,
        metrics_exists: metricsExists,
        data_exists: dataExists
      },
      api_status: 'success'
    };

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    });

  } catch (error) {
    console.error('Error reading model info:', error);
    
    return new Response(JSON.stringify({
      error: 'Failed to load model information',
      message: error.message,
      status: 'error',
      api_status: 'error'
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
}