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
    
    // Populate table
    const tableBody = document.getElementById('predictions-table');
    tableBody.innerHTML = '';
    
    predictions.forEach((pred, index) => {
        const row = document.createElement('tr');
        
        // Highlight different seasons and confidence levels
        let rowClass = '';
        const monthsFromStart = index + 1;
        
        if ([6, 7, 8, 9].includes(pred.MONTH)) {
            rowClass = 'table-primary'; // Wet season
        }
        
        // Add confidence indicator based on time range
        let confidenceBadge = '';
        if (monthsFromStart <= 12) {
            confidenceBadge = '<span class="badge bg-success" title="High accuracy (R² ~0.82)">HIGH</span>';
        } else if (monthsFromStart <= 24) {
            confidenceBadge = '<span class="badge bg-warning text-dark" title="Moderate accuracy (R² ~0.50-0.60)">MODERATE</span>';
        } else {
            confidenceBadge = '<span class="badge bg-secondary" title="Lower accuracy (R² ~0.30-0.40)">TREND</span>';
        }
        
        row.className = rowClass;
        row.innerHTML = `
            <td><strong>${pred.MONTH_NAME}</strong></td>
            <td>${pred.YEAR}</td>
            <td>${pred.RAINFALL.toFixed(1)}</td>
            <td>${pred.TMEAN.toFixed(1)}</td>
            <td>${pred.TMAX.toFixed(1)}</td>
            <td>${pred.TMIN.toFixed(1)}</td>
            <td>${pred.RH.toFixed(1)}</td>
            <td class="text-center">${confidenceBadge}</td>
        `;
        tableBody.appendChild(row);
    });
    
    // Create chart
    createPredictionsChart(predictions);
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

// Optional: Add refresh button functionality
function refreshPredictions() {
    document.getElementById('prediction-loading').style.display = 'block';
    document.getElementById('prediction-content').style.display = 'none';
    document.getElementById('prediction-error').style.display = 'none';
    loadFuturePredictions();
}
