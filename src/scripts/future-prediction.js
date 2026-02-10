// Future Prediction Script
// Fetches and displays AI-generated future weather predictions

let predictionsChart = null;

document.addEventListener('DOMContentLoaded', function() {
    loadFuturePredictions();
});

async function loadFuturePredictions() {
    const loadingEl = document.getElementById('prediction-loading');
    const errorEl = document.getElementById('prediction-error');
    const contentEl = document.getElementById('prediction-content');
    const errorMessageEl = document.getElementById('prediction-error-message');
    
    try {
        // Fetch predictions from API
        const response = await fetch('http://localhost:5000/predict/future');
        
        if (!response.ok) {
            throw new Error(`API returned status ${response.status}`);
        }
        
        const data = await response.json();
        
        if (!data.success || !data.predictions) {
            throw new Error(data.error || 'Invalid response format');
        }
        
        // Hide loading, show content
        loadingEl.style.display = 'none';
        errorEl.style.display = 'none';
        contentEl.style.display = 'block';
        
        // Display predictions
        displayPredictions(data.predictions);
        
    } catch (error) {
        console.error('Error loading predictions:', error);
        
        // Show error message
        loadingEl.style.display = 'none';
        contentEl.style.display = 'none';
        errorEl.style.display = 'block';
        
        if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
            errorMessageEl.textContent = 'Unable to connect to the prediction API. Please ensure the API server is running on port 5000.';
        } else if (error.message.includes('404')) {
            errorMessageEl.textContent = 'Predictions have not been generated yet. Please train the time-series model first.';
        } else {
            errorMessageEl.textContent = `Error: ${error.message}`;
        }
    }
}

function displayPredictions(predictions) {
    // Calculate summary statistics
    const totalRainfall = predictions.reduce((sum, p) => sum + p.RAINFALL, 0);
    const avgTemp = predictions.reduce((sum, p) => sum + p.TMEAN, 0) / predictions.length;
    const avgHumidity = predictions.reduce((sum, p) => sum + p.RH, 0) / predictions.length;
    
    // Determine prediction range
    const numMonths = predictions.length;
    const years = [...new Set(predictions.map(p => p.YEAR))];
    const yearRange = years.length > 1 ? `${years[0]}-${years[years.length-1]}` : years[0];
    
    // Display summary cards
    document.getElementById('pred-total-rainfall').textContent = totalRainfall.toFixed(1);
    document.getElementById('pred-avg-temp').textContent = avgTemp.toFixed(1);
    document.getElementById('pred-avg-humidity').textContent = avgHumidity.toFixed(1);
    
    // Update header with dynamic range
    const headerEl = document.querySelector('#prediction-content h4');
    if (headerEl) {
        headerEl.innerHTML = `<i class="bi bi-graph-up"></i> AI Predictions (${numMonths} months: ${yearRange})`;
    }
    
    // Group predictions by year
    const predictionsByYear = {};
    predictions.forEach((pred, index) => {
        if (!predictionsByYear[pred.YEAR]) {
            predictionsByYear[pred.YEAR] = [];
        }
        predictionsByYear[pred.YEAR].push({ ...pred, index });
    });
    
    // Create accordion for each year
    const accordion = document.getElementById('predictions-accordion');
    accordion.innerHTML = '';
    
    Object.keys(predictionsByYear).sort().forEach((year, yearIndex) => {
        const yearPredictions = predictionsByYear[year];
        const accordionItem = document.createElement('div');
        accordionItem.className = 'accordion-item';
        
        const headerId = `heading-${year}`;
        const collapseId = `collapse-${year}`;
        const isFirstYear = yearIndex === 0;
        
        accordionItem.innerHTML = `
            <h2 class="accordion-header" id="${headerId}">
                <button class="accordion-button ${isFirstYear ? '' : 'collapsed'}" type="button" 
                        data-bs-toggle="collapse" data-bs-target="#${collapseId}" 
                        aria-expanded="${isFirstYear}" aria-controls="${collapseId}">
                    <i class="bi bi-calendar3 me-2"></i> Year ${year} (${yearPredictions.length} months)
                </button>
            </h2>
            <div id="${collapseId}" class="accordion-collapse collapse ${isFirstYear ? 'show' : ''}" 
                 aria-labelledby="${headerId}" data-bs-parent="#predictions-accordion">
                <div class="accordion-body">
                    <div class="table-responsive">
                        <table class="table table-hover table-sm mb-0">
                            <thead class="table-success">
                                <tr>
                                    <th>Month</th>
                                    <th>Rainfall (mm)</th>
                                    <th>Avg. Temp (°C)</th>
                                    <th>Max Temp (°C)</th>
                                    <th>Min Temp (°C)</th>
                                    <th>Humidity (%)</th>
                                    <th class="text-center">Confidence</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${yearPredictions.map(pred => {
                                    const monthsFromStart = pred.index + 1;
                                    let confidenceBadge = '';
                                    if (monthsFromStart <= 12) {
                                        confidenceBadge = '<span class="badge bg-success" title="High accuracy (R² ~0.82)">HIGH</span>';
                                    } else if (monthsFromStart <= 24) {
                                        confidenceBadge = '<span class="badge bg-warning text-dark" title="Moderate accuracy (R² ~0.50-0.60)">MODERATE</span>';
                                    } else {
                                        confidenceBadge = '<span class="badge bg-secondary" title="Lower accuracy (R² ~0.30-0.40)">TREND</span>';
                                    }
                                    
                                    let rowClass = '';
                                    if ([6, 7, 8, 9].includes(pred.MONTH)) {
                                        rowClass = 'table-primary';
                                    }
                                    
                                    return `
                                        <tr class="${rowClass}">
                                            <td><strong>${pred.MONTH_NAME}</strong></td>
                                            <td>${pred.RAINFALL.toFixed(1)}</td>
                                            <td>${pred.TMEAN.toFixed(1)}</td>
                                            <td>${pred.TMAX.toFixed(1)}</td>
                                            <td>${pred.TMIN.toFixed(1)}</td>
                                            <td>${pred.RH.toFixed(1)}</td>
                                            <td class="text-center">${confidenceBadge}</td>
                                        </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
        
        accordion.appendChild(accordionItem);
    });
    
    // Create chart
    createPredictionsChart(predictions);
    
    // Create validation comparison chart
    createValidationComparisonChart(predictions);
}

function createPredictionsChart(predictions) {
    const ctx = document.getElementById('predictions-chart');
    if (!ctx) return;
    
    // Destroy existing chart
    if (predictionsChart) {
        predictionsChart.destroy();
    }
    
    // Prepare data
    const labels = predictions.map(p => `${p.MONTH_NAME.substring(0, 3)} ${p.YEAR}`);
    const rainfallData = predictions.map(p => p.RAINFALL);
    const tempData = predictions.map(p => p.TMEAN);
    const humidityData = predictions.map(p => p.RH);
    
    // Create new chart
    predictionsChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Rainfall (mm)',
                    data: rainfallData,
                    borderColor: 'rgb(13, 110, 253)',
                    backgroundColor: 'rgba(13, 110, 253, 0.1)',
                    yAxisID: 'y',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Temperature (°C)',
                    data: tempData,
                    borderColor: 'rgb(255, 193, 7)',
                    backgroundColor: 'rgba(255, 193, 7, 0.1)',
                    yAxisID: 'y1',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Humidity (%)',
                    data: humidityData,
                    borderColor: 'rgb(13, 202, 240)',
                    backgroundColor: 'rgba(13, 202, 240, 0.1)',
                    yAxisID: 'y2',
                    tension: 0.4,
                    fill: true,
                    hidden: true  // Hidden by default to reduce clutter
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: {
                    position: 'top',
                },
                title: {
                    display: true,
                    text: 'AI-Generated Weather Forecast (Next 12 Months)',
                    font: {
                        size: 14,
                        weight: 'bold'
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            if (context.parsed.y !== null) {
                                label += context.parsed.y.toFixed(1);
                            }
                            return label;
                        }
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Month'
                    }
                },
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: {
                        display: true,
                        text: 'Rainfall (mm)'
                    },
                    beginAtZero: true
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                        display: true,
                        text: 'Temperature (°C)'
                    },
                    grid: {
                        drawOnChartArea: false
                    },
                    min: 20,
                    max: 35
                },
                y2: {
                    type: 'linear',
                    display: false,
                    position: 'right',
                    min: 0,
                    max: 100
                }
            }
        }
    });
}

async function createValidationComparisonChart(futurePredictions) {
    try {
        // Fetch validation data for 2022
        const validationResponse = await fetch('http://localhost:5000/historical/2022');
        if (!validationResponse.ok) {
            console.warn('Could not load 2022 validation data');
            return;
        }
        
        const validationData = await validationResponse.json();
        if (!validationData.success || !validationData.data) {
            return;
        }
        
        const actual2022 = validationData.data;
        
        // Get predicted values for 2022 from validation results
        const validationResultsResponse = await fetch('/models/ts_validation_results.json');
        let predicted2022 = null;
        
        if (validationResultsResponse.ok) {
            const validationResults = await validationResultsResponse.json();
            // We'll need to reconstruct predictions or use stored ones
            // For now, we'll use a simplified approach showing actual 2022 data
        }
        
        const ctx = document.getElementById('validation-comparison-chart');
        if (!ctx) return;
        
        // Prepare labels (2022 months + future months)
        const months2022 = actual2022.map(d => d.MONTH_NAME?.substring(0, 3) || `M${d.MONTH}`);
        const futureLabels = futurePredictions.slice(0, 12).map(p => `${p.MONTH_NAME.substring(0, 3)} ${p.YEAR}`);
        const allLabels = [...months2022, ...futureLabels];
        
        // Prepare data
        const actual2022Rainfall = actual2022.map(d => d.RAINFALL);
        const futurePredictedRainfall = futurePredictions.slice(0, 12).map(p => p.RAINFALL);
        const allRainfall = [...actual2022Rainfall, ...futurePredictedRainfall];
        
        const actual2022Temp = actual2022.map(d => d.TMEAN);
        const futurePredictedTemp = futurePredictions.slice(0, 12).map(p => p.TMEAN);
        const allTemp = [...actual2022Temp, ...futurePredictedTemp];
        
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: allLabels,
                datasets: [
                    {
                        label: '2022 Actual Rainfall (mm)',
                        data: [...actual2022Rainfall, ...Array(futurePredictedRainfall.length).fill(null)],
                        borderColor: 'rgb(25, 135, 84)',
                        backgroundColor: 'rgba(25, 135, 84, 0.1)',
                        borderWidth: 3,
                        yAxisID: 'y',
                        tension: 0.4,
                        fill: false
                    },
                    {
                        label: 'Future Predicted Rainfall (mm)',
                        data: [...Array(actual2022Rainfall.length).fill(null), ...futurePredictedRainfall],
                        borderColor: 'rgb(13, 110, 253)',
                        backgroundColor: 'rgba(13, 110, 253, 0.1)',
                        borderWidth: 2,
                        borderDash: [5, 5],
                        yAxisID: 'y',
                        tension: 0.4,
                        fill: false
                    },
                    {
                        label: '2022 Actual Temperature (°C)',
                        data: [...actual2022Temp, ...Array(futurePredictedTemp.length).fill(null)],
                        borderColor: 'rgb(220, 53, 69)',
                        backgroundColor: 'rgba(220, 53, 69, 0.1)',
                        borderWidth: 2,
                        yAxisID: 'y1',
                        tension: 0.4,
                        fill: false
                    },
                    {
                        label: 'Future Predicted Temperature (°C)',
                        data: [...Array(actual2022Temp.length).fill(null), ...futurePredictedTemp],
                        borderColor: 'rgb(255, 193, 7)',
                        backgroundColor: 'rgba(255, 193, 7, 0.1)',
                        borderWidth: 2,
                        borderDash: [5, 5],
                        yAxisID: 'y1',
                        tension: 0.4,
                        fill: false
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                interaction: {
                    mode: 'index',
                    intersect: false
                },
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    title: {
                        display: true,
                        text: '2022 Validation (Actual) vs Future Predictions',
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                let label = context.dataset.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                if (context.parsed.y !== null) {
                                    label += context.parsed.y.toFixed(1);
                                }
                                return label;
                            }
                        }
                    },
                    annotation: {
                        annotations: {
                            line1: {
                                type: 'line',
                                xMin: actual2022Rainfall.length - 0.5,
                                xMax: actual2022Rainfall.length - 0.5,
                                borderColor: 'rgba(0, 0, 0, 0.3)',
                                borderWidth: 2,
                                borderDash: [10, 5],
                                label: {
                                    display: true,
                                    content: '2022 | Future',
                                    position: 'start'
                                }
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Month'
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'Rainfall (mm)'
                        },
                        beginAtZero: true
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Temperature (°C)'
                        },
                        grid: {
                            drawOnChartArea: false
                        },
                        min: 20,
                        max: 35
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error creating validation comparison chart:', error);
    }
}

// Optional: Add refresh button functionality
function refreshPredictions() {
    document.getElementById('prediction-loading').style.display = 'block';
    document.getElementById('prediction-content').style.display = 'none';
    document.getElementById('prediction-error').style.display = 'none';
    loadFuturePredictions();
}
