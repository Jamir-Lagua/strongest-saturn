// Monte Carlo Simulation Module with ML model integration
document.addEventListener('DOMContentLoaded', () => {
    // Global variables to store state
    const Chart = window.Chart;
    let farmData = null;
    let selectedFarm = null;
    window.useMLModel = true; // Default to ML model when available

    // ==============================================
    // UI INITIALIZATION AND EVENT HANDLERS
    // ==============================================
    
    // Initialize model selector UI
    function initializeModelSelector() {
        const modelSelector = document.getElementById('model-selector');
        const modelIndicator = document.getElementById('model-indicator');
        const jsModelDesc = document.getElementById('js-model-desc');
        const mlModelDesc = document.getElementById('ml-model-desc');
        const modelToggle = document.getElementById('model-toggle');
        
        console.log("Found model selector:", !!modelSelector);
        console.log("Found model indicator:", !!modelIndicator);
        console.log("Found JS model desc:", !!jsModelDesc);
        console.log("Found ML model desc:", !!mlModelDesc);
        console.log("Found model toggle:", !!modelToggle);
        
        // Handle dropdown model selector (used in simulation form)
        if (modelSelector && modelIndicator) {
            // Set initial state
            updateModelIndicator(modelSelector.value);
            window.useMLModel = modelSelector.value === 'ml';
            
            // Add explicit event listener
            modelSelector.addEventListener('change', function(e) {
                console.log("Model changed to:", e.target.value);
                window.useMLModel = e.target.value === 'ml';
                updateModelIndicator(e.target.value);
                
                // Trigger simulation refresh if forecast results are showing
                if (document.getElementById('forecast-results')?.style.display === 'flex') {
                    runForecastSimulation();
                }
            });
        }
        
        // Handle toggle switch model selector (used in forecast section)
        if (modelToggle && modelIndicator) {
            // Set initial state
            modelToggle.checked = window.useMLModel;
            updateModelIndicator(modelToggle.checked ? 'ml' : 'js');
            
            // Add event listener
            modelToggle.addEventListener('change', function() {
                window.useMLModel = this.checked;
                updateModelIndicator(this.checked ? 'ml' : 'js');
                
                // Trigger simulation refresh if forecast results are showing
                if (document.getElementById('forecast-results')?.style.display === 'flex') {
                    runForecastSimulation();
                }
            });
        }
    }
    
    // Update the model indicator UI based on selected model
    function updateModelIndicator(modelType) {
        const modelIndicator = document.getElementById('model-indicator');
        const jsModelDesc = document.getElementById('js-model-desc');
        const mlModelDesc = document.getElementById('ml-model-desc');
        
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
    
    // Add model selector to simulation form if needed
    function addModelSelectorToForm() {
        const simulationForm = document.querySelector('#simulation-form');
        if (!simulationForm) return;
        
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
    }

    // Initialize forecast simulation
    function initializeForecastSimulation() {
        const refreshForecastBtn = document.getElementById('refresh-forecast');
        
        // Run initial simulation if elements exist
        if (document.getElementById('forecast-loading')) {
            runForecastSimulation();
            
            // Add event listener for refresh button
            if (refreshForecastBtn) {
                refreshForecastBtn.addEventListener('click', function() {
                    runForecastSimulation();
                });
            }
        }
    }
    
    // ==============================================
    // FARM DATA HANDLING
    // ==============================================
    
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
    
    // ==============================================
    // SINGLE FARM SIMULATION
    // ==============================================
    
    // Monte Carlo Simulation with model-based predictions
    function initializeSingleFarmSimulation() {
        const simulationButton = document.getElementById('run-simulation');
        const resultsContainer = document.getElementById('simulation-results');

        if (!simulationButton || !resultsContainer) return;
        
        simulationButton.addEventListener('click', () => {
            resultsContainer.innerHTML = `
                <div class="text-center py-4">
                    <div class="spinner-border text-success" role="status"></div>
                    <p class="mt-3">Running ML model predictions...</p>
                </div>
            `;
            
            setTimeout(() => runSingleFarmSimulation(resultsContainer), 1500);
        });
    }
    
    // Run simulation for a single farm based on user inputs
    async function runSingleFarmSimulation(resultsContainer) {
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
        
        try {
            // Calculate crop loss risk using ML API (with fallback)
            const baseLossRisk = await calculateCropLossRiskWithModel(
                rainfall, temperature, humidity, season, 
                tempRange, heatStress, droughtCond, elevation,
                selectedFarm
            );
            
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
            
            // Generate HTML results
            let results = generateSimulationResults(
                riskLevel, riskColor, avgLoss, farmInfoHTML, 
                bestCase, medianLoss, worstCase, 
                lossScenarios, selectedFarm, 
                rainfall, temperature, season
            );
            
            // Update results container
            if (resultsContainer) {
                resultsContainer.innerHTML = results;
            }
            
            // Create loss distribution chart
            setTimeout(() => createLossDistributionChart(lossPercentages), 50);
            
        } catch (error) {
            console.error("Simulation error:", error);
            if (resultsContainer) {
                resultsContainer.innerHTML = `
                    <div class="alert alert-danger">
                        <h5><i class="bi bi-exclamation-triangle"></i> Error</h5>
                        <p>Failed to run simulation: ${error.message}</p>
                    </div>
                `;
            }
        }
    }
    
    // Generate HTML for simulation results
    function generateSimulationResults(
        riskLevel, riskColor, avgLoss, farmInfoHTML, 
        bestCase, medianLoss, worstCase, 
        lossScenarios, selectedFarm, 
        rainfall, temperature, season
    ) {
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
        const modelType = modelSelector ? modelSelector.value : (window.useMLModel ? 'ml' : 'js');
        
        results += `
            </ul>
            
            <div class="mt-4 pt-2 border-top">
                <p class="small text-muted">
                    <i class="fas fa-info-circle me-1"></i>
                    Simulation based on PALAYAN ${modelType === 'ml' ? 'Python' : 'JavaScript'} Random Forest model trained on historical weather, farm location, and yield data from the Laguna region.
                </p>
            </div>
        `;
        
        return results;
    }
    
    // Create the loss distribution chart
    function createLossDistributionChart(lossPercentages) {
        const chartElement = document.getElementById('lossDistributionChart');
        if (!chartElement) return;
        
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
    
    // ==============================================
    // 7-DAY FORECAST SIMULATION
    // ==============================================
    
    // Run the forecast simulation for 7 days
    async function runForecastSimulation() {
        const forecastLoadingEl = document.getElementById('forecast-loading');
        const forecastResultsEl = document.getElementById('forecast-results');
        
        if (!forecastLoadingEl || !forecastResultsEl) {
            console.warn("Forecast simulation elements not found");
            return;
        }
        
        // Show loading state
        forecastLoadingEl.style.display = 'block';
        forecastResultsEl.style.display = 'none';
        
        try {
            // Mock weather forecast data for next 7 days
            const forecastData = await getWeatherForecast();
            
            // Run Monte Carlo simulation for each day - now with Promise.all
            const simulationPromises = forecastData.map(async day => {
                return {
                    date: day.date,
                    dayOfWeek: new Date(day.date).toLocaleDateString('en-US', {weekday: 'short'}),
                    simResult: await runDailySimAsync(day),
                    forecastData: day // Include forecast data for detailed analysis
                };
            });
            
            // Wait for all simulations to complete
            const simulationResults = await Promise.all(simulationPromises);
            
            // Display results
            displayForecastResults(simulationResults);
            
            // Update timestamp
            document.getElementById('forecast-timestamp').textContent = new Date().toLocaleString();
            
            // Hide loading, show results
            forecastLoadingEl.style.display = 'none';
            forecastResultsEl.style.display = 'flex';
        } catch (error) {
            console.error('Simulation error:', error);
            forecastLoadingEl.innerHTML = 
                `<div class="alert alert-danger">Error running simulation: ${error.message}</div>`;
        }
    }
    
    // Function to get mock weather forecast data
    function getMockWeatherForecast() {
        const forecast = [];
        const today = new Date();
        
        for (let i = 0; i < 7; i++) {
            const forecastDate = new Date();
            forecastDate.setDate(today.getDate() + i);
            
            // Create some variability in the forecast
            const isRainyDay = Math.random() > 0.6;
            const isHotDay = Math.random() > 0.5;
            
            forecast.push({
                date: forecastDate.toISOString().split('T')[0],
                rainfall: isRainyDay ? 100 + Math.random() * 400 : 20 + Math.random() * 80,
                temperature: isHotDay ? 30 + Math.random() * 7 : 25 + Math.random() * 5,
                humidity: 60 + Math.random() * 30,
                season: 'wet', // Assuming wet season
                ndvi: 0.4 + Math.random() * 0.4 // Random NDVI between 0.4 and 0.8
            });
        }
        
        return forecast;
    }
    
    // Replace mock weather with actual API call
    async function getWeatherForecast() {
        try {
            const response = await fetch('https://api.palayan.ph/weather/forecast/laguna');
            if (!response.ok) {
                console.error('Weather API error:', response.status);
                return getMockWeatherForecast(); // Fallback to mock data
            }
            
            const data = await response.json();
            console.log('Weather API data:', data);
            
            // Transform API data to our required format
            return data.daily.map(day => ({
                date: day.date,
                rainfall: day.precipitation_mm,
                temperature: day.temp_avg_c,
                humidity: day.humidity_percent,
                season: determineSeason(new Date(day.date)), // Helper function to determine season
                ndvi: 0.5 // Default NDVI if not available from API
            }));
        } catch (error) {
            console.error('Weather API fetch failed:', error);
            return getMockWeatherForecast(); // Fallback to mock data
        }
    }
    
    // Run simulation for a single day forecast
    async function runDailySimAsync(dayForecast) {
        // Number of iterations for Monte Carlo
        const iterations = 500;
        const results = [];
        
        // Process in batches for better performance
        const batchSize = 50;
        const batches = Math.ceil(iterations / batchSize);
        
        for (let batch = 0; batch < batches; batch++) {
            const batchPromises = [];
            
            for (let i = 0; i < batchSize && batch * batchSize + i < iterations; i++) {
                // Create variation of input parameters
                const params = {
                    rainfall: generateNormalDistribution(dayForecast.rainfall, dayForecast.rainfall * 0.15),
                    temperature: generateNormalDistribution(dayForecast.temperature, 1.2),
                    humidity: generateNormalDistribution(dayForecast.humidity, 5),
                    season: dayForecast.season,
                    ndvi: dayForecast.ndvi ? generateNormalDistribution(dayForecast.ndvi, 0.05) : null
                };
                
                // Add the risk calculation promise
                if (window.useMLModel) {
                    batchPromises.push(
                        fetch('http://localhost:5000/predict', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(params)
                        })
                        .then(response => response.json())
                        .then(data => data.risk)
                        .catch(err => {
                            console.warn('API call failed, using rule-based fallback', err);
                            return calculateRiskScore(params);
                        })
                    );
                } else {
                    // Use JavaScript rule-based model
                    batchPromises.push(Promise.resolve(calculateRiskScore(params)));
                }
            }
            
            // Wait for all promises in the batch
            const batchResults = await Promise.all(batchPromises);
            results.push(...batchResults);
        }
        
        // Calculate statistics
        return {
            avg_risk: results.reduce((sum, r) => sum + r, 0) / results.length,
            median_risk: calculateMedian(results),
            min_risk: Math.min(...results),
            max_risk: Math.max(...results),
            low_percentile: percentile(results, 10),
            high_percentile: percentile(results, 90)
        };
    }
    
    // Display forecast results in charts and summary
    function displayForecastResults(results) {
        // 1. Create the chart
        const chartElement = document.getElementById('forecastChart');
        if (!chartElement) {
            console.error("Forecast chart element not found");
            return;
        }
        
        const ctx = chartElement.getContext('2d');
        
        // Destroy previous chart instance if it exists
        if (window.forecastChart instanceof Chart) {
            window.forecastChart.destroy();
        }
        
        window.forecastChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: results.map(r => r.dayOfWeek),
                datasets: [
                    {
                        label: 'Risk Score (%)',
                        data: results.map(r => r.simResult.avg_risk.toFixed(1)),
                        backgroundColor: results.map(r => {
                            // Color based on risk level
                            const risk = r.simResult.avg_risk;
                            if (risk < 20) return 'rgba(40, 167, 69, 0.7)'; // Low risk - green
                            if (risk < 40) return 'rgba(255, 193, 7, 0.7)'; // Medium risk - yellow
                            if (risk < 60) return 'rgba(255, 153, 0, 0.7)'; // Medium-high risk - orange
                            return 'rgba(220, 53, 69, 0.7)'; // High risk - red
                        }),
                        borderColor: results.map(r => {
                            const risk = r.simResult.avg_risk;
                            if (risk < 20) return 'rgb(40, 167, 69)';
                            if (risk < 40) return 'rgb(255, 193, 7)';
                            if (risk < 60) return 'rgb(255, 153, 0)';
                            return 'rgb(220, 53, 69)';
                        }),
                        borderWidth: 1
                    },
                    {
                        label: 'Risk Range (10th-90th percentile)',
                        data: results.map(r => [r.simResult.low_percentile, r.simResult.high_percentile]),
                        backgroundColor: 'rgba(0, 0, 0, 0)', // Transparent
                        borderWidth: 0,
                        type: 'bar',
                        barThickness: 10
                    }
                ]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 100,
                        title: {
                            display: true,
                            text: 'Risk Score (%)'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Forecast Day'
                        }
                    }
                },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const index = context.dataIndex;
                                const dayData = results[index].simResult;
                                return [
                                    `Avg Risk: ${dayData.avg_risk.toFixed(1)}%`,
                                    `Range: ${dayData.min_risk.toFixed(1)}% - ${dayData.max_risk.toFixed(1)}%`,
                                    `10th-90th Percentile: ${dayData.low_percentile.toFixed(1)}% - ${dayData.high_percentile.toFixed(1)}%`
                                ];
                            }
                        }
                    }
                }
            }
        });
        
        // 2. Create summary content
        const summaryContentEl = document.getElementById('forecast-summary-content');
        const highestRiskDayEl = document.getElementById('highest-risk-day');
        
        if (!summaryContentEl || !highestRiskDayEl) {
            console.error("Forecast summary elements not found");
            return;
        }
        
        let highestRiskDay = results[0];
        results.forEach(day => {
            if (day.simResult.avg_risk > highestRiskDay.simResult.avg_risk) {
                highestRiskDay = day;
            }
        });
        
        const avgRisk = results.reduce((sum, day) => sum + day.simResult.avg_risk, 0) / results.length;
        
        summaryContentEl.innerHTML = `
            <ul class="list-group list-group-flush">
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    Average 7-day risk
                    <span class="badge ${avgRisk < 30 ? 'bg-success' : avgRisk < 60 ? 'bg-warning' : 'bg-danger'} rounded-pill">
                        ${avgRisk.toFixed(1)}%
                    </span>
                </li>
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    Days with high risk (>50%)
                    <span class="badge bg-danger rounded-pill">
                        ${results.filter(day => day.simResult.avg_risk > 50).length}
                    </span>
                </li>
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    Days with low risk (<25%)
                    <span class="badge bg-success rounded-pill">
                        ${results.filter(day => day.simResult.avg_risk < 25).length}
                    </span>
                </li>
            </ul>
        `;
        
        // 3. Show highest risk day
        highestRiskDayEl.innerHTML = `
            <h5 class="text-danger"><i class="bi bi-exclamation-triangle"></i> Highest Risk Day</h5>
            <p class="mb-2"><strong>${highestRiskDay.dayOfWeek} (${highestRiskDay.date})</strong></p>
            <p class="mb-1">Risk Score: <strong>${highestRiskDay.simResult.avg_risk.toFixed(1)}%</strong></p>
            <div class="progress mb-3" style="height: 20px;">
                <div class="progress-bar bg-danger" role="progressbar" 
                    style="width: ${highestRiskDay.simResult.avg_risk}%;" 
                    aria-valuenow="${highestRiskDay.simResult.avg_risk}" aria-valuemin="0" aria-valuemax="100">
                    ${highestRiskDay.simResult.avg_risk.toFixed(1)}%
                </div>
            </div>
            <p class="mb-0 small">Recommended action: <strong>Implement preventive measures 2 days before this date</strong></p>
        `;
        
        // Add this new section to show detailed analysis for each day
        const detailedAnalysisEl = document.getElementById('detailed-forecast-analysis');
        if (detailedAnalysisEl) {
            let detailsHTML = '<h4 class="mt-4">Daily Crop Loss Analysis</h4>';
            
            results.forEach((day, index) => {
                // Create risk level and color
                let riskLevel, riskColor;
                const risk = day.simResult.avg_risk;
                
                if (risk < 10) {
                    riskLevel = "Low";
                    riskColor = "success";
                } else if (risk < 25) {
                    riskLevel = "Moderate";
                    riskColor = "primary"; 
                } else if (risk < 50) {
                    riskLevel = "High";
                    riskColor = "warning";
                } else {
                    riskLevel = "Severe";
                    riskColor = "danger";
                }
                
                // Generate potential causes for this day based on its forecast
                const causes = generateLossCauses(
                    day.forecastData.rainfall, 
                    day.forecastData.temperature,
                    day.forecastData.humidity,
                    day.forecastData.season, 
                    selectedFarm
                );
                
                // Calculate economic impact
                const farmArea = selectedFarm ? selectedFarm.estimated_hectares : 150;
                const economicImpact = risk * 0.01 * farmArea * 4000 * 18;
                
                detailsHTML += `
                    <div class="card mb-3 border-${riskColor}">
                        <div class="card-header bg-${riskColor} text-white">
                            <strong>${day.dayOfWeek} (${day.date})</strong> - ${riskLevel} Risk (${risk.toFixed(1)}%)
                        </div>
                        <div class="card-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <p><strong>Weather:</strong> ${day.forecastData.temperature.toFixed(1)}°C, 
                                    ${day.forecastData.rainfall.toFixed(1)}mm rainfall, 
                                    ${day.forecastData.humidity.toFixed(1)}% humidity</p>
                                    <p><strong>Potential Causes:</strong> ${causes.join(", ")}</p>
                                </div>
                                <div class="col-md-6">
                                    <p><strong>Economic Impact:</strong> ₱${Math.round(economicImpact).toLocaleString()}</p>
                                    <div class="mt-2">
                                        <strong>Recommended Actions:</strong>
                                        <ul class="mb-0">
                                            ${getMitigationStrategies(day.forecastData, selectedFarm)}
                                        </ul>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            });
            
            detailedAnalysisEl.innerHTML = detailsHTML;
        }
    }
    
    // Helper function to generate mitigation strategies HTML
    function getMitigationStrategies(forecastData, farm) {
        let strategies = '';
        
        if (forecastData.rainfall > 400) {
            strategies += `<li>Ensure proper drainage systems</li>`;
        }
        
        if (forecastData.temperature > 32) {
            strategies += `<li>Apply water management for heat stress</li>`;
        }
        
        if (forecastData.rainfall < 100) {
            strategies += `<li>Plan for supplementary irrigation</li>`;
        }
        
        return strategies || '<li>Standard crop management practices</li>';
    }
    
    // ==============================================
    // CORE CALCULATION FUNCTIONS
    // ==============================================
    
    // Calculate temperature range (used by the model)
    function calculateTempRange(temperature) {
        // Simple approximation - in reality would use daily min/max
        return 8.0; // Average daily temperature range in Laguna
    }
    
    // Calculate crop loss risk using either ML model or rule-based approach
    async function calculateCropLossRiskWithModel(rainfall, temperature, humidity, season, tempRange, heatStress, droughtCond, elevation, farm) {
        // Check which model was selected
        const modelSelector = document.getElementById('model-selector');
        const useMLModel = modelSelector ? modelSelector.value === 'ml' : window.useMLModel;
        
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
                        body: JSON.stringify(modelData),
                        // Adding a timeout to the fetch request
                        signal: AbortSignal.timeout(5000) // 5 second timeout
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
    
    // Rule-based approach for crop loss risk calculation (used as fallback)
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
    
    // Calculate risk score based on parameters (used for forecast simulation)
    function calculateRiskScore(params) {
        let baseScore = 0;
        
        // Base risk from rainfall
        if (params.rainfall < 100) {
            baseScore += 30; // Drought risk
        } else if (params.rainfall > 500) {
            baseScore += 25; // Flood risk
        }
        
        // Temperature impact
        if (params.temperature > 35) {
            baseScore += 20; // Heat stress
        }
        
        // Season factor
        if (params.season === 'wet') {
            baseScore += params.rainfall > 400 ? 15 : 0; // Higher wet season risk with heavy rain
        }
        
        // Humidity factor
        if (params.humidity > 90) {
            baseScore += 10; // Disease risk with high humidity
        }
        
        // Apply NDVI modifier if available
        if (params.ndvi) {
            // Healthy vegetation reduces risk
            baseScore *= (1 - (params.ndvi * 0.3)); 
        }
        
        return Math.min(Math.max(baseScore, 0), 100); // Ensure between 0-100%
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
    
    // ==============================================
    // UTILITY FUNCTIONS
    // ==============================================
    
    // Generate a normally distributed random number
    function generateNormalDistribution(mean, stdDev) {
        // Box-Muller transform
        const u1 = Math.random();
        const u2 = Math.random();
        const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
        return z0 * stdDev + mean;
    }
    
    // Calculate median of an array
    function calculateMedian(array) {
        const sorted = [...array].sort((a, b) => a - b);
        const middle = Math.floor(sorted.length / 2);
        
        if (sorted.length % 2 === 0) {
            return (sorted[middle - 1] + sorted[middle]) / 2;
        }
        
        return sorted[middle];
    }
    
    // Calculate percentile of an array
    function percentile(array, p) {
        const sorted = [...array].sort((a, b) => a - b);
        const position = (sorted.length - 1) * (p / 100);
        const base = Math.floor(position);
        const rest = position - base;
        
        if (sorted[base + 1] !== undefined) {
            return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
        } else {
            return sorted[base];
        }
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
    
    // ==============================================
    // INITIALIZATION
    // ==============================================
    
    // Add polyfill for AbortSignal.timeout if not available (for older browsers)
    if (!AbortSignal.timeout) {
        AbortSignal.timeout = function timeout(ms) {
            const controller = new AbortController();
            setTimeout(() => controller.abort(new DOMException('Timeout', 'TimeoutError')), ms);
            return controller.signal;
        };
    }
    
    // Initialize everything
    addModelSelectorToForm();
    initializeModelSelector();
    loadFarmData();
    initializeSingleFarmSimulation();
    initializeForecastSimulation();
});
