// Monte Carlo Simulation Module
document.addEventListener('DOMContentLoaded', () => {
    // Declare Chart to prevent TypeScript errors
    /** @type {any} */
    const Chart = window.Chart;
    
    // Set API endpoint - change this to your deployed API URL in production
    const API_ENDPOINT = 'http://localhost:5000/api/predict';
    
    // Monte Carlo Simulation with model-based predictions
    const simulationButton = document.getElementById('run-simulation');
    const resultsContainer = document.getElementById('simulation-results');

    if (simulationButton && resultsContainer) {
        simulationButton.addEventListener('click', async () => {
            resultsContainer.innerHTML = `
                <div class="text-center py-4">
                    <div class="spinner-border text-success" role="status"></div>
                    <p class="mt-3">Analyzing potential crop losses...</p>
                    <div class="progress mt-3">
                        <div id="prediction-progress" class="progress-bar progress-bar-striped progress-bar-animated bg-success" 
                             style="width: 10%"></div>
                    </div>
                    <p class="text-muted small mt-2" id="progress-message">Connecting to prediction model...</p>
                </div>
            `;
            
            try {
                // Update progress
                updateProgress(30, "Processing input parameters...");
                
                // Get user input values
                const rainfallInputEl = document.getElementById('rainfall-input');
                const tempInputEl = document.getElementById('temp-input');
                const humidityInputEl = document.getElementById('humidity-input');
                const seasonInputEl = document.getElementById('season-input');
                
                if (!rainfallInputEl || !tempInputEl || !humidityInputEl || !seasonInputEl) {
                    throw new Error("Could not find input elements");
                }
                
                const rainfall = parseFloat(rainfallInputEl.value);
                const temperature = parseFloat(tempInputEl.value);
                const humidity = parseFloat(humidityInputEl.value);
                const season = seasonInputEl.value;
                
                // Current date for context
                const now = new Date();
                const currentMonth = now.getMonth() + 1; // 1-12
                
                // Prepare data for API
                const modelInputData = {
                    rainfall,
                    temperature,
                    humidity,
                    season,
                    month: currentMonth,
                    windSpeed: 1, // Default value
                    elevation: 42 // Default for Laguna
                };
                
                updateProgress(50, "Calling prediction model API...");
                
                // Call the API
                const response = await fetch(API_ENDPOINT, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(modelInputData)
                });
                
                if (!response.ok) {
                    throw new Error(`API Error: ${response.status} ${response.statusText}`);
                }
                
                updateProgress(70, "Processing prediction results...");
                
                // Parse API response
                const modelResult = await response.json();
                
                console.log("Model prediction result:", modelResult);
                
                // Get base risk from model prediction
                const baseLossRisk = modelResult.prediction;
                const riskVariability = modelResult.confidence_interval;
                const predictionMethod = modelResult.method;
                
                updateProgress(80, "Running Monte Carlo simulation...");
                
                // Run Monte Carlo simulation with the model's prediction
                const lossScenarios = [];
                const lossPercentages = [];
                
                for (let i = 0; i < 1000; i++) {
                    const randomFactor = generateNormalDistribution(0, riskVariability);
                    const lossPercentage = Math.min(100, Math.max(0, baseLossRisk + randomFactor));
                    lossPercentages.push(lossPercentage);
                }
                
                // Generate specific loss scenarios for display
                for (let i = 0; i < 5; i++) {
                    const randomFactor = generateNormalDistribution(0, riskVariability);
                    const lossPercentage = Math.min(100, Math.max(0, baseLossRisk + randomFactor));
                    const causes = generateLossCauses(
                        rainfall,
                        temperature,
                        humidity,
                        season
                    );
                    
                    lossScenarios.push({
                        lossPercentage,
                        causes,
                        hectares: Math.round(lossPercentage * 0.1 * 150) / 10, // Simulated hectares affected (150ha total)
                        economicImpact: Math.round(lossPercentage * 0.01 * 127442 * 18) // Monetary loss (₱18/kg)
                    });
                }
                
                updateProgress(90, "Calculating statistics...");
                
                // Calculate statistics
                const avgLoss = lossPercentages.reduce((sum, val) => sum + val, 0) / lossPercentages.length;
                const sortedLosses = [...lossPercentages].sort((a, b) => a - b);
                const medianLoss = sortedLosses[Math.floor(sortedLosses.length / 2)];
                const worstCase = sortedLosses[Math.floor(sortedLosses.length * 0.95)]; // 95th percentile
                const bestCase = sortedLosses[Math.floor(sortedLosses.length * 0.05)]; // 5th percentile
                
                // Generate risk level
                let riskLevel, riskColor;
                if (avgLoss < 10) {
                    riskLevel = "Low";
                    riskColor = "success";
                } else if (avgLoss < 25) {
                    riskLevel = "Moderate";
                    riskColor = "primary";
                } else if (avgLoss < 50) {
                    riskLevel = "High";
                    riskColor = "warning";
                } else {
                    riskLevel = "Severe";
                    riskColor = "danger";
                }
                
                updateProgress(100, "Generating results...");
                
                // Generate summary HTML
                let results = `
                    <div class="text-center mb-4">
                        <h5 class="mb-2">Current Risk Level: <span class="text-${riskColor}">${riskLevel}</span></h5>
                        <div class="display-4 fw-bold text-${riskColor}">${avgLoss.toFixed(1)}%</div>
                        <p class="text-muted">Average Expected Crop Loss</p>
                        <span class="badge bg-${predictionMethod === 'model-prediction' ? 'success' : 'warning'} mb-2">
                            ${predictionMethod === 'model-prediction' ? 'AI Model Prediction' : 'Rule-Based Prediction (Model Fallback)'}
                        </span>
                    </div>
                    
                    <div class="row text-center mb-4">
                        <div class="col">
                            <div class="h5">${bestCase.toFixed(1)}%</div>
                            <p class="text-muted small">Best Case</p>
                        </div>
                        <div class="col">
                            <div class="h5">${medianLoss.toFixed(1)}%</div>
                            <p class="text-muted small">Median Loss</p>
                        </div>
                        <div class="col">
                            <div class="h5">${worstCase.toFixed(1)}%</div>
                            <p class="text-muted small">Worst Case</p>
                        </div>
                    </div>
                    
                    <div class="mb-4">
                        <canvas id="lossDistributionChart" height="150"></canvas>
                    </div>
                    
                    <h6 class="mt-4">Economic Impact Assessment</h6>
                    <p class="small">Based on Laguna's average rice production value:</p>
                    <div class="alert alert-${riskColor} d-flex align-items-center" role="alert">
                        <i class="fas fa-exclamation-triangle me-2"></i>
                        <div>
                            Estimated annual loss: <strong>₱${Math.round(avgLoss * 0.01 * 127442 * 18).toLocaleString()}</strong>
                            <br><small>(${avgLoss.toFixed(1)}% of 127,442 MT at ₱18/kg)</small>
                        </div>
                    </div>
                    
                    <h6 class="mt-4">Input Parameters Used for Prediction</h6>
                    <div class="row small mb-3">
                        <div class="col-6">
                            <div class="d-flex justify-content-between">
                                <span>Rainfall:</span>
                                <strong>${rainfall} mm</strong>
                            </div>
                            <div class="d-flex justify-content-between">
                                <span>Temperature:</span>
                                <strong>${temperature}°C</strong>
                            </div>
                        </div>
                        <div class="col-6">
                            <div class="d-flex justify-content-between">
                                <span>Humidity:</span>
                                <strong>${humidity}%</strong>
                            </div>
                            <div class="d-flex justify-content-between">
                                <span>Season:</span>
                                <strong>${season === 'wet' ? 'Wet (Jun-Nov)' : 'Dry (Dec-May)'}</strong>
                            </div>
                        </div>
                    </div>
                    
                    <h6 class="mt-4">Potential Loss Scenarios</h6>
                `;
                
                // Add individual loss scenarios
                lossScenarios.forEach((scenario, index) => {
                    let scenarioRiskColor;
                    if (scenario.lossPercentage < 10) scenarioRiskColor = "success";
                    else if (scenario.lossPercentage < 25) scenarioRiskColor = "primary";
                    else if (scenario.lossPercentage < 50) scenarioRiskColor = "warning";
                    else scenarioRiskColor = "danger";
                    
                    results += `
                        <div class="card mb-2 border-${scenarioRiskColor}">
                            <div class="card-body py-2 px-3">
                                <div class="d-flex justify-content-between">
                                    <div>Scenario ${index + 1}:</div>
                                    <div><strong>${scenario.lossPercentage.toFixed(1)}%</strong> crop loss</div>
                                </div>
                                <div class="row mt-1">
                                    <div class="col-md-7 text-muted small">
                                        <span class="text-${scenarioRiskColor}">Causes:</span> ${scenario.causes.join(', ')}
                                    </div>
                                    <div class="col-md-5 text-muted small text-end">
                                        <div>~${scenario.hectares} hectares affected</div>
                                        <div>₱${scenario.economicImpact.toLocaleString()} est. loss</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    `;
                });
                
                // Add mitigation strategies based on risk factors
                results += `
                    <h6 class="mt-4">Recommended Mitigation Strategies</h6>
                    <ul class="list-group mb-3">
                `;
                
                if (rainfall > 400) {
                    results += `
                        <li class="list-group-item">
                            <i class="fas fa-tint text-primary me-2"></i>
                            <strong>Excessive Rainfall:</strong> Ensure proper drainage systems are maintained and consider raised bed planting
                        </li>
                    `;
                } else if (rainfall < 100) {
                    results += `
                        <li class="list-group-item">
                            <i class="fas fa-sun text-warning me-2"></i>
                            <strong>Drought Risk:</strong> Plan for supplementary irrigation and consider drought-resistant varieties
                        </li>
                    `;
                }
                
                if (temperature > 32) {
                    results += `
                        <li class="list-group-item">
                            <i class="fas fa-temperature-high text-danger me-2"></i>
                            <strong>Heat Stress:</strong> Apply water management techniques and consider heat-tolerant varieties
                        </li>
                    `;
                }
                
                if (season === 'wet') {
                    results += `
                        <li class="list-group-item">
                            <i class="fas fa-cloud-rain text-primary me-2"></i>
                            <strong>Typhoon Risk:</strong> Monitor weather forecasts regularly and prepare emergency harvesting plans
                        </li>
                    `;
                }
                
                // Add model info based on prediction method
                results += `
                    </ul>
                    
                    <div class="mt-4 pt-2 border-top">
                        <p class="small text-muted">
                            <i class="fas fa-info-circle me-1"></i>
                            ${predictionMethod === 'model-prediction' 
                                ? 'Prediction generated using Random Forest model trained on 12 years of Laguna climate and rice production data.' 
                                : 'Prediction generated using rule-based simulation (model unavailable). Deploy trained model to enable AI predictions.'}
                        </p>
                    </div>
                `;
                
                resultsContainer.innerHTML = results;
                
                // Create loss distribution chart
                setTimeout(() => {
                    const chartElement = document.getElementById('lossDistributionChart');
                    if (chartElement) {
                        const ctx = chartElement.getContext('2d');
                        if (!ctx) return;
                        
                        // Prepare histogram data
                        const binSize = 5;
                        const bins = {};
                        
                        // Group into bins
                        lossPercentages.forEach(loss => {
                            const bin = Math.floor(loss / binSize) * binSize;
                            bins[bin] = (bins[bin] || 0) + 1;
                        });
                        
                        const sortedBins = Object.keys(bins).sort((a, b) => parseInt(a) - parseInt(b));
                        
                        new Chart(ctx, {
                            type: 'bar',
                            data: {
                                labels: sortedBins.map(bin => `${bin}%`),
                                datasets: [{
                                    label: 'Frequency',
                                    data: sortedBins.map(bin => bins[bin]),
                                    backgroundColor: sortedBins.map(bin => {
                                        const binValue = parseInt(bin);
                                        if (binValue < 10) return 'rgba(40, 167, 69, 0.7)';  // success/green (low loss)
                                        if (binValue < 25) return 'rgba(0, 123, 255, 0.7)';  // primary/blue (moderate loss)
                                        if (binValue < 50) return 'rgba(255, 193, 7, 0.7)';  // warning/yellow (high loss)
                                        return 'rgba(220, 53, 69, 0.7)';                     // danger/red (severe loss)
                                    }),
                                    borderColor: 'rgba(0, 0, 0, 0.1)',
                                    borderWidth: 1
                                }]
                            },
                            options: {
                                responsive: true,
                                plugins: {
                                    legend: {
                                        display: false
                                    },
                                    tooltip: {
                                        callbacks: {
                                            title: function(tooltipItems) {
                                                if (tooltipItems && tooltipItems.length > 0) {
                                                    const item = tooltipItems[0];
                                                    const bin = parseInt(item.label);
                                                    return `${bin}% - ${bin + binSize}% Crop Loss`;
                                                }
                                                return '';
                                            }
                                        }
                                    }
                                },
                                scales: {
                                    y: {
                                        beginAtZero: true,
                                        title: {
                                            display: true,
                                            text: 'Frequency'
                                        }
                                    },
                                    x: {
                                        title: {
                                            display: true,
                                            text: 'Crop Loss Percentage'
                                        }
                                    }
                                }
                            }
                        });
                    }
                }, 50);
                
            } catch (error) {
                console.error("Prediction error:", error);
                resultsContainer.innerHTML = `
                    <div class="alert alert-danger">
                        <h5 class="alert-heading">Error During Prediction</h5>
                        <p>${error.message}</p>
                        <hr>
                        <p class="mb-0">Please try again or contact support if the problem persists.</p>
                    </div>
                `;
            }
        });
    }
    
    function updateProgress(percentage, message) {
        const progressBar = document.getElementById('prediction-progress');
        const messageElement = document.getElementById('progress-message');
        
        if (progressBar) {
            progressBar.style.width = `${percentage}%`;
            progressBar.setAttribute('aria-valuenow', percentage);
        }
        
        if (messageElement) {
            messageElement.textContent = message;
        }
    }
    
    // Generate a normally distributed random number
    function generateNormalDistribution(mean, stdDev) {
        // Box-Muller transform
        const u1 = Math.random();
        const u2 = Math.random();
        const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
        return z0 * stdDev + mean;
    }
    
    // Generate potential causes for crop loss
    function generateLossCauses(rainfall, temperature, humidity, season) {
        const causes = [];
        
        // Rainfall-related causes
        if (rainfall < 100) {
            causes.push("Drought stress");
        } else if (rainfall > 400) {
            if (Math.random() > 0.5) {
                causes.push("Flooding");
            } else {
                causes.push("Excessive rainfall");
            }
        }
        
        // Temperature-related causes
        if (temperature > 32) {
            causes.push("Heat stress");
            if (rainfall < 150 && Math.random() > 0.6) {
                causes.push("Soil moisture deficit");
            }
        } else if (temperature < 25) {
            causes.push("Slower growth rate");
        }
        
        // Humidity-related causes
        if (humidity > 85) {
            if (Math.random() > 0.5) {
                causes.push("Fungal infection");
            } else {
                causes.push("Bacterial leaf blight");
            }
        }
        
        // Season-specific causes
        if (season === 'wet') {
            if (Math.random() > 0.7) {
                causes.push("Typhoon damage");
            }
            if (Math.random() > 0.6 && humidity > 80) {
                causes.push("Blast disease");
            }
        } else {
            if (Math.random() > 0.7 && rainfall < 200) {
                causes.push("Water shortage");
            }
            if (Math.random() > 0.6) {
                causes.push("Insect infestation");
            }
        }
        
        // Ensure we have at least one cause
        if (causes.length === 0) {
            if (Math.random() > 0.5) {
                causes.push("Minor pest damage");
            } else {
                causes.push("Natural yield variation");
            }
        }
        
        // Limit to max 3 causes
        return causes.slice(0, 3);
    }
});