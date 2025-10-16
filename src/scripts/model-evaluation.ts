// Chart.js types - we'll use 'any' since Chart.js is loaded via CDN
type Chart = any;
type ChartConfiguration = any;

interface MetricData {
  rmse: number;
  r2_score: number;
  mae: number;
  timestamp: string;
  accuracy?: number;
}

interface ModelInfo {
  model_type: string;
  training_date: string;
  feature_count: number;
  training_samples: number;
  status: string;
}

interface FeatureImportance {
  feature: string;
  importance: number;
}

interface EvaluationHistory {
  date: string;
  rmse: number;
  r2_score: number;
  mae: number;
  training_time: string;
}

let performanceChart: Chart | null = null;
let accuracyGauge: Chart | null = null;
let residualsChart: Chart | null = null;
let featuresChart: Chart | null = null;

const formatNumber = (value: number, decimals = 2): string => {
  if (typeof value !== 'number' || isNaN(value)) return '--';
  return value.toFixed(decimals);
};

const formatPercentage = (value: number): string => {
  if (typeof value !== 'number' || isNaN(value)) return '--';
  return `${(value * 100).toFixed(1)}%`;
};

const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return dateString;
  }
};

const getModelElement = <T extends HTMLElement>(id: string): T | null => {
  return document.getElementById(id) as T | null;
};

const updateMetricCards = (data: MetricData) => {
  const elements = {
    'current-accuracy': formatPercentage(data.accuracy || data.r2_score),
    'rmse-value': formatNumber(data.rmse, 3),
    'r2-value': formatPercentage(data.r2_score),
    'mae-value': formatNumber(data.mae, 3),
    'last-updated': formatDate(data.timestamp)
  };

  Object.entries(elements).forEach(([id, value]) => {
    const element = getModelElement<HTMLElement>(id);
    if (element) element.textContent = value;
  });
};

const updateModelInfo = (info: ModelInfo) => {
  const elements = {
    'model-type': info.model_type,
    'training-date': formatDate(info.training_date),
    'feature-count': info.feature_count.toString(),
    'training-samples': info.training_samples.toString()
  };

  Object.entries(elements).forEach(([id, value]) => {
    const element = getModelElement<HTMLElement>(id);
    if (element) element.textContent = value;
  });

  const statusElement = getModelElement<HTMLElement>('model-status');
  if (statusElement) {
    statusElement.textContent = info.status;
    statusElement.className = `badge ${info.status.toLowerCase() === 'active' ? 'bg-success' : 'bg-warning'}`;
  }
};

const updateAccuracyBreakdown = (data: MetricData) => {
  // Calculate accuracy categories based on R² score
  const r2 = data.r2_score || 0;
  let excellent = 0, good = 0, poor = 0;

  if (r2 >= 0.8) {
    excellent = 80 + (r2 - 0.8) * 100;
    good = 20 - (r2 - 0.8) * 100;
  } else if (r2 >= 0.6) {
    good = 60 + (r2 - 0.6) * 100;
    poor = 40 - (r2 - 0.6) * 100;
  } else {
    poor = Math.max(60, r2 * 100);
    good = Math.max(0, 40 - poor);
  }

  // Normalize to 100%
  const total = excellent + good + poor;
  if (total > 0) {
    excellent = (excellent / total) * 100;
    good = (good / total) * 100;
    poor = (poor / total) * 100;
  }

  const updates = [
    { id: 'excellent-bar', value: excellent, percent: 'excellent-percent' },
    { id: 'good-bar', value: good, percent: 'good-percent' },
    { id: 'poor-bar', value: poor, percent: 'poor-percent' }
  ];

  updates.forEach(({ id, value, percent }) => {
    const bar = getModelElement<HTMLElement>(id);
    const percentElement = getModelElement<HTMLElement>(percent);
    if (bar) bar.style.width = `${value}%`;
    if (percentElement) percentElement.textContent = `${value.toFixed(1)}%`;
  });
};

const createPerformanceChart = (data: MetricData[]) => {
  const canvas = getModelElement<HTMLCanvasElement>('performance-chart');
  if (!canvas) return;

  if (performanceChart) {
    performanceChart.destroy();
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const config: ChartConfiguration = {
    type: 'line',
    data: {
      labels: data.map(d => formatDate(d.timestamp)),
      datasets: [
        {
          label: 'RMSE',
          data: data.map(d => d.rmse),
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          yAxisID: 'y'
        },
        {
          label: 'R² Score',
          data: data.map(d => d.r2_score),
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          tension: 0.4,
          yAxisID: 'y1'
        },
        {
          label: 'MAE',
          data: data.map(d => d.mae),
          borderColor: '#f59e0b',
          backgroundColor: 'rgba(245, 158, 11, 0.1)',
          tension: 0.4,
          yAxisID: 'y'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      scales: {
        x: {
          display: true,
          title: {
            display: true,
            text: 'Evaluation Date'
          }
        },
        y: {
          type: 'linear',
          display: true,
          position: 'left',
          title: {
            display: true,
            text: 'RMSE / MAE'
          }
        },
        y1: {
          type: 'linear',
          display: true,
          position: 'right',
          title: {
            display: true,
            text: 'R² Score'
          },
          grid: {
            drawOnChartArea: false,
          },
        }
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          titleColor: '#ffffff',
          bodyColor: '#ffffff',
          borderColor: '#374151',
          borderWidth: 1
        }
      }
    }
  };

  performanceChart = new (window as any).Chart(ctx, config);
};

const createAccuracyGauge = (accuracy: number) => {
  const canvas = getModelElement<HTMLCanvasElement>('accuracy-gauge');
  if (!canvas) return;

  if (accuracyGauge) {
    accuracyGauge.destroy();
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const gaugeAccuracy = getModelElement<HTMLElement>('gauge-accuracy');
  if (gaugeAccuracy) {
    gaugeAccuracy.textContent = formatPercentage(accuracy);
  }

  const config: ChartConfiguration = {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [accuracy * 100, (1 - accuracy) * 100],
        backgroundColor: [
          accuracy >= 0.8 ? '#10b981' : accuracy >= 0.6 ? '#f59e0b' : '#ef4444',
          '#f3f4f6'
        ],
        borderWidth: 0,
        cutout: '70%'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          enabled: false
        }
      }
    }
  };

  accuracyGauge = new (window as any).Chart(ctx, config);
};

const createResidualsChart = (predictions: number[], actuals: number[]) => {
  const canvas = getModelElement<HTMLCanvasElement>('residuals-chart');
  if (!canvas) return;

  if (residualsChart) {
    residualsChart.destroy();
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const residuals = predictions.map((pred, i) => pred - actuals[i]);
  
  // Update residuals stats
  const meanResidual = residuals.reduce((a, b) => a + b, 0) / residuals.length;
  const stdResidual = Math.sqrt(residuals.reduce((sum, r) => sum + Math.pow(r - meanResidual, 2), 0) / residuals.length);
  const maxError = Math.max(...residuals.map(Math.abs));
  const minError = Math.min(...residuals.map(Math.abs));

  const statsElements = {
    'mean-residual': formatNumber(meanResidual, 4),
    'std-residual': formatNumber(stdResidual, 4),
    'max-error': formatNumber(maxError, 4),
    'min-error': formatNumber(minError, 4)
  };

  Object.entries(statsElements).forEach(([id, value]) => {
    const element = getModelElement<HTMLElement>(id);
    if (element) element.textContent = value;
  });

  const config: ChartConfiguration = {
    type: 'scatter',
    data: {
      datasets: [{
        label: 'Residuals',
        data: predictions.map((pred, i) => ({ x: pred, y: residuals[i] })),
        backgroundColor: 'rgba(59, 130, 246, 0.6)',
        borderColor: '#3b82f6',
        pointRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          title: {
            display: true,
            text: 'Predicted Values'
          }
        },
        y: {
          title: {
            display: true,
            text: 'Residuals'
          }
        }
      },
      plugins: {
        legend: {
          display: false
        }
      }
    }
  };

  residualsChart = new (window as any).Chart(ctx, config);
};

const createFeaturesChart = (features: FeatureImportance[]) => {
  const canvas = getModelElement<HTMLCanvasElement>('features-chart');
  if (!canvas) return;

  if (featuresChart) {
    featuresChart.destroy();
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Update feature rankings
  const rankingsContainer = getModelElement<HTMLElement>('feature-rankings');
  if (rankingsContainer) {
    rankingsContainer.innerHTML = features.slice(0, 5).map((feature, index) => `
      <div class="feature-rank-item">
        <div class="rank-number">${index + 1}</div>
        <div class="feature-name">${feature.feature}</div>
        <div class="feature-importance">${formatPercentage(feature.importance)}</div>
      </div>
    `).join('');
  }

  const config: ChartConfiguration = {
    type: 'bar',
    data: {
      labels: features.map(f => f.feature),
      datasets: [{
        label: 'Importance',
        data: features.map(f => f.importance),
        backgroundColor: 'rgba(16, 185, 129, 0.8)',
        borderColor: '#10b981',
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      scales: {
        x: {
          title: {
            display: true,
            text: 'Importance Score'
          }
        }
      },
      plugins: {
        legend: {
          display: false
        }
      }
    }
  };

  featuresChart = new (window as any).Chart(ctx, config);
};

const populateHistoryTable = (history: EvaluationHistory[]) => {
  const tbody = getModelElement<HTMLTableSectionElement>('history-table');
  if (!tbody) return;

  tbody.innerHTML = history.map(record => `
    <tr>
      <td>${formatDate(record.date)}</td>
      <td>${formatNumber(record.rmse, 4)}</td>
      <td>${formatPercentage(record.r2_score)}</td>
      <td>${formatNumber(record.mae, 4)}</td>
      <td>${record.training_time}</td>
      <td>
        <button class="btn btn-sm btn-outline-primary" onclick="viewEvaluation('${record.date}')">
          <i class="fas fa-eye"></i>
        </button>
      </td>
    </tr>
  `).join('');
};

const fetchLatestMetrics = async (): Promise<MetricData | null> => {
  try {
    const response = await fetch('/api/model-metrics');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error fetching metrics:', error);
    return null;
  }
};

const fetchModelInfo = async (): Promise<ModelInfo | null> => {
  try {
    const response = await fetch('/api/model-info');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error fetching model info:', error);
    return null;
  }
};

const fetchPerformanceHistory = async (period = '7d'): Promise<MetricData[]> => {
  try {
    const response = await fetch(`/api/performance-history?period=${period}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error fetching performance history:', error);
    return [];
  }
};

const fetchFeatureImportance = async (): Promise<FeatureImportance[]> => {
  try {
    const response = await fetch('/api/feature-importance');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error fetching feature importance:', error);
    return [];
  }
};

const fetchEvaluationHistory = async (): Promise<EvaluationHistory[]> => {
  try {
    const response = await fetch('/api/evaluation-history');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error fetching evaluation history:', error);
    return [];
  }
};

const runNewEvaluation = async () => {
  const button = getModelElement<HTMLButtonElement>('run-evaluation');
  if (!button) return;

  try {
    button.disabled = true;
    button.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Running Evaluation...';

    console.log('Starting automatic model evaluation...');
    
    // Show progress notification
    const progressMsg = '⏳ Starting automatic evaluation...\n\nThis may take a few minutes. The Python script is now running in the background.';
    alert(progressMsg);
    
    const response = await fetch('/api/run-evaluation', { method: 'POST' });
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();
    console.log('Evaluation result:', result);
    
    if (result.success) {
      // Show success message with details
      const successLines = result.output?.split('\n').filter((line: string) => line.includes('✓') || line.includes('RMSE') || line.includes('Accuracy')) || [];
      const summaryOutput = successLines.slice(0, 8).join('\n') || 'Evaluation completed successfully!';
      
      const successMsg = `🎉 Automatic Evaluation Completed Successfully! 🎉\n\n` +
        `Key Results:\n${summaryOutput}\n\n` +
        `🔄 Dashboard will now refresh with the latest data...`;
      
      alert(successMsg);
      
      // Refresh all data after successful evaluation
      console.log('Refreshing dashboard data...');
      await initializePage();
      
      // Show final success
      setTimeout(() => {
        alert('✅ Dashboard refreshed! Your model metrics are now up to date.');
      }, 1000);
      
    } else {
      // Show error details but also provide manual fallback
      const errorDetails = result.details || result.stderr || 'No additional details available.';
      const errorMsg = `❌ Automatic evaluation encountered an issue:\n\n` +
        `Error: ${result.error}\n\n` +
        `Details: ${errorDetails}\n\n` +
        `Would you like to try the manual process instead?`;
      
      if (confirm(errorMsg)) {
        const instructionMsg = `🔧 Manual Evaluation Process:\n\n` +
          `1. Open PowerShell terminal\n` +
          `2. Navigate to: d:\\strong-saturn - Copy\n` +
          `3. Run: python evaluate_model_dashboard.py\n` +
          `4. Click "Refresh Dashboard" when done\n\n` +
          `Copy the command to clipboard?`;
        
        if (confirm(instructionMsg)) {
          try {
            await navigator.clipboard.writeText('python evaluate_model_dashboard.py');
            alert('✅ Command copied to clipboard!\n\nPaste it in your terminal in the project directory.');
          } catch (clipboardError) {
            alert('ℹ️ Please manually copy this command:\npython evaluate_model_dashboard.py');
          }
        }
      }
    }
    
  } catch (error: any) {
    console.error('Error running automatic evaluation:', error);
    
    let errorMessage = '⚠️ Automatic Evaluation Failed\n\n';
    
    if (error.message.includes('Failed to fetch')) {
      errorMessage += 'Network error - the server may be unavailable.\n\n';
    } else if (error.message.includes('404')) {
      errorMessage += 'Evaluation endpoint not found.\n\n';
    } else if (error.message.includes('Python not found')) {
      errorMessage += 'Python is not installed or not in PATH.\n\n';
    } else {
      errorMessage += `Error: ${error.message}\n\n`;
    }
    
    errorMessage += 'Would you like to try the manual process?';
    
    if (confirm(errorMessage)) {
      const manualMsg = `🔧 Manual Evaluation Process:\n\n` +
        `1. Open PowerShell terminal\n` +
        `2. Navigate to: d:\\strong-saturn - Copy\n` +
        `3. Run: python evaluate_model_dashboard.py\n` +
        `4. Click "Refresh Dashboard" when complete\n\n` +
        `Copy command to clipboard?`;
      
      if (confirm(manualMsg)) {
        try {
          await navigator.clipboard.writeText('python evaluate_model_dashboard.py');
          alert('✅ Command copied! Paste it in your terminal.');
        } catch {
          alert('Please copy: python evaluate_model_dashboard.py');
        }
      }
    }
  } finally {
    button.disabled = false;
    button.innerHTML = '<i class="fas fa-play me-2"></i>Run New Evaluation';
  }
};

const downloadReport = async () => {
  try {
    const response = await fetch('/api/evaluation-report');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `model-evaluation-report-${new Date().toISOString().split('T')[0]}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  } catch (error) {
    console.error('Error downloading report:', error);
    alert('Failed to download report. Please try again.');
  }
};

const initializePage = async () => {
  // Fetch latest metrics
  const metrics = await fetchLatestMetrics();
  if (metrics) {
    updateMetricCards(metrics);
    updateAccuracyBreakdown(metrics);
    createAccuracyGauge(metrics.r2_score);
  }

  // Fetch model info
  const modelInfo = await fetchModelInfo();
  if (modelInfo) {
    updateModelInfo(modelInfo);
  }

  // Fetch performance history
  const history = await fetchPerformanceHistory();
  if (history.length > 0) {
    createPerformanceChart(history);
  }

  // Fetch feature importance
  const features = await fetchFeatureImportance();
  if (features.length > 0) {
    createFeaturesChart(features);
  }

  // Fetch evaluation history
  const evalHistory = await fetchEvaluationHistory();
  if (evalHistory.length > 0) {
    populateHistoryTable(evalHistory);
  }

  // Generate sample residuals data (replace with actual API call)
  const samplePredictions = Array.from({ length: 50 }, () => Math.random() * 100);
  const sampleActuals = samplePredictions.map(p => p + (Math.random() - 0.5) * 20);
  createResidualsChart(samplePredictions, sampleActuals);
};

const setupEventListeners = () => {
  // Period selector buttons
  document.querySelectorAll('[data-period]').forEach(button => {
    button.addEventListener('click', async (e) => {
      const target = e.target as HTMLButtonElement;
      const period = target.dataset.period;
      if (!period) return;

      // Update active button
      document.querySelectorAll('[data-period]').forEach(btn => btn.classList.remove('active'));
      target.classList.add('active');

      // Fetch and update chart
      const history = await fetchPerformanceHistory(period);
      if (history.length > 0) {
        createPerformanceChart(history);
      }
    });
  });

  // Refresh charts button
  const refreshButton = getModelElement<HTMLButtonElement>('refresh-charts');
  if (refreshButton) {
    refreshButton.addEventListener('click', initializePage);
  }

  // Refresh dashboard button
  const refreshDashboardButton = getModelElement<HTMLButtonElement>('refresh-dashboard');
  if (refreshDashboardButton) {
    refreshDashboardButton.addEventListener('click', async () => {
      const button = refreshDashboardButton;
      const originalText = button.innerHTML;
      
      try {
        button.disabled = true;
        button.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Refreshing...';
        
        await initializePage();
        
        alert('✅ Dashboard refreshed successfully!\n\nAll metrics and charts have been updated with the latest data.');
      } catch (error) {
        console.error('Error refreshing dashboard:', error);
        alert('❌ Error refreshing dashboard. Please try again.');
      } finally {
        button.disabled = false;
        button.innerHTML = originalText;
      }
    });
  }

  // Run evaluation button
  const runEvalButton = getModelElement<HTMLButtonElement>('run-evaluation');
  if (runEvalButton) {
    runEvalButton.addEventListener('click', runNewEvaluation);
  }

  // Download report button
  const downloadButton = getModelElement<HTMLButtonElement>('download-report');
  if (downloadButton) {
    downloadButton.addEventListener('click', downloadReport);
  }
};

// Global function for viewing specific evaluation (called from table)
(window as any).viewEvaluation = (date: string) => {
  console.log('Viewing evaluation for:', date);
  // Implement detailed evaluation view
};

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    initializePage();
  });
} else {
  setupEventListeners();
  initializePage();
}
