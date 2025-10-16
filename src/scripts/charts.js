// Charts Initialization Module
document.addEventListener('DOMContentLoaded', () => {
    // Declare Chart to prevent TypeScript errors
    /** @type {any} */
    const Chart = window.Chart;

    // Modern chart styling configuration
    const chartDefaults = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false // We'll use custom legends
            },
            tooltip: {
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                titleColor: '#1a202c',
                bodyColor: '#4a5568',
                borderColor: '#e2e8f0',
                borderWidth: 1,
                cornerRadius: 8,
                titleFont: {
                    family: 'Space Grotesk',
                    weight: 600
                },
                bodyFont: {
                    family: 'Space Grotesk'
                }
            }
        },
        scales: {
            x: {
                grid: {
                    color: 'rgba(226, 232, 240, 0.5)',
                    drawBorder: false
                },
                ticks: {
                    font: {
                        family: 'Space Grotesk',
                        size: 12
                    },
                    color: '#718096'
                }
            },
            y: {
                grid: {
                    color: 'rgba(226, 232, 240, 0.5)',
                    drawBorder: false
                },
                ticks: {
                    font: {
                        family: 'Space Grotesk',
                        size: 12
                    },
                    color: '#718096'
                }
            }
        }
    };

    initializeProductionChart();
    initializeImportChart();
    initializeFeatureImportanceCharts();
    initializeChartControls();
    
    // Initialize the rice production trend chart
    function initializeProductionChart() {
        const chartElement = document.getElementById('productionChart');
        if (!chartElement) return;
        
        const ctx = chartElement.getContext('2d');
        if (!ctx) return;
        
        // Data from PSA dataset
        const years = [2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022];
        const production = [11793, 12059, 12405, 11870, 11528, 12607, 12469, 12305, 12619, 13054, 12921];
        const imports = [1041, 398, 1087, 1478, 605, 885, 2002, 3118, 2219, 2967, 3863];
        
        const productionChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: years,
                datasets: [
                    {
                        label: 'Production (000 MT)',
                        data: production,
                        borderColor: '#059669',
                        backgroundColor: 'rgba(5, 150, 105, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.3,
                        pointBackgroundColor: '#059669',
                        pointBorderColor: '#ffffff',
                        pointBorderWidth: 2,
                        pointRadius: 6,
                        pointHoverRadius: 8
                    },
                    {
                        label: 'Imports (000 MT)',
                        data: imports,
                        borderColor: '#2563eb',
                        backgroundColor: 'rgba(37, 99, 235, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.3,
                        pointBackgroundColor: '#2563eb',
                        pointBorderColor: '#ffffff',
                        pointBorderWidth: 2,
                        pointRadius: 6,
                        pointHoverRadius: 8
                    }
                ]
            },
            options: {
                ...chartDefaults,
                plugins: {
                    ...chartDefaults.plugins,
                    tooltip: {
                        ...chartDefaults.plugins.tooltip,
                        callbacks: {
                            title: function(context) {
                                return `Year ${context[0].label}`;
                            },
                            label: function(context) {
                                const value = context.parsed.y.toLocaleString();
                                return `${context.dataset.label}: ${value}`;
                            }
                        }
                    }
                },
                scales: {
                    ...chartDefaults.scales,
                    y: {
                        ...chartDefaults.scales.y,
                        beginAtZero: false,
                        title: {
                            display: true,
                            text: 'Thousand Metric Tons',
                            font: {
                                family: 'Space Grotesk',
                                weight: 500,
                                size: 12
                            },
                            color: '#718096'
                        }
                    },
                    x: {
                        ...chartDefaults.scales.x,
                        title: {
                            display: true,
                            text: 'Year',
                            font: {
                                family: 'Space Grotesk',
                                weight: 500,
                                size: 12
                            },
                            color: '#718096'
                        }
                    }
                }
            }
        });

        // Store chart instance for controls
        window.productionChartInstance = productionChart;
    }
    
    // Initialize the import ratio chart
    function initializeImportChart() {
        const chartElement = document.getElementById('importChart');
        if (!chartElement) return;
        
        const ctx = chartElement.getContext('2d');
        if (!ctx) return;
        
        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Domestic Production', 'Imports'],
                datasets: [{
                    data: [83, 17],
                    backgroundColor: ['#059669', '#2563eb'],
                    borderWidth: 0,
                    hoverOffset: 8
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
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        titleColor: '#1a202c',
                        bodyColor: '#4a5568',
                        borderColor: '#e2e8f0',
                        borderWidth: 1,
                        cornerRadius: 8,
                        titleFont: {
                            family: 'Space Grotesk',
                            weight: 600
                        },
                        bodyFont: {
                            family: 'Space Grotesk'
                        },
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.parsed}%`;
                            }
                        }
                    }
                },
                cutout: '60%'
            }
        });
    }

    // Initialize chart controls
    function initializeChartControls() {
        const chartControls = document.querySelectorAll('[data-chart-view]');
        chartControls.forEach(button => {
            button.addEventListener('click', function() {
                const view = this.getAttribute('data-chart-view');
                updateChartView(view);
                
                // Update active button
                chartControls.forEach(btn => btn.classList.remove('active', 'btn-primary'));
                chartControls.forEach(btn => btn.classList.add('btn-outline-primary'));
                this.classList.remove('btn-outline-primary');
                this.classList.add('btn-primary', 'active');
            });
        });
    }

    // Update chart view based on selection
    function updateChartView(view) {
        const chart = window.productionChartInstance;
        if (!chart) return;

        const datasets = chart.data.datasets;
        
        switch(view) {
            case 'production':
                datasets[0].hidden = false;
                datasets[1].hidden = true;
                break;
            case 'imports':
                datasets[0].hidden = true;
                datasets[1].hidden = false;
                break;
            case 'combined':
            default:
                datasets[0].hidden = false;
                datasets[1].hidden = false;
                break;
        }
        
        chart.update('active');
    }
    
    // Initialize both feature importance charts
    function initializeFeatureImportanceCharts() {
        const features = ['Rainfall', 'Temperature', 'Growing Season', 'Humidity', 'Wind', 'Elevation', 'Heat Stress'];
        const importance = [25.4, 22.8, 19.5, 14.2, 8.1, 6.3, 3.7];
        
        const radarConfig = {
            type: 'radar',
            data: {
                labels: features,
                datasets: [{
                    label: 'Feature Importance (%)',
                    data: importance,
                    backgroundColor: 'rgba(5, 150, 105, 0.15)',
                    borderColor: '#059669',
                    borderWidth: 3,
                    pointBackgroundColor: '#059669',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7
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
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        titleColor: '#1a202c',
                        bodyColor: '#4a5568',
                        borderColor: '#e2e8f0',
                        borderWidth: 1,
                        cornerRadius: 8,
                        titleFont: {
                            family: 'Space Grotesk',
                            weight: 600
                        },
                        bodyFont: {
                            family: 'Space Grotesk'
                        },
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.parsed.r}%`;
                            }
                        }
                    }
                },
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 30,
                        grid: {
                            color: 'rgba(226, 232, 240, 0.5)'
                        },
                        angleLines: {
                            color: 'rgba(226, 232, 240, 0.5)'
                        },
                        pointLabels: {
                            font: {
                                family: 'Space Grotesk',
                                size: 11
                            },
                            color: '#718096'
                        },
                        ticks: {
                            display: false
                        }
                    }
                }
            }
        };

        // First chart - in RiceSupplyData
        const chartSupplyElement = document.getElementById('featureImportanceChartSupply');
        if (chartSupplyElement) {
            const ctxSupply = chartSupplyElement.getContext('2d');
            if (ctxSupply) {
                new Chart(ctxSupply, radarConfig);
            }
        }

        // Second chart - in SimulationPanel
        const chartSimulationElement = document.getElementById('featureImportanceChartSimulation');
        if (chartSimulationElement) {
            const ctxSimulation = chartSimulationElement.getContext('2d');
            if (ctxSimulation) {
                new Chart(ctxSimulation, radarConfig);
            }
        }
    }

    // Add smooth animations
    Chart.defaults.animation.duration = 800;
    Chart.defaults.animation.easing = 'easeInOutQuart';

    // Add click effects for stat cards
    function addStatCardEffects() {
        const statCards = document.querySelectorAll('.stat-card');
        statCards.forEach(card => {
            card.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-6px)';
            });
            
            card.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(-4px)';
            });
        });
    }

    // Add hover effects for analysis cards
    function addAnalysisCardEffects() {
        const analysisCards = document.querySelectorAll('.analysis-card');
        analysisCards.forEach(card => {
            card.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-4px)';
            });
            
            card.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(-2px)';
            });
        });
    }

    // Initialize all effects
    addStatCardEffects();
    addAnalysisCardEffects();

    // Add smooth scroll behavior
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});