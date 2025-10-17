import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    // Path to the metrics history file
    const historyPath = path.join(process.cwd(), 'exports', 'model_metrics_history.jsonl');
    
    // Check if history file exists
    if (!fs.existsSync(historyPath)) {
      return new Response(JSON.stringify({
        history: [],
        status: 'no_data',
        message: 'No evaluation history available.',
        count: 0
      }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    }

    // Read history file line by line (JSONL format)
    const historyContent = fs.readFileSync(historyPath, 'utf8');
    const lines = historyContent.trim().split('\n').filter(line => line.trim());
    
    const history = [];
    for (const line of lines) {
      try {
        const entry = JSON.parse(line);
        history.push({
          timestamp: entry.timestamp || new Date().toISOString(),
          rmse: entry.rmse || 0.0,
          mae: entry.mae || 0.0,
          r2_score: entry.r2_score || 0.0,
          accuracy_percentage: entry.accuracy_percentage || 0.0,
          n_samples: entry.n_samples || 0
        });
      } catch (parseError) {
        console.warn('Error parsing history line:', parseError);
        // Skip invalid lines
      }
    }

    // Sort by timestamp (most recent first)
    history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    // Limit to last 50 entries for performance
    const limitedHistory = history.slice(0, 50);
    
    const response = {
      history: limitedHistory,
      status: 'success',
      count: limitedHistory.length,
      total_entries: history.length
    };

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    });

  } catch (error) {
    console.error('Error reading performance history:', error);
    
    return new Response(JSON.stringify({
      error: 'Failed to load performance history',
      message: error.message,
      status: 'error',
      history: []
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
}