// Simulation Panel JavaScript - Handles the detailed simulation form
document.addEventListener('DOMContentLoaded', () => {
    console.log('Simulation panel script loaded');
    
    // Initialize the simulation panel
    initializeSimulationPanel();
    
    function initializeSimulationPanel() {
        console.log('Initializing simulation panel...');
        
        // Find the simulation panel button (different from weather forecast button)
        const simulationSection = document.getElementById('simulation-section');
        if (!simulationSection) {
            console.log('Simulation section not found, skipping initialization');
            return;
        }
        
        const simulationButton = simulationSection.querySelector('#run-simulation');
        const resultsContainer = simulationSection.querySelector('#simulation-results');
        const modelSelector = document.getElementById('model-selector');
        const modelIndicator = document.getElementById('model-indicator');
        
        console.log('Found simulation panel elements:', {
            button: !!simulationButton,
            results: !!resultsContainer,
            modelSelector: !!modelSelector,
            modelIndicator: !!modelIndicator
        });
        
        // Initialize form input displays
        initializeFormInputs();
        
        // Initialize model selector
        if (modelSelector && modelIndicator) {
            initializeModelSelector(modelSelector, modelIndicator);
        }
        
        // Add event listener to simulation button
        if (simulationButton && resultsContainer) {
            simulationButton.addEventListener('click', () => {
                console.log('Simulation panel button clicked');
                runDetailedSimulation(resultsContainer);
            });
        }
        
        // Initialize farm data loading
        loadFarmData();
    }
    
    function initializeFormInputs() {
        // Initialize range input displays
        const rainfallInput = document.getElementById('rainfall-input');
        const rainfallValue = document.getElementById('rainfall-value');
        const tempInput = document.getElementById('temp-input');
        const tempValue = document.getElementById('temp-value');
        const humidityInput = document.getElementById('humidity-input');
        const humidityValue = document.getElementById('humidity-value');
        
        if (rainfallInput && rainfallValue) {
            rainfallValue.textContent = rainfallInput.value + 'mm';
            rainfallInput.addEventListener('input', (e) => {
                rainfallValue.textContent = e.target.value + 'mm';
            });
        }
        
        if (tempInput && tempValue) {
            tempValue.textContent = tempInput.value + '°C';
            tempInput.addEventListener('input', (e) => {
                tempValue.textContent = e.target.value + '°C';
            });
        }
        
        if (humidityInput && humidityValue) {
            humidityValue.textContent = humidityInput.value + '%';
            humidityInput.addEventListener('input', (e) => {
                humidityValue.textContent = e.target.value + '%';
            });
        }
    }
    
    function initializeModelSelector(modelSelector, modelIndicator) {
        // Set initial state
        updateModelIndicator(modelSelector.value, modelIndicator);
        
        // Add event listener
        modelSelector.addEventListener('change', (e) => {
            console.log('Model changed to:', e.target.value);
            updateModelIndicator(e.target.value, modelIndicator);
        });
    }
    
    function updateModelIndicator(modelType, modelIndicator) {
        const jsModelDesc = document.getElementById('js-model-desc');
        const mlModelDesc = document.getElementById('ml-model-desc');
        
        if (modelType === 'ml') {
            modelIndicator.innerHTML = '<span class="badge bg-success">Python ML Model</span>';
            if (jsModelDesc) jsModelDesc.style.display = 'none';
            if (mlModelDesc) mlModelDesc.style.display = 'inline';
        } else {
            modelIndicator.innerHTML = '<span class="badge bg-primary">JavaScript Model</span>';
            if (jsModelDesc) jsModelDesc.style.display = 'inline';
            if (mlModelDesc) mlModelDesc.style.display = 'none';
        }
    }
    
    async function loadFarmData() {
        try {
            // This would load farm data from your API
            // For now, we'll use mock data
            const farmSelector = document.getElementById('farm-selector');
            if (farmSelector) {
                // Add some mock farm options
                const mockFarms = [
                    { id: 1, name: 'Farm A - Loam Soil (2.5 ha)', soil: 'loam', hectares: 2.5 },
                    { id: 2, name: 'Farm B - Clay Soil (1.8 ha)', soil: 'clay', hectares: 1.8 },
                    { id: 3, name: 'Farm C - Sandy Loam (3.2 ha)', soil: 'sandy_loam', hectares: 3.2 }
                ];
                
                mockFarms.forEach(farm => {
                    const option = document.createElement('option');
                    option.value = farm.id;
                    option.textContent = farm.name;
                    farmSelector.appendChild(option);
                });
            }
        } catch (error) {
            console.error('Error loading farm data:', error);
        }
    }
    
    async function runDetailedSimulation(resultsContainer) {
        console.log('Running detailed simulation...');
        
        // Show loading state
        showLoadingState(resultsContainer);
        
        try {
            // Get form values
            const rainfall = parseFloat(document.getElementById('rainfall-input')?.value || 200);
            const temperature = parseFloat(document.getElementById('temp-input')?.value || 28);
            const humidity = parseFloat(document.getElementById('humidity-input')?.value || 75);
            const season = document.getElementById('season-input')?.value || 'wet';
            const modelType = document.getElementById('model-selector')?.value || 'js';
            const farmId = document.getElementById('farm-selector')?.value;
            
            console.log('Form values:', { rainfall, temperature, humidity, season, modelType, farmId });
            
            // Calculate risk based on model type
            let baseRisk;
            if (modelType === 'ml') {
                baseRisk = await calculateRiskWithMLAPI(rainfall, temperature, humidity, season);
            } else {
                baseRisk = calculateRiskWithJS(rainfall, temperature, humidity, season);
            }
            
            // Run Monte Carlo simulation
            const results = await runMonteCarloSimulation(baseRisk, { rainfall, temperature, humidity, season, modelType });
            
            // Display results
            displayDetailedResults(results, resultsContainer);
            
        } catch (error) {
            console.error('Simulation error:', error);
            showErrorState(resultsContainer, error.message);
        }
    }
    
    function showLoadingState(container) {
        container.innerHTML = `
            <div class="text-center py-4">
                <div class="spinner-border text-success mb-3" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <h6>Running Monte Carlo Simulation...</h6>
                <p class="text-muted small">Analyzing 1000 scenarios</p>
            </div>
        `;
    }
    
    function showErrorState(container, message) {
        container.innerHTML = `
            <div class="alert alert-danger">
                <h6><i class="fas fa-exclamation-triangle me-2"></i>Simulation Error</h6>
                <p class="mb-0 small">${message}</p>
            </div>
        `;
    }
    
    async function calculateRiskWithMLAPI(rainfall, temperature, humidity, season) {
        try {
            const response = await fetch('http://localhost:5000/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    rainfall,
                    temperature,
                    humidity,
                    season,
                    tempRange: Math.abs(temperature - 25),
                    heatStress: temperature > 32 ? 1 : 0,
                    droughtCond: rainfall < 100 ? 1 : 0,
                    elevation: 42,
                    farm_data: { soil_type: 'loam', ndvi: 0.65 }
                })
            });
            
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            
            const result = await response.json();
            console.log('ML API response:', result);
            return result.risk || 0;
            
        } catch (error) {
            console.warn('ML API unavailable, falling back to JavaScript:', error);
            return calculateRiskWithJS(rainfall, temperature, humidity, season);
        }
    }
    
    function calculateRiskWithJS(rainfall, temperature, humidity, season) {
        let risk = 0;
        
        // Rainfall risk
        if (rainfall < 50) risk += 40;
        else if (rainfall < 100) risk += 25;
        else if (rainfall > 600) risk += 45;
        else if (rainfall > 400) risk += 30;
        else if (rainfall > 300) risk += 15;
        else if (rainfall < 150) risk += 10;
        
        // Temperature risk
        if (temperature > 33) risk += 35;
        else if (temperature > 31) risk += 20;
        else if (temperature < 25) risk += 15;
        
        // Humidity risk
        if (humidity > 90) risk += 25;
        else if (humidity > 85) risk += 15;
        else if (humidity < 60) risk += 10;
        
        // Season adjustment
        if (season === 'wet') risk += 10;
        
        return Math.min(100, Math.max(0, risk));
    }
    
    async function runMonteCarloSimulation(baseRisk, params) {
        const iterations = 1000;
        const risks = [];
        
        for (let i = 0; i < iterations; i++) {
            // Add random variation
            const variation = (Math.random() - 0.5) * 20; // ±10%
            const risk = Math.min(100, Math.max(0, baseRisk + variation));
            risks.push(risk);
        }
        
        // Calculate statistics
        const sortedRisks = [...risks].sort((a, b) => a - b);
        const avgRisk = risks.reduce((sum, val) => sum + val, 0) / risks.length;
        const worstCase = sortedRisks[Math.floor(sortedRisks.length * 0.95)];
        const bestCase = sortedRisks[Math.floor(sortedRisks.length * 0.05)];
        
        // Determine risk category
        let category, color;
        if (avgRisk < 15) {
            category = "Low Risk";
            color = "success";
        } else if (avgRisk < 30) {
            category = "Moderate Risk";
            color = "primary";
        } else if (avgRisk < 50) {
            category = "High Risk";
            color = "warning";
        } else {
            category = "Severe Risk";
            color = "danger";
        }
        
        return {
            avgRisk: Math.round(avgRisk * 10) / 10,
            worstCase: Math.round(worstCase * 10) / 10,
            bestCase: Math.round(bestCase * 10) / 10,
            category,
            color,
            distribution: risks,
            params
        };
    }
    
    function displayDetailedResults(results, container) {
        const recommendations = generateRecommendations(results);
        
        container.innerHTML = `
            <div class="simulation-results">
                <!-- Summary Cards -->
                <div class="row g-2 mb-3">
                    <div class="col-6">
                        <div class="card bg-light border-0 text-center">
                            <div class="card-body p-2">
                                <div class="h5 mb-1 text-${results.color}">${results.avgRisk}%</div>
                                <small class="text-muted">Average Risk</small>
                            </div>
                        </div>
                    </div>
                    <div class="col-6">
                        <div class="card bg-light border-0 text-center">
                            <div class="card-body p-2">
                                <div class="h5 mb-1">${results.category}</div>
                                <small class="text-muted">Risk Level</small>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Detailed Stats -->
                <div class="mb-3">
                    <h6 class="mb-2">Risk Analysis</h6>
                    <ul class="list-group list-group-flush">
                        <li class="list-group-item d-flex justify-content-between px-0 py-1">
                            <small>Best Case:</small>
                            <small class="text-success fw-bold">${results.bestCase}%</small>
                        </li>
                        <li class="list-group-item d-flex justify-content-between px-0 py-1">
                            <small>Average:</small>
                            <small class="text-${results.color} fw-bold">${results.avgRisk}%</small>
                        </li>
                        <li class="list-group-item d-flex justify-content-between px-0 py-1">
                            <small>Worst Case:</small>
                            <small class="text-danger fw-bold">${results.worstCase}%</small>
                        </li>
                    </ul>
                </div>
                
                <!-- Input Summary -->
                <div class="mb-3">
                    <h6 class="mb-2">Conditions</h6>
                    <div class="row g-1 text-center">
                        <div class="col-6">
                            <div class="bg-light rounded p-1">
                                <div class="small fw-bold">${results.params.rainfall}mm</div>
                                <div class="text-muted" style="font-size: 0.7rem;">Rainfall</div>
                            </div>
                        </div>
                        <div class="col-6">
                            <div class="bg-light rounded p-1">
                                <div class="small fw-bold">${results.params.temperature}°C</div>
                                <div class="text-muted" style="font-size: 0.7rem;">Temperature</div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Recommendations -->
                <div class="mt-3">
                    <h6 class="mb-2">
                        <i class="fas fa-lightbulb me-1 text-warning"></i>
                        Recommendations
                    </h6>
                    <div class="recommendation-list">
                        ${recommendations.map(rec => `
                            <div class="d-flex align-items-start mb-2">
                                <span class="me-2">${rec.icon}</span>
                                <small class="text-muted">${rec.text}</small>
                            </div>
                        `).join('')}
                    </div>
                </div>
                
                <!-- Model Info -->
                <div class="mt-3 pt-2 border-top">
                    <small class="text-muted">
                        <i class="fas fa-info-circle me-1"></i>
                        Simulated using ${results.params.modelType === 'ml' ? 'Python ML Model' : 'JavaScript Model'}
                        (1000 Monte Carlo iterations)
                    </small>
                </div>
            </div>
        `;
    }
    
    function generateRecommendations(results) {
        const recommendations = [];
        const { rainfall, temperature, humidity, season } = results.params;
        
        if (results.avgRisk > 40) {
            recommendations.push({
                icon: "🛡️",
                text: "Consider crop insurance due to high risk conditions."
            });
        }
        
        if (rainfall < 100) {
            recommendations.push({
                icon: "💧",
                text: "Implement efficient irrigation systems."
            });
        }
        
        if (temperature > 32) {
            recommendations.push({
                icon: "🌡️",
                text: "Use shade nets during peak heat hours."
            });
        }
        
        if (humidity > 85) {
            recommendations.push({
                icon: "🍃",
                text: "Monitor for fungal diseases in high humidity."
            });
        }
        
        if (season === 'wet') {
            recommendations.push({
                icon: "🌧️",
                text: "Ensure proper drainage during wet season."
            });
        }
        
        if (results.avgRisk < 15) {
            recommendations.push({
                icon: "✅",
                text: "Excellent conditions for optimal yields."
            });
        }
        
        return recommendations;
    }
});
