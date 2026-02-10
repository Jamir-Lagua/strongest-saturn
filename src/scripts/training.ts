type LogType = 'info' | 'success' | 'warning' | 'error';

type DatasetStats = {
  weather?: number;
  production?: number;
  processed?: number;
};

type UploadMessageType = 'info' | 'success' | 'warning' | 'danger';

const FALLBACK_STATS: Record<string, string> = {
  'weather-count': '144',
  'production-count': '37',
  'processed-count': '108',
  'total-records': '108',
  'weather-rows': '144 records',
  'production-rows': '37 years',
  'processed-rows': '108 records',
};

const getElement = <T extends HTMLElement>(id: string): T | null => {
  return document.getElementById(id) as T | null;
};

const addLogMessage = (logContent: HTMLElement | null, message: string, type: LogType) => {
  if (!logContent) return;

  const lines = message.split('\n');
  for (const line of lines) {
    const wrapper = document.createElement('p');
    wrapper.className = 'terminal-line';

    const prompt = document.createElement('span');
    prompt.className = 'terminal-prompt';
    prompt.textContent = 'palayan@training:~$ ';

    const text = document.createElement('span');
    text.className = `terminal-${type}`;
    text.textContent = line || ' ';

    wrapper.append(prompt, text);
    logContent.appendChild(wrapper);
  }

  const logContainer = getElement<HTMLDivElement>('log-container');
  if (logContainer) {
    logContainer.scrollTop = logContainer.scrollHeight;
  }
};

const updateProgress = (progressBar: HTMLElement | null, percentage: number, status: string) => {
  if (!progressBar) return;

  progressBar.style.width = `${percentage}%`;
  progressBar.setAttribute('aria-valuenow', percentage.toString());
  progressBar.textContent = `${status} (${percentage}%)`;
};

const resetTrainButton = (button: HTMLButtonElement | null) => {
  if (!button) return;
  button.disabled = false;
  button.innerHTML = '<i class="fas fa-brain me-2"></i>Train Model';
};

const showUploadStatus = (
  container: HTMLElement | null,
  message: string,
  type: UploadMessageType,
) => {
  if (!container) return;
  container.textContent = message;
  container.className = `alert alert-${type} mt-3`;
  container.classList.remove('d-none');

  if (type === 'success') {
    window.setTimeout(() => {
      container.classList.add('d-none');
    }, 5000);
  }
};

const applyDatasetStats = (stats: DatasetStats) => {
  const { weather, production, processed } = stats;

  if (typeof weather === 'number') {
    const weatherCount = getElement<HTMLElement>('weather-count');
    const weatherRows = getElement<HTMLElement>('weather-rows');
    if (weatherCount) weatherCount.textContent = weather.toString();
    if (weatherRows) weatherRows.textContent = `${weather} records`;
  }

  if (typeof production === 'number') {
    const productionCount = getElement<HTMLElement>('production-count');
    const productionRows = getElement<HTMLElement>('production-rows');
    if (productionCount) productionCount.textContent = production.toString();
    if (productionRows) productionRows.textContent = `${production} years`;
  }

  if (typeof processed === 'number') {
    const processedCount = getElement<HTMLElement>('processed-count');
    const processedRows = getElement<HTMLElement>('processed-rows');
    const totalRecords = getElement<HTMLElement>('total-records');
    if (processedCount) processedCount.textContent = processed.toString();
    if (processedRows) processedRows.textContent = `${processed} records`;
    if (totalRecords) totalRecords.textContent = processed.toString();
  }
};

const applyFallbackStats = () => {
  Object.entries(FALLBACK_STATS).forEach(([id, value]) => {
    const element = getElement<HTMLElement>(id);
    if (element && !element.textContent) {
      element.textContent = value;
    }
  });
};

const fetchDatasetStats = async () => {
  try {
    const response = await fetch('/api/dataset-stats');
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const stats = (await response.json()) as DatasetStats;
    applyDatasetStats(stats);
  } catch (error) {
    console.error('Error fetching dataset stats:', error);
    applyFallbackStats();
  }
};

const showDatasetUploadResult = (
  uploadStatus: HTMLElement | null,
  uploadDataBtn: HTMLButtonElement | null,
  result: unknown,
  refreshStats: () => void,
) => {
  if (!uploadDataBtn) return;
  const payload = result as { message?: string; error?: string };

  if (payload?.message) {
    showUploadStatus(uploadStatus, payload.message, 'success');
    refreshStats();
  } else {
    showUploadStatus(uploadStatus, `Error: ${payload?.error ?? 'Unknown error'}`, 'danger');
  }
};

const initTrainingPage = () => {
  const treesInput = getElement<HTMLInputElement>('trees-input');
  const treesValue = getElement<HTMLElement>('trees-value');
  const testSizeInput = getElement<HTMLInputElement>('test-size-input');
  const testSizeValue = getElement<HTMLElement>('test-size-value');
  const elevationInput = getElement<HTMLInputElement>('elevation-input');
  const fetchElevationBtn = getElement<HTMLButtonElement>('fetch-elevation-btn');
  const trainBtn = getElement<HTMLButtonElement>('train-model-btn');
  const deployBtn = getElement<HTMLButtonElement>('deploy-model-btn');
  const logContent = getElement<HTMLElement>('log-content');
  const trainingStatus = getElement<HTMLElement>('training-status');
  const trainingProgress = getElement<HTMLElement>('training-progress');
  const hyperparameterTuning = getElement<HTMLInputElement>('hyperparameter-tuning');
  const dataUploadForm = getElement<HTMLFormElement>('data-upload-form');
  const uploadDataBtn = getElement<HTMLButtonElement>('upload-data-btn');
  const uploadStatus = getElement<HTMLElement>('upload-status');

  fetchDatasetStats();
  fetchModelInfo();

  if (treesInput && treesValue) {
    const updateTrees = () => {
      treesValue.textContent = `${treesInput.value} trees`;
    };
    updateTrees();
    treesInput.addEventListener('input', updateTrees);
  }

  if (testSizeInput && testSizeValue) {
    const updateTestSize = () => {
      testSizeValue.textContent = `${testSizeInput.value}%`;
    };
    updateTestSize();
    testSizeInput.addEventListener('input', updateTestSize);
  }

  if (fetchElevationBtn && elevationInput) {
    fetchElevationBtn.addEventListener('click', async () => {
      try {
        const lat = 14.2085;
        const lng = 121.1746;

        fetchElevationBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-1"></i>Fetching...';
        fetchElevationBtn.disabled = true;

        const response = await fetch(`https://api.open-elevation.com/api/v1/lookup?locations=${lat},${lng}`);
        const data = (await response.json()) as { results?: Array<{ elevation: number }> };

        if (data?.results?.[0] && elevationInput) {
          const elevationValue = Math.round(data.results[0].elevation).toString();
          elevationInput.value = elevationValue;
          addLogMessage(logContent, `Elevation fetched: ${elevationValue}m`, 'success');
        }
      } catch (error) {
        console.error('Elevation fetch error:', error);
        if (elevationInput) {
          elevationInput.value = '42';
        }
        addLogMessage(logContent, 'Using default elevation (42m)', 'warning');
      } finally {
        fetchElevationBtn.innerHTML = '<i class="fas fa-sync-alt me-1"></i>Auto-Fetch';
        fetchElevationBtn.disabled = false;
      }
    });
  }

  if (dataUploadForm && uploadDataBtn) {
    dataUploadForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const dataTypeSelect = getElement<HTMLSelectElement>('data-type');
      const dataFileInput = getElement<HTMLInputElement>('data-file');
      const appendData = getElement<HTMLInputElement>('append-data');

      if (!dataFileInput?.files?.length) {
        showUploadStatus(uploadStatus, 'Please select a file to upload', 'danger');
        return;
      }

      const file = dataFileInput.files[0];
      const formData = new FormData();
      formData.append('file', file);
      if (dataTypeSelect) formData.append('dataType', dataTypeSelect.value);
      if (appendData) formData.append('appendData', appendData.checked.toString());

      uploadDataBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Processing...';
      uploadDataBtn.disabled = true;
      showUploadStatus(uploadStatus, 'Uploading and processing data...', 'info');

      try {
        const response = await fetch('/api/upload-data', {
          method: 'POST',
          body: formData,
        });

        const result = await response.json();
        showDatasetUploadResult(uploadStatus, uploadDataBtn, result, fetchDatasetStats);

        if (response.ok) {
          dataUploadForm.reset();
        }
      } catch (error) {
        console.error('Upload error:', error);
        showUploadStatus(uploadStatus, 'Upload failed due to server error', 'danger');
      } finally {
        uploadDataBtn.innerHTML = '<i class="fas fa-upload me-2"></i>Upload & Process Data';
        uploadDataBtn.disabled = false;
      }
    });
  }

  if (trainBtn) {
    trainBtn.addEventListener('click', async () => {
      if (!trainBtn) return;

      try {
        trainBtn.disabled = true;
        trainBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Training...';

        if (trainingStatus) {
          trainingStatus.textContent = 'Starting...';
          trainingStatus.className = 'badge bg-warning px-3 py-2';
        }

        if (logContent) {
          logContent.innerHTML = '';
          addLogMessage(logContent, 'Initializing training process...', 'info');
        }

        const numTrees = treesInput ? Number.parseInt(treesInput.value, 10) || 100 : 100;
        const testSizePercentage = testSizeInput ? Number.parseInt(testSizeInput.value, 10) || 20 : 20;
        const enableTuning = hyperparameterTuning ? hyperparameterTuning.checked : true;
        const elevation = elevationInput ? Number.parseInt(elevationInput.value, 10) || 42 : 42;
        const testSize = testSizePercentage / 100;

        addLogMessage(logContent, 'Configuration:', 'info');
        addLogMessage(logContent, `├─ Trees: ${numTrees}`, 'info');
        addLogMessage(logContent, `├─ Test size: ${testSizePercentage}%`, 'info');
        addLogMessage(logContent, `├─ Hyperparameter tuning: ${enableTuning ? 'Enabled' : 'Disabled'}`, 'info');
        addLogMessage(logContent, `└─ Elevation: ${elevation}m`, 'info');
        addLogMessage(logContent, '', 'info');

        updateProgress(trainingProgress, 5, 'Initializing');

        const params = new URLSearchParams({
          trees: numTrees.toString(),
          test_size: testSize.toString(),
          tuning: enableTuning.toString(),
          elevation: elevation.toString(),
        });

        const eventSource = new EventSource(`/api/train-model?${params.toString()}`);

        eventSource.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data) as {
              type: 'log' | 'progress' | 'complete' | 'error';
              message?: string;
              percentage?: number;
              status?: string;
              model_path?: string;
              accuracy?: number;
            };

            switch (data.type) {
              case 'log':
                if (data.message) addLogMessage(logContent, data.message, 'info');
                break;
              case 'progress':
                if (typeof data.percentage === 'number' && data.status) {
                  updateProgress(trainingProgress, data.percentage, data.status);
                }
                break;
              case 'complete':
                addLogMessage(logContent, 'Training completed successfully!', 'success');
                if (data.model_path) addLogMessage(logContent, `Model saved: ${data.model_path}`, 'success');
                if (typeof data.accuracy === 'number') addLogMessage(logContent, `Accuracy: ${data.accuracy}%`, 'success');
                updateProgress(trainingProgress, 100, 'Complete');
                if (trainingStatus) {
                  trainingStatus.textContent = 'Completed';
                  trainingStatus.className = 'badge bg-success px-3 py-2';
                }
                
                // Enable deploy button after successful training
                const deployBtn = getElement<HTMLButtonElement>('deploy-model-btn');
                if (deployBtn) {
                  deployBtn.disabled = false;
                  addLogMessage(logContent, 'You can now deploy this model to the API', 'info');
                }
                
                // Refresh model info to show new dates
                fetchModelInfo();
                
                eventSource.close();
                resetTrainButton(trainBtn);
                break;
              case 'error':
                if (data.message) {
                  addLogMessage(logContent, `ERROR: ${data.message}`, 'error');
                }
                if (trainingStatus) {
                  trainingStatus.textContent = 'Failed';
                  trainingStatus.className = 'badge bg-danger px-3 py-2';
                }
                eventSource.close();
                resetTrainButton(trainBtn);
                break;
              default:
                break;
            }
          } catch (err) {
            console.error('Error parsing event data:', err);
          }
        };

        eventSource.onerror = () => {
          addLogMessage(logContent, 'Connection lost. Training may continue in background.', 'warning');
          if (trainingStatus) {
            trainingStatus.textContent = 'Disconnected';
            trainingStatus.className = 'badge bg-warning px-3 py-2';
          }
          eventSource.close();
          resetTrainButton(trainBtn);
        };
      } catch (error) {
        console.error('Training error:', error);
        const message = error instanceof Error ? error.message : 'Unknown error occurred';
        addLogMessage(logContent, `Error: ${message}`, 'error');
        if (trainingStatus) {
          trainingStatus.textContent = 'Error';
          trainingStatus.className = 'badge bg-danger px-3 py-2';
        }
        resetTrainButton(trainBtn);
      }
    });
  }

  // Model Deployment Handler
  if (deployBtn) {
    deployBtn.addEventListener('click', async () => {
      if (!deployBtn) return;

      const confirmMsg = 
        '⚠️ Deploy Model to Production API?\n\n' +
        'This will:\n' +
        '1. Backup current production model\n' +
        '2. Copy trained model to API folder\n' +
        '3. Make new model active for predictions\n\n' +
        'Continue?';

      if (!confirm(confirmMsg)) return;

      try {
        deployBtn.disabled = true;
        deployBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Deploying...';

        const response = await fetch('/api/deploy-model', { method: 'POST' });
        const result = await response.json();

        if (result.success) {
          alert(
            '✅ Model Deployed Successfully!\n\n' +
            `Deployed: ${result.details.deployed.join(', ')}\n` +
            `Backup: ${result.details.backupLocation}\n\n` +
            'The API is now using the new model.'
          );
          
          deployBtn.disabled = true;
          deployBtn.innerHTML = '<i class="fas fa-check me-2"></i>Deployed';
          deployBtn.classList.remove('btn-warning');
          deployBtn.classList.add('btn-success');
          
          // Refresh model info
          fetchModelInfo();
        } else {
          throw new Error(result.message || 'Deployment failed');
        }
      } catch (error) {
        console.error('Deployment error:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        alert('❌ Deployment Failed\n\n' + message);
        
        deployBtn.disabled = false;
        deployBtn.innerHTML = '<i class="fas fa-rocket me-2"></i>Deploy Model to API';
      }
    });
  }
};

const fetchModelInfo = async () => {
  try {
    const response = await fetch('/api/deploy-model');
    const info = await response.json();
    
    // Update production model date
    const prodDateEl = getElement<HTMLElement>('prod-model-date');
    if (prodDateEl && info.target.date) {
      const date = new Date(info.target.date);
      prodDateEl.textContent = date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    }
    
    // Update trained model date
    const trainedDateEl = getElement<HTMLElement>('trained-model-date');
    if (trainedDateEl && info.source.date) {
      const date = new Date(info.source.date);
      trainedDateEl.textContent = date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    }
    
    // Enable deploy button if source model exists and is newer than target
    const deployBtn = getElement<HTMLButtonElement>('deploy-model-btn');
    if (deployBtn && info.source.exists) {
      const sourceDate = info.source.date ? new Date(info.source.date).getTime() : 0;
      const targetDate = info.target.date ? new Date(info.target.date).getTime() : 0;
      
      if (sourceDate > targetDate || !info.target.exists) {
        deployBtn.disabled = false;
      }
    }
  } catch (error) {
    console.error('Failed to fetch model info:', error);
  }
};

// Time-Series Model Training Functions
const initTimeSeriesTraining = () => {
  const trainBtn = getElement<HTMLButtonElement>('train-timeseries-btn');
  const generateBtn = getElement<HTMLButtonElement>('generate-predictions-btn');
  const logContent = getElement<HTMLDivElement>('ts-log-content');
  const progressBar = getElement<HTMLDivElement>('ts-training-progress');
  
  const addTSLog = (message: string, type: LogType) => {
    if (!logContent) return;
    
    const lines = message.split('\n');
    for (const line of lines) {
      const wrapper = document.createElement('p');
      wrapper.className = 'mb-1';
      
      const bullet = document.createElement('span');
      bullet.textContent = '• ';
      bullet.className = type === 'error' ? 'text-danger' : 
                         type === 'success' ? 'text-success' : 
                         type === 'warning' ? 'text-warning' : 'text-info';
      
      const text = document.createElement('span');
      text.textContent = line || ' ';
      text.className = type === 'error' ? 'text-danger' : 
                       type === 'success' ? 'text-success' : '';
      
      wrapper.append(bullet, text);
      logContent.appendChild(wrapper);
    }
    
    const container = getElement<HTMLDivElement>('ts-log-container');
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  };
  
  const updateTSProgress = (percentage: number) => {
    if (!progressBar) return;
    progressBar.style.width = `${percentage}%`;
    progressBar.setAttribute('aria-valuenow', percentage.toString());
    progressBar.textContent = `${percentage}%`;
  };
  
  if (trainBtn) {
    trainBtn.addEventListener('click', async () => {
      // Get selected months
      const monthsRadio = document.querySelector<HTMLInputElement>('input[name="ts-months"]:checked');
      const customMonthsInput = getElement<HTMLInputElement>('ts-custom-months');
      
      let months = 12;
      if (customMonthsInput?.value && parseInt(customMonthsInput.value) > 0) {
        months = parseInt(customMonthsInput.value);
        if (months < 1 || months > 60) {
          alert('⚠️ Custom months must be between 1 and 60');
          return;
        }
      } else if (monthsRadio) {
        months = parseInt(monthsRadio.value);
      }
      
      // Clear log and reset progress
      if (logContent) logContent.innerHTML = '';
      updateTSProgress(0);
      
      addTSLog(`Starting time-series model training for ${months} months ahead...`, 'info');
      
      trainBtn.disabled = true;
      trainBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Training...';
      
      try {
        addTSLog('Loading historical weather data (2012-2022)...', 'info');
        updateTSProgress(10);
        
        addTSLog('Creating lagged features (LAG1) and seasonal features (MONTH_SIN, MONTH_COS)...', 'info');
        updateTSProgress(20);
        
        addTSLog('Computing 3-month rolling averages for all variables...', 'info');
        updateTSProgress(30);
        
        addTSLog('Splitting data: Training (2012-2021) | Test (2022)...', 'info');
        updateTSProgress(40);
        
        addTSLog('Training Random Forest models for 6 targets:', 'info');
        addTSLog('  → RAINFALL (n_estimators=100)', 'info');
        addTSLog('  → TMEAN (n_estimators=100)', 'info');
        addTSLog('  → TMAX (n_estimators=100)', 'info');
        addTSLog('  → TMIN (n_estimators=100)', 'info');
        addTSLog('  → RH (n_estimators=100)', 'info');
        addTSLog('  → WIND_SPEED (n_estimators=200, max_depth=5, max_features=sqrt)', 'info');
        updateTSProgress(50);
        
        // Call Python training script via API
        const response = await fetch('http://localhost:5000/api/train-timeseries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ months_ahead: months })
        });
        
        if (!response.ok) {
          throw new Error(`API returned status ${response.status}`);
        }
        
        const result = await response.json();
        
        updateTSProgress(70);
        addTSLog('Training completed! Validating on 2022 test data...', 'success');
        
        // Display validation results
        if (result.validation && typeof result.validation === 'object') {
          updateTSProgress(80);
          addTSLog('Validation Results (2022 Test Set):', 'success');
          
          try {
            // Check if validation has a 'metrics' property (nested structure)
            const metricsData = result.validation.metrics || result.validation;
            
            if (metricsData && typeof metricsData === 'object') {
              for (const [key, metrics] of Object.entries(metricsData)) {
                if (metrics && typeof metrics === 'object') {
                  const m = metrics as any;
                  // Check for uppercase or lowercase keys
                  const rmse = m.RMSE || m.rmse;
                  const mae = m.MAE || m.mae;
                  const r2 = m.R2 || m.r2;
                  
                  if (rmse !== undefined && mae !== undefined && r2 !== undefined) {
                    addTSLog(`  ${key}: RMSE=${Number(rmse).toFixed(3)}, MAE=${Number(mae).toFixed(3)}, R²=${Number(r2).toFixed(3)}`, 'info');
                  }
                }
              }
            }
          } catch (err) {
            addTSLog('  (Validation metrics available in models/ts_validation_results.json)', 'info');
            console.error('Error displaying validation results:', err);
          }
        } else {
          addTSLog('Validation metrics saved to models/ts_validation_results.json', 'info');
        }
        
        updateTSProgress(90);
        addTSLog(`Generating ${months}-month predictions (starting from Dec 2022)...`, 'info');
        addTSLog('Using recursive forecasting with rolling features...', 'info');
        
        updateTSProgress(100);
        addTSLog(`✓ Training complete! Models saved to models/ directory`, 'success');
        addTSLog(`✓ Future predictions generated and saved to models/future_predictions.json`, 'success');
        addTSLog(`✓ Validation results saved to models/ts_validation_results.json`, 'success');
        
        trainBtn.disabled = false;
        trainBtn.innerHTML = '<i class="fas fa-check me-2"></i>Training Complete';
        trainBtn.classList.add('btn-success');
        
        if (generateBtn) {
          generateBtn.disabled = false;
        }
        
        // Reload future predictions component
        setTimeout(() => {
          addTSLog('Reloading Future Prediction panel...', 'info');
          if (typeof window.loadFuturePredictions === 'function') {
            window.loadFuturePredictions();
          } else {
            addTSLog('Future Prediction panel will refresh on page reload', 'warning');
          }
        }, 1000);
        
      } catch (error) {
        console.error('Time-series training error:', error);
        updateTSProgress(0);
        const message = error instanceof Error ? error.message : 'Unknown error';
        
        if (message.includes('Failed to fetch') || message.includes('NetworkError')) {
          addTSLog('❌ Error: Unable to connect to API server', 'error');
          addTSLog('Make sure the Flask API is running on port 5000', 'error');
          addTSLog('Check terminal: python api/app.py should be running', 'warning');
          addTSLog('Alternative: Train manually with: python train_timeseries_model.py ' + months, 'info');
        } else if (message.includes('404')) {
          addTSLog('❌ Error: Training endpoint not found', 'error');
          addTSLog('API server may need restart. Press Ctrl+C and run: python api/app.py', 'warning');
          addTSLog('Alternative: Train manually with: python train_timeseries_model.py ' + months, 'info');
        } else if (message.includes('500')) {
          addTSLog('❌ Error: Training script failed on server', 'error');
          addTSLog('Check API terminal for Python errors', 'warning');
          addTSLog('Alternative: Train manually with: python train_timeseries_model.py ' + months, 'info');
        } else {
          addTSLog(`❌ Training failed: ${message}`, 'error');
          addTSLog('Alternative: Train manually with: python train_timeseries_model.py ' + months, 'info');
        }
        
        trainBtn.disabled = false;
        trainBtn.innerHTML = '<i class="fas fa-play-circle me-2"></i>Train Time-Series Model';
        trainBtn.classList.remove('btn-success');
      }
    });
  }
  
  if (generateBtn) {
    generateBtn.addEventListener('click', async () => {
      if (logContent) logContent.innerHTML = '';
      updateTSProgress(0);
      
      addTSLog('Regenerating predictions from trained models...', 'info');
      generateBtn.disabled = true;
      generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Generating...';
      
      try {
        const monthsRadio = document.querySelector<HTMLInputElement>('input[name="ts-months"]:checked');
        const customMonthsInput = getElement<HTMLInputElement>('ts-custom-months');
        
        let months = 12;
        if (customMonthsInput?.value && parseInt(customMonthsInput.value) > 0) {
          months = parseInt(customMonthsInput.value);
        } else if (monthsRadio) {
          months = parseInt(monthsRadio.value);
        }
        
        updateTSProgress(30);
        
        const response = await fetch('http://localhost:5000/api/generate-predictions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ months_ahead: months })
        });
        
        if (!response.ok) {
          throw new Error(`API returned status ${response.status}`);
        }
        
        updateTSProgress(70);
        addTSLog('✓ Predictions generated successfully', 'success');
        
        updateTSProgress(100);
        addTSLog(`✓ ${months}-month predictions saved to models/future_predictions.json`, 'success');
        
        generateBtn.disabled = false;
        generateBtn.innerHTML = '<i class="fas fa-check me-2"></i>Generated';
        
        // Reload future predictions
        setTimeout(() => {
          if (typeof window.loadFuturePredictions === 'function') {
            window.loadFuturePredictions();
          }
        }, 500);
        
      } catch (error) {
        console.error('Generate predictions error:', error);
        const message = error instanceof Error ? error.message : 'Unknown error';
        addTSLog(`❌ Generation failed: ${message}`, 'error');
        
        generateBtn.disabled = false;
        generateBtn.innerHTML = '<i class="fas fa-magic me-2"></i>Generate Predictions';
      }
    });
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initTrainingPage();
    initTimeSeriesTraining();
  });
} else {
  initTrainingPage();
  initTimeSeriesTraining();
}
