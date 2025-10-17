// Weather-based Crop Loss Risk Simulation
document.addEventListener('DOMContentLoaded', () => {
    console.log('Weather simulation script loaded');
    let useMLModel = true;
    
    // Initialize the simulation when the page loads
    initializeWeatherSimulation();
    
    function initializeWeatherSimulation() {
        console.log('Initializing weather simulation...');
        const simulationButton = document.getElementById('run-simulation');
        const modelToggle = document.getElementById('model-toggle');
        
        console.log('Found simulation button:', !!simulationButton);
        console.log('Found model toggle:', !!modelToggle);
        
        if (simulationButton) {
            simulationButton.addEventListener('click', runWeatherSimulation);
            console.log('Added click listener to simulation button');
        }
        
        if (modelToggle) {
            modelToggle.addEventListener('change', function() {
                useMLModel = this.checked;
                console.log('Model toggle changed to:', useMLModel ? 'ML' : 'JS');
                
                // Update model indicator
                const modelIndicator = document.getElementById('model-indicator');
                if (modelIndicator) {
                    const badgeClass = useMLModel ? 'badge--success' : 'badge--primary';
                    const badgeText = useMLModel ? 'Python ML Model' : 'JavaScript Model';
                    modelIndicator.innerHTML = `<span class="badge ${badgeClass}">${badgeText}</span>`;
                }
            });
        }
    }
    
    async function runWeatherSimulation() {
        console.log('Running weather simulation...');
        const resultsContainer = document.getElementById('simulation-results');
        if (!resultsContainer) {
            console.error('Results container not found!');
            return;
        }
        
        // Show loading state
        resultsContainer.style.display = 'block';
        showLoadingState();
        
        try {
            // Get weather data (simulate or fetch from API)
            const weatherData = await getWeatherData();
            console.log('Weather data:', weatherData);
            
            // Run enhanced Monte Carlo simulation with API integration
            const results = await runEnhancedMonteCarloSimulation(weatherData);
            console.log('Simulation results:', results);
            
            // Display results
            displaySimulationResults(results);
            
            // Create chart
            setTimeout(() => createRiskChart(results.lossDistribution), 100);
            
        } catch (error) {
            console.error('Simulation error:', error);
            showErrorState(error.message);
        }
    }
    
    function showLoadingState() {
        console.log('Showing loading state...');
        const avgLoss = document.getElementById('avg-loss');
        const worstCase = document.getElementById('worst-case');
        const bestCase = document.getElementById('best-case');
        const riskCategory = document.getElementById('risk-category');
        
        console.log('Found elements:', {
            avgLoss: !!avgLoss,
            worstCase: !!worstCase,
            bestCase: !!bestCase,
            riskCategory: !!riskCategory
        });
        
        if (avgLoss) avgLoss.textContent = 'Calculating...';
        if (worstCase) worstCase.textContent = 'Calculating...';
        if (bestCase) bestCase.textContent = 'Calculating...';
        if (riskCategory) riskCategory.textContent = 'Analyzing...';
    }
    
    function showErrorState(message) {
        const avgLoss = document.getElementById('avg-loss');
        if (avgLoss) {
            avgLoss.innerHTML = `<span style="color: var(--danger-color);">Error: ${message}</span>`;
        }
    }
    
    async function getWeatherData() {
        // For now, simulate weather data based on current conditions
        // In a real implementation, this would fetch from your weather API
        return {
            temperature: 28 + Math.random() * 8, // 28-36°C
            humidity: 65 + Math.random() * 25,   // 65-90%
            rainfall: Math.random() * 200,       // 0-200mm
            windSpeed: 5 + Math.random() * 15,   // 5-20 km/h
            season: getCurrentSeason()
        };
    }
    
    // New function to get crop loss risk using ML API when enabled
    async function getCropLossRiskFromAPI(weatherData) {
        if (!useMLModel) {
            // Use local JavaScript calculation
            return calculateLocalRisk(weatherData);
        }
        
        try {
            const response = await fetch('http://localhost:5000/predict', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    rainfall: weatherData.rainfall,
                    temperature: weatherData.temperature,
                    humidity: weatherData.humidity,
                    season: weatherData.season,
                    tempRange: Math.abs(weatherData.temperature - 25), // Simple temp range calc
                    heatStress: weatherData.temperature > 32 ? 1 : 0,
                    droughtCond: weatherData.rainfall < 100 ? 1 : 0,
                    elevation: 42, // Default elevation for Laguna
                    farm_data: {
                        soil_type: 'loam', // Default soil type
                        ndvi: 0.65 // Default NDVI
                    }
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('ML API response:', result);
            return result.risk || 0;
            
        } catch (error) {
            console.warn('ML API unavailable, falling back to local calculation:', error);
            return calculateLocalRisk(weatherData);
        }
    }
    
    // Local risk calculation (JavaScript fallback)
    function calculateLocalRisk(weatherData) {
        let riskScore = 0;
        
        // Temperature stress
        if (weatherData.temperature > 32) {
            riskScore += (weatherData.temperature - 32) * 2;
        }
        if (weatherData.temperature < 20) {
            riskScore += (20 - weatherData.temperature) * 1.5;
        }
        
        // Rainfall stress
        if (weatherData.rainfall < 50) {
            riskScore += (50 - weatherData.rainfall) * 0.3;
        }
        if (weatherData.rainfall > 300) {
            riskScore += (weatherData.rainfall - 300) * 0.2;
        }
        
        // Humidity stress
        if (weatherData.humidity > 85) {
            riskScore += (weatherData.humidity - 85) * 0.5;
        }
        if (weatherData.humidity < 60) {
            riskScore += (60 - weatherData.humidity) * 0.3;
        }
        
        // Seasonal adjustments
        if (weatherData.season === 'wet') {
            riskScore *= 1.2; // Higher disease pressure
        } else if (weatherData.season === 'dry') {
            riskScore *= 0.8; // Lower disease but drought stress
        }
        
        return Math.min(100, Math.max(0, riskScore));
    }
    
    function getCurrentSeason() {
        const month = new Date().getMonth() + 1;
        if (month >= 6 && month <= 8) return 'wet';
        if (month >= 12 || month <= 2) return 'dry';
        return 'transition';
    }
    
    function runMonteCarloSimulation(weatherData) {
        const iterations = 1000;
        const lossDistribution = [];
        
        // Get base risk from API or local calculation
        const baseRisk = 25; // Will be updated in async function
        
        for (let i = 0; i < iterations; i++) {
            // Add variability to weather data
            const tempVariation = weatherData.temperature + (Math.random() - 0.5) * 4;
            const humidityVariation = weatherData.humidity + (Math.random() - 0.5) * 10;
            const rainfallVariation = Math.max(0, weatherData.rainfall + (Math.random() - 0.5) * 50);
            
            const variationData = {
                temperature: tempVariation,
                humidity: humidityVariation,
                rainfall: rainfallVariation,
                season: weatherData.season
            };
            
            // Calculate risk for this iteration
            const lossPercentage = calculateLocalRisk(variationData);
            lossDistribution.push(lossPercentage);
        }
        
        // Calculate statistics
        const sortedLosses = [...lossDistribution].sort((a, b) => a - b);
        const avgLoss = lossDistribution.reduce((sum, val) => sum + val, 0) / lossDistribution.length;
        const medianLoss = sortedLosses[Math.floor(sortedLosses.length / 2)];
        const worstCase = sortedLosses[Math.floor(sortedLosses.length * 0.95)]; // 95th percentile
        const bestCase = sortedLosses[Math.floor(sortedLosses.length * 0.05)]; // 5th percentile
        
        // Determine risk category
        let riskLevel, riskColor;
        if (avgLoss < 10) {
            riskLevel = "Low Risk";
            riskColor = "#28a745";
        } else if (avgLoss < 25) {
            riskLevel = "Moderate Risk";
            riskColor = "#007bff";
        } else if (avgLoss < 50) {
            riskLevel = "High Risk";
            riskColor = "#ffc107";
        } else {
            riskLevel = "Severe Risk";
            riskColor = "#dc3545";
        }
        
        return {
            avgLoss: Math.round(avgLoss * 10) / 10,
            medianLoss: Math.round(medianLoss * 10) / 10,
            worstCase: Math.round(worstCase * 10) / 10,
            bestCase: Math.round(bestCase * 10) / 10,
            riskLevel,
            riskColor,
            lossDistribution,
            weatherData
        };
    }
    
    // Enhanced simulation with API integration
    async function runEnhancedMonteCarloSimulation(weatherData) {
        const iterations = 1000;
        const lossDistribution = [];
        
        // Get a few base risk calculations using API/local method
        const baseRisk = await getCropLossRiskFromAPI(weatherData);
        console.log(`Base risk from ${useMLModel ? 'ML API' : 'JavaScript'}: ${baseRisk}%`);
        
        for (let i = 0; i < iterations; i++) {
            // Add variability around the base risk
            const variation = (Math.random() - 0.5) * 20; // ±10% variation
            const lossPercentage = Math.min(100, Math.max(0, baseRisk + variation));
            lossDistribution.push(lossPercentage);
        }
        
        // Calculate statistics
        const sortedLosses = [...lossDistribution].sort((a, b) => a - b);
        const avgLoss = lossDistribution.reduce((sum, val) => sum + val, 0) / lossDistribution.length;
        const medianLoss = sortedLosses[Math.floor(sortedLosses.length / 2)];
        const worstCase = sortedLosses[Math.floor(sortedLosses.length * 0.95)];
        const bestCase = sortedLosses[Math.floor(sortedLosses.length * 0.05)];
        
        // Determine risk category
        let riskLevel, riskColor;
        if (avgLoss < 10) {
            riskLevel = "Low Risk";
            riskColor = "#28a745";
        } else if (avgLoss < 25) {
            riskLevel = "Moderate Risk";
            riskColor = "#007bff";
        } else if (avgLoss < 50) {
            riskLevel = "High Risk";
            riskColor = "#ffc107";
        } else {
            riskLevel = "Severe Risk";
            riskColor = "#dc3545";
        }
        
        return {
            avgLoss: Math.round(avgLoss * 10) / 10,
            medianLoss: Math.round(medianLoss * 10) / 10,
            worstCase: Math.round(worstCase * 10) / 10,
            bestCase: Math.round(bestCase * 10) / 10,
            riskLevel,
            riskColor,
            lossDistribution,
            weatherData,
            modelUsed: useMLModel ? 'Python ML Model' : 'JavaScript Model'
        };
    }
    
    function displaySimulationResults(results) {
        const avgLoss = document.getElementById('avg-loss');
        const worstCase = document.getElementById('worst-case');
        const bestCase = document.getElementById('best-case');
        const riskCategory = document.getElementById('risk-category');
        const recommendationsContainer = document.getElementById('recommendations-container');
        
        if (avgLoss) {
            avgLoss.innerHTML = `<span style="color: ${results.riskColor}; font-weight: bold;">${results.avgLoss}%</span>`;
        }
        
        if (worstCase) {
            worstCase.innerHTML = `<span style="color: #dc3545; font-weight: bold;">${results.worstCase}%</span>`;
        }
        
        if (bestCase) {
            bestCase.innerHTML = `<span style="color: #28a745; font-weight: bold;">${results.bestCase}%</span>`;
        }
        
        if (riskCategory) {
            riskCategory.innerHTML = `<span style="color: ${results.riskColor}; font-weight: bold;">${results.riskLevel}</span>`;
        }
        
        // Generate recommendations
        if (recommendationsContainer) {
            const recommendations = generateRecommendations(results);
            recommendationsContainer.innerHTML = `
                <div class="recommendations-card">
                    <h4 style="color: var(--primary-color); margin-bottom: 1rem;">
                        <span style="margin-right: 0.5rem;">💡</span>
                        Recommendations
                        <small style="font-size: 0.7em; color: var(--text-secondary);">
                            (${results.modelUsed || 'JavaScript Model'})
                        </small>
                    </h4>
                    <div class="recommendations-list">
                        ${recommendations.map(rec => `
                            <div class="recommendation-item">
                                <span class="recommendation-icon">${rec.icon}</span>
                                <span class="recommendation-text">${rec.text}</span>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }
    }
    
    function generateRecommendations(results) {
        const recommendations = [];
        const weather = results.weatherData;
        
        if (weather.temperature > 32) {
            recommendations.push({
                icon: "🌡️",
                text: "High temperature detected. Consider shade nets or early morning irrigation."
            });
        }
        
        if (weather.rainfall < 50) {
            recommendations.push({
                icon: "💧", 
                text: "Low rainfall expected. Implement water conservation measures."
            });
        }
        
        if (weather.humidity > 85) {
            recommendations.push({
                icon: "🍃",
                text: "High humidity may increase disease risk. Monitor for fungal infections."
            });
        }
        
        if (results.avgLoss > 25) {
            recommendations.push({
                icon: "🛡️",
                text: "Consider crop insurance or diversification strategies."
            });
        }
        
        if (results.avgLoss < 10) {
            recommendations.push({
                icon: "✅",
                text: "Conditions are favorable for good crop yields."
            });
        }
        
        return recommendations;
    }
    
    function createRiskChart(lossDistribution) {
        const canvas = document.getElementById('risk-distribution-chart');
        if (!canvas || !window.Chart) return;
        
        // Clear any existing chart
        if (window.riskChart) {
            window.riskChart.destroy();
        }
        
        const ctx = canvas.getContext('2d');
        
        // Create histogram data
        const bins = 20;
        const binSize = 100 / bins;
        const histogram = new Array(bins).fill(0);
        
        lossDistribution.forEach(loss => {
            const binIndex = Math.min(bins - 1, Math.floor(loss / binSize));
            histogram[binIndex]++;
        });
        
        const labels = [];
        for (let i = 0; i < bins; i++) {
            labels.push(`${(i * binSize).toFixed(0)}%-${((i + 1) * binSize).toFixed(0)}%`);
        }
        
        window.riskChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Frequency',
                    data: histogram,
                    backgroundColor: 'rgba(54, 162, 235, 0.6)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Crop Loss Risk Distribution'
                    },
                    legend: {
                        display: false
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
                            text: 'Loss Percentage'
                        }
                    }
                }
            }
        });
    }
});
