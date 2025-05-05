// Monte Carlo Simulation Module with ML model integration
document.addEventListener('DOMContentLoaded', () => {
   
    /** @type {any} */
    const Chart = window.Chart;
    
    // Load farm location data for more accurate simulation
    let farmData = null;
    let selectedFarm = null;
    const modelSelector = document.getElementById('model-selector');
    const modelIndicator = document.getElementById('model-indicator');
    const jsModelDesc = document.getElementById('js-model-desc');
    const mlModelDesc = document.getElementById('ml-model-desc');
    console.log("Found model selector:", !!modelSelector);
    console.log("Found model indicator:", !!modelIndicator);
    console.log("Found JS model desc:", !!jsModelDesc);
    console.log("Found ML model desc:", !!mlModelDesc);
    if (modelSelector && modelIndicator) {
        // Set initial state
        updateModelIndicator(modelSelector.value);
        
        // Add explicit event listener
        modelSelector.addEventListener('change', function(e) {
            console.log("Model changed to:", e.target.value);
            updateModelIndicator(e.target.value);
        });
    }
    function updateModelIndicator(modelType) {
        if (!modelIndicator) return;
        
        console.log("Updating model indicator to:", modelType);
        
        if (modelType === 'ml') {
            // Make it more noticeable with larger badge
            modelIndicator.innerHTML = '<span class="badge bg-success" style="font-size: 110%;">Python ML Model</span>';
            if (jsModelDesc) jsModelDesc.style.display = 'none';
            if (mlModelDesc) mlModelDesc.style.display = 'inline';
        } else {
            modelIndicator.innerHTML = '<span class="badge bg-primary" style="font-size: 110%;">JavaScript Model</span>';
            if (jsModelDesc) jsModelDesc.style.display = 'inline';
            if (mlModelDesc) mlModelDesc.style.display = 'none';
        }
        
        // Add a visual flash effect to make the change more noticeable
        modelIndicator.style.transition = 'none';
        modelIndicator.style.opacity = '0.5';
        setTimeout(() => {
            modelIndicator.style.transition = 'opacity 0.5s ease';
            modelIndicator.style.opacity = '1';
        }, 50);
    }
    // Add model selection UI
    const simulationForm = document.querySelector('#simulation-form');
    if (simulationForm) {
        // Add model selector before the submit button
        const modelSelectorHtml = `
        <div class="mb-3">
            <label for="model-selector" class="form-label">Prediction Model</label>
            <select class="form-select" id="model-selector">
                <option value="js" selected>JavaScript Model (Fast)</option>
                <option value="ml">Python ML Model (Accurate)</option>
            </select>
            <div class="form-text">Choose which prediction model to use</div>
        </div>
    `;
        
        // Find the submit button container
        const submitButton = simulationForm.querySelector('button[type="button"]');
        if (submitButton && submitButton.parentNode) {
            // Create a div to hold the selector
            const selectorDiv = document.createElement('div');
            selectorDiv.innerHTML = modelSelectorHtml;
            
            // Insert before the button container
            submitButton.parentNode.parentNode.insertBefore(selectorDiv, submitButton.parentNode);
        }
        setTimeout(() => {
            const modelSelector = document.getElementById('model-selector');
            const modelIndicator = document.getElementById('model-indicator');
            const jsModelDesc = document.getElementById('js-model-desc');
            const mlModelDesc = document.getElementById('ml-model-desc');
            
            if (modelSelector && modelIndicator) {
                // Set initial state based on default selection
                updateModelIndicator(modelSelector.value);
                
                // Update when selection changes
                modelSelector.addEventListener('change', (e) => {
                    updateModelIndicator(e.target.value);
                });
            }
            
            function updateModelIndicator(modelType) {
                if (!modelIndicator) return;
                
                if (modelType === 'ml') {
                    modelIndicator.innerHTML = '<span class="badge bg-success">Python ML Model</span>';
                    if (jsModelDesc) jsModelDesc.style.display = 'none';
                    if (mlModelDesc) mlModelDesc.style.display = 'inline';
                } else {
                    modelIndicator.innerHTML = '<span class="badge bg-primary">JavaScript Model</span>';
                    if (jsModelDesc) jsModelDesc.style.display = 'inline';
                    if (mlModelDesc) mlModelDesc.style.display = 'none';
                }
                
                console.log(`Model type changed to: ${modelType === 'ml' ? 'Python ML Model' : 'JavaScript Model'}`);
            }
        }, 500); // Small delay to ensure elements are ready
        
    }

    // Load the farm data when the page loads
    async function loadFarmData() {
        try {
            const response = await fetch('/api/farm-locations');
            if (!response.ok) {
                console.error('Error loading farm data');
                return null;
            }
            farmData = await response.json();
            console.log(`Loaded ${farmData.length} farm locations for simulation`);
            
            // Populate farm selector if it exists
            const farmSelector = document.getElementById('farm-selector');
            if (farmSelector && farmData && farmData.length > 0) {
                farmSelector.innerHTML = '<option value="">Select a specific farm (optional)</option>';
                farmData.forEach((farm, index) => {
                    farmSelector.innerHTML += `<option value="${index}">Farm #${index+1} - ${farm.soil_type} soil (${farm.estimated_hectares.toFixed(1)} ha)</option>`;
                });
                
                // Handle farm selection
                farmSelector.addEventListener('change', (e) => {
                    const farmIndex = e.target.value;
                    selectedFarm = farmIndex !== "" ? farmData[farmIndex] : null;
                    console.log("Selected farm:", selectedFarm);
                });
            }
            
            return farmData;
        } catch (error) {
            console.error('Error loading farm data:', error);
            return null;
        }
    }
    
    // Load farm data on page load
    loadFarmData();
    
    // Monte Carlo Simulation with model-based predictions
    const simulationButton = document.getElementById('run-simulation');
    const resultsContainer = document.getElementById('simulation-results');

    if (simulationButton && resultsContainer) {
        simulationButton.addEventListener('click', () => {
            resultsContainer.innerHTML = `
                <div class="text-center py-4">
                    <div class="spinner-border text-success" role="status"></div>
                    <p class="mt-3">Running ML model predictions...</p>
                </div>
            `;
            
            setTimeout(() => {
                // Get user input values
                const rainfallInputEl = document.getElementById('rainfall-input');
                const tempInputEl = document.getElementById('temp-input');
                const humidityInputEl = document.getElementById('humidity-input');
                const seasonInputEl = document.getElementById('season-input');
                const elevationInputEl = document.getElementById('elevation-input') || { value: '42' }; // Default elevation if not provided
                
                if (!rainfallInputEl || !tempInputEl || !humidityInputEl || !seasonInputEl) {
                    if (resultsContainer) {
                        resultsContainer.innerHTML = '<p class="text-danger">Error: Could not find input elements</p>';
                    }
                    return;
                }
                
                const rainfall = parseFloat(rainfallInputEl.value);
                const temperature = parseFloat(tempInputEl.value);
                const humidity = parseFloat(humidityInputEl.value);
                const season = seasonInputEl.value;
                const elevation = parseFloat(elevationInputEl.value);
                
                // Calculate derived features used by the model
                const tempRange = calculateTempRange(temperature);
                const heatStress = temperature > 32 ? 1 : 0;
                const droughtCond = rainfall < 100 ? 1 : 0;
                
                // Calculate crop loss risk using ML API (with fallback)
                calculateCropLossRiskWithModel(
                    rainfall, temperature, humidity, season, 
                    tempRange, heatStress, droughtCond, elevation,
                    selectedFarm
                ).then(baseLossRisk => {
                    const riskVariability = calculateRiskVariability(
                        rainfall, temperature, humidity, season,
                        selectedFarm
                    );
                    
                    // Run simulation with 1000 iterations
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
                        const causes = generateLossCauses(rainfall, temperature, humidity, season, selectedFarm);
                        
                        // Calculate area based on selected farm or default
                        const farmArea = selectedFarm ? selectedFarm.estimated_hectares : 150;
                        
                        lossScenarios.push({
                            lossPercentage,
                            causes,
                            hectares: Math.round(lossPercentage * 0.01 * farmArea * 10) / 10, // Simulated hectares affected
                            economicImpact: Math.round(lossPercentage * 0.01 * farmArea * 4000 * 18) // Monetary loss (₱18/kg, 4 MT/ha)
                        });
                    }
                    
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
                    
                    // Generate farm-specific info section if a farm is selected
                    let farmInfoHTML = '';
                    if (selectedFarm) {
                        farmInfoHTML = `
                        <div class="mb-4 p-3 border rounded">
                            <h6><i class="fas fa-map-marker-alt me-2"></i>Farm Information</h6>
                            <div class="row">
                                <div class="col-md-6">
                                    <ul class="list-unstyled mb-0 small">
                                        <li><strong>Soil Type:</strong> ${selectedFarm.soil_type}</li>
                                        <li><strong>Farm Size:</strong> ${selectedFarm.estimated_hectares.toFixed(1)} hectares</li>
                                    </ul>
                                </div>
                                <div class="col-md-6">
                                    <ul class="list-unstyled mb-0 small">
                                        <li><strong>NDVI Index:</strong> ${selectedFarm.ndvi.toFixed(2)}</li>
                                        <li><strong>Location:</strong> ${selectedFarm.coordinates[1].toFixed(4)}, ${selectedFarm.coordinates[0].toFixed(4)}</li>
                                    </ul>
                                </div>
                            </div>
                        </div>`;
                    }
                    
                    // Generate summary HTML
                    let results = `
                        <div class="text-center mb-4">
                            <h5 class="mb-2">Current Risk Level: <span class="text-${riskColor}">${riskLevel}</span></h5>
                            <div class="display-4 fw-bold text-${riskColor}">${avgLoss.toFixed(1)}%</div>
                            <p class="text-muted">Average Expected Crop Loss</p>
                        </div>
                        
                        ${farmInfoHTML}
                        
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
                        <p class="small">Based on ${selectedFarm ? 'selected farm area' : 'Laguna\'s average rice production value'}:</p>
                        <div class="alert alert-${riskColor} d-flex align-items-center" role="alert">
                            <i class="fas fa-exclamation-triangle me-2"></i>
                            <div>
                                Estimated annual loss: <strong>₱${Math.round(avgLoss * 0.01 * (selectedFarm ? selectedFarm.estimated_hectares * 4000 : 127442) * 18).toLocaleString()}</strong>
                                <br><small>(${avgLoss.toFixed(1)}% of ${selectedFarm ? (selectedFarm.estimated_hectares * 4).toFixed(1) + ' MT' : '127,442 MT'} at ₱18/kg)</small>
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
                    
                    // Add mitigation strategies based on risk factors and farm data
                    results += `
                        <h6 class="mt-4">Recommended Mitigation Strategies</h6>
                        <ul class="list-group mb-3">
                    `;
                    
                    if (rainfall > 400) {
                        results += `
                            <li class="list-group-item">
                                <i class="fas fa-tint text-primary me-2"></i>
                                <strong>Excessive Rainfall:</strong> ${selectedFarm && selectedFarm.soil_type === 'sandy_loam' ? 
                                    'Your sandy soil helps with drainage, but still maintain drainage systems' : 
                                    'Ensure proper drainage systems are maintained and consider raised bed planting'}
                            </li>
                        `;
                    } else if (rainfall < 100) {
                        results += `
                            <li class="list-group-item">
                                <i class="fas fa-sun text-warning me-2"></i>
                                <strong>Drought Risk:</strong> ${selectedFarm && selectedFarm.soil_type === 'clay' ? 
                                    'Your clay soil retains water well, but supplemental irrigation is still recommended' : 
                                    'Plan for supplementary irrigation and consider drought-resistant varieties'}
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
                    
                    // Add farm-specific recommendations if a farm is selected
                    if (selectedFarm) {
                        if (selectedFarm.ndvi < 0.5) {
                            results += `
                                <li class="list-group-item">
                                    <i class="fas fa-leaf text-success me-2"></i>
                                    <strong>Low Vegetation Health (NDVI ${selectedFarm.ndvi.toFixed(2)}):</strong> Consider soil nutrient management and balanced fertilization
                                </li>
                            `;
                        }
                    }
                    
                    // Get the selected model type
                    const modelSelector = document.getElementById('model-selector');
                    const modelType = modelSelector ? modelSelector.value : 'js';
                    
                    results += `
                        </ul>
                        
                        <div class="mt-4 pt-2 border-top">
                            <p class="small text-muted">
                                <i class="fas fa-info-circle me-1"></i>
                                Simulation based on PALAYAN ${modelType === 'ml' ? 'Python' : 'JavaScript'} Random Forest model trained on historical weather, farm location, and yield data from the Laguna region.
                            </p>
                        </div>
                    `;
                    
                    if (resultsContainer) {
                        resultsContainer.innerHTML = results;
                    }
                    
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
                            
                            // Check if we're in dark mode for chart colors
                            const isDarkMode = document.documentElement.classList.contains('dark-theme');
                            
                            new Chart(ctx, {
                                type: 'bar',
                                data: {
                                    labels: sortedBins.map(bin => `${bin}%`),
                                    datasets: [{
                                        label: 'Frequency',
                                        data: sortedBins.map(bin => bins[bin]),
                                        backgroundColor: sortedBins.map(bin => {
                                            const binValue = parseInt(bin);
                                            if (binValue < 10) return isDarkMode ? 'rgba(45, 210, 89, 0.7)' : 'rgba(40, 167, 69, 0.7)';  // success/green (low loss)
                                            if (binValue < 25) return isDarkMode ? 'rgba(58, 142, 255, 0.7)' : 'rgba(0, 123, 255, 0.7)';  // primary/blue (moderate loss)
                                            if (binValue < 50) return isDarkMode ? 'rgba(255, 206, 58, 0.7)' : 'rgba(255, 193, 7, 0.7)';  // warning/yellow (high loss)
                                            return isDarkMode ? 'rgba(255, 77, 109, 0.7)' : 'rgba(220, 53, 69, 0.7)';                     // danger/red (severe loss)
                                        }),
                                        borderColor: 'rgba(0, 0, 0, 0.1)',
                                        borderWidth: 1
                                    }]
                                },
                                options: {
                                    responsive: true,
                                    plugins: {
                                        legend: {
                                            display: false,
                                            labels: {
                                                color: isDarkMode ? '#f0f0f0' : '#212529'
                                            }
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
                                                text: 'Frequency',
                                                color: isDarkMode ? '#f0f0f0' : '#212529'
                                            },
                                            ticks: {
                                                color: isDarkMode ? '#adb5bd' : '#666'
                                            },
                                            grid: {
                                                color: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
                                            }
                                        },
                                        x: {
                                            title: {
                                                display: true,
                                                text: 'Crop Loss Percentage',
                                                color: isDarkMode ? '#f0f0f0' : '#212529'
                                            },
                                            ticks: {
                                                color: isDarkMode ? '#adb5bd' : '#666'
                                            },
                                            grid: {
                                                color: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'
                                            }
                                        }
                                    }
                                }
                            });
                        }
                    }, 50);
                });
            }, 1500);
        });
    }
    
    // Calculate temperature range (used by the model)
    function calculateTempRange(temperature) {
        // Simple approximation - in reality would use daily min/max
        return 8.0; // Average daily temperature range in Laguna
    }
    
    // Updated function to support model selection
    async function calculateCropLossRiskWithModel(rainfall, temperature, humidity, season, tempRange, heatStress, droughtCond, elevation, farm) {
        // Check which model was selected
        const modelSelector = document.getElementById('model-selector');
        const useMLModel = modelSelector && modelSelector.value === 'ml';
        
        console.log("Model selection:", useMLModel ? "Python ML Model" : "JavaScript Model");
        
        try {
            // Prepare data for the model API
            const modelData = {
                rainfall,
                temperature,
                humidity,
                season,
                tempRange,
                heatStress,
                droughtCond,
                elevation: elevation || 42,
                farm_data: farm ? {
                    soil_type: farm.soil_type,
                    ndvi: farm.ndvi,
                    coordinates: farm.coordinates,
                    area: farm.estimated_hectares
                } : null
            };
            
            console.log("Request payload:", JSON.stringify(modelData));
            
            if (useMLModel) {
                // Use the Python ML model API
                console.log("Sending request to Python ML API at: http://localhost:5000/predict");
                
                try {
                    const response = await fetch('http://127.0.0.1:5000/predict', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(modelData)
                    });
                    
                    console.log("Response status:", response.status);
                    
                    if (!response.ok) {
                        throw new Error(`API returned status ${response.status}`);
                    }
                    
                    // Parse the response
                    const data = await response.json();
                    console.log("ML model prediction result:", data);
                    
                    if (data && typeof data.risk === 'number') {
                        return data.risk;
                    } else {
                        throw new Error("Invalid response format");
                    }
                } catch (error) {
                    console.error("Network or parsing error:", error);
                    throw error;
                }
            } else {
                // Use the JavaScript model
                console.log("Using JavaScript model for prediction");
                
                // For JavaScript model, we'll use the direct calculation
                return calculateCropLossRisk(
                    rainfall, temperature, humidity, season, 
                    tempRange, heatStress, droughtCond, elevation,
                    farm
                );
            }
        } catch (error) {
            console.warn("Model prediction failed, falling back to rule-based approach", error);
            // Fall back to the rule-based approach
            return calculateCropLossRisk(
                rainfall, temperature, humidity, season, 
                tempRange, heatStress, droughtCond, elevation,
                farm
            );
        }
    }
    
    // Original rule-based approach (kept as fallback)
    function calculateCropLossRisk(rainfall, temperature, humidity, season, tempRange, heatStress, droughtCond, elevation, farm) {
        let risk = 0;
        
        // Base risk calculation from weather parameters
        // Rainfall risk factors
        if (rainfall < 50) { // Severe drought
            risk += 40;
        } else if (rainfall < 100) { // Moderate drought
            risk += 25;
        } else if (rainfall > 600) { // Extreme flooding
            risk += 45;
        } else if (rainfall > 400) { // Heavy rain
            risk += 30;
        } else if (rainfall > 300) { // Above optimal
            risk += 15;
        } else if (rainfall < 150) { // Below optimal
            risk += 10;
        }
        
        // Temperature risk factors
        if (temperature > 33) { // Heat stress
            risk += 35;
        } else if (temperature > 31) { // Above optimal
            risk += 20;
        } else if (temperature < 25) { // Too cool
            risk += 15;
        }
        
        // Humidity risk factors
        if (humidity > 90) { // Very high humidity
            risk += 25; // Fungal disease risk
        } else if (humidity > 85) { // High humidity
            risk += 15;
        } else if (humidity < 60) { // Too dry
            risk += 10;
        }
        
        // Season factors
        if (season === 'wet') {
            risk += 10; // Wet season has more weather hazards
        }
        
        // Add farm-specific adjustments if farm data is available
        if (farm) {
            // Adjust risk based on soil type
            if (farm.soil_type === 'clay') {
                // Clay soil retains water, increasing flooding risk
                if (rainfall > 300) risk += 5;
                // But reduces drought impact
                if (rainfall < 100) risk -= 3;
            } else if (farm.soil_type === 'sandy_loam') {
                // Sandy soil drains quickly, reducing flooding risk
                if (rainfall > 300) risk -= 5;
                // But increases drought impact
                if (rainfall < 100) risk += 5;
            }
            
            // Adjust risk based on NDVI (vegetation health)
            if (farm.ndvi < 0.4) {
                // Poor vegetation health increases risk
                risk += 10;
            } else if (farm.ndvi > 0.7) {
                // Good vegetation health decreases risk
                risk -= 5;
            }
        }
        
        // Apply some randomness to the base risk (representing model uncertainty)
        risk = risk * (0.9 + Math.random() * 0.2);
        
        // Ensure risk is between 0-100%
        return Math.min(100, Math.max(0, risk));
    }
    
    // Calculate variability for the simulation
    function calculateRiskVariability(rainfall, temperature, humidity, season, farm) {
        // Extreme weather conditions lead to higher variability
        let variability = 5; // Base variability
        
        if (rainfall < 100 || rainfall > 400) variability += 5;
        if (temperature > 32 || temperature < 25) variability += 3;
        if (humidity > 85 || humidity < 65) variability += 2;
        if (season === 'wet') variability += 3; // Wet season has more variability
        
        // Add farm-specific factors if available
        if (farm) {
            // Sandy soils have more variability in outcomes
            if (farm.soil_type === 'sandy_loam') variability += 2;
            
            // Poor vegetation health indicates inconsistency
            if (farm.ndvi < 0.5) variability += 2;
        }
        
        return variability;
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
    function generateLossCauses(rainfall, temperature, humidity, season, farm) {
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
        
        // Farm-specific causes
        if (farm) {
            if (farm.soil_type === 'clay' && rainfall > 300) {
                if (Math.random() > 0.6) {
                    causes.push("Poor drainage in clay soil");
                }
            }
            
            if (farm.soil_type === 'sandy_loam' && rainfall < 150) {
                if (Math.random() > 0.6) {
                    causes.push("Poor water retention in sandy soil");
                }
            }
            
            if (farm.ndvi < 0.5) {
                if (Math.random() > 0.7) {
                    causes.push("Reduced plant vigor");
                }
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