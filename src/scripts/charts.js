// Charts Initialization Module
document.addEventListener('DOMContentLoaded', () => {
    // Declare Chart to prevent TypeScript errors
    /** @type {any} */
    const Chart = window.Chart;

    initializeProductionChart();
    initializeImportChart();
    initializeFeatureImportanceCharts();
    
    // Initialize the rice production trend chart
    function initializeProductionChart() {
        const chartElement = document.getElementById('productionChart');
        if (!chartElement) return;
        
        const ctx = chartElement.getContext('2d');
        if (!ctx) return;
        
        // Data from your PSA dataset
        const years = [2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022];
        const production = [11793, 12059, 12405, 11870, 11528, 12607, 12469, 12305, 12619, 13054, 12921];
        const imports = [1041, 398, 1087, 1478, 605, 885, 2002, 3118, 2219, 2967, 3863];
        
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: years,
                datasets: [
                    {
                        label: 'Production (000 MT)',
                        data: production,
                        borderColor: 'rgba(40, 167, 69, 1)',
                        backgroundColor: 'rgba(40, 167, 69, 0.1)',
                        borderWidth: 2,
                        fill: true
                    },
                    {
                        label: 'Imports (000 MT)',
                        data: imports,
                        borderColor: 'rgba(0, 123, 255, 1)',
                        backgroundColor: 'rgba(0, 123, 255, 0.1)',
                        borderWidth: 2,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                plugins: {
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        title: {
                            display: true,
                            text: 'Thousand Metric Tons'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Year'
                        }
                    }
                }
            }
        });
    }
    
    // Initialize the import ratio chart
    function initializeImportChart() {
        const chartElement = document.getElementById('importChart');
        if (!chartElement) return;
        
        const ctx = chartElement.getContext('2d');
        if (!ctx) return;
        
        // Calculate average ratios from your data
        new Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['Domestic Production', 'Imports'],
                datasets: [{
                    data: [83, 17],
                    backgroundColor: ['rgba(40, 167, 69, 0.7)', 'rgba(0, 123, 255, 0.7)'],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }
    
    // Initialize both feature importance charts
    function initializeFeatureImportanceCharts() {
        // First chart - in RiceSupplyData
        const chartSupplyElement = document.getElementById('featureImportanceChartSupply');
        if (chartSupplyElement) {
            const ctxSupply = chartSupplyElement.getContext('2d');
            if (ctxSupply) {
                new Chart(ctxSupply, {
                    type: 'radar',
                    data: {
                        labels: ['Rainfall', 'Temperature', 'Growing Season', 'Humidity', 'Wind', 'Elevation', 'Heat Stress'],
                        datasets: [{
                            label: 'Feature Importance',
                            data: [25.4, 22.8, 19.5, 14.2, 8.1, 6.3, 3.7],
                            backgroundColor: 'rgba(40, 167, 69, 0.2)',
                            borderColor: 'rgba(40, 167, 69, 0.8)',
                            pointBackgroundColor: 'rgba(40, 167, 69, 1)',
                            pointBorderColor: '#fff',
                            pointHoverBackgroundColor: '#fff',
                            pointHoverBorderColor: 'rgba(40, 167, 69, 1)'
                        }]
                    },
                    options: {
                        elements: {
                            line: {
                                borderWidth: 3
                            }
                        },
                        scales: {
                            r: {
                                angleLines: {
                                    display: true
                                },
                                suggestedMin: 0,
                                suggestedMax: 30
                            }
                        }
                    }
                });
            }
        }

        // Second chart - in SimulationPanel
        const chartSimulationElement = document.getElementById('featureImportanceChartSimulation');
        if (chartSimulationElement) {
            const ctxSimulation = chartSimulationElement.getContext('2d');
            if (ctxSimulation) {
                new Chart(ctxSimulation, {
                    type: 'radar',
                    data: {
                        labels: ['Rainfall', 'Temperature', 'Growing Season', 'Humidity', 'Wind', 'Elevation', 'Heat Stress'],
                        datasets: [{
                            label: 'Feature Importance',
                            data: [25.4, 22.8, 19.5, 14.2, 8.1, 6.3, 3.7],
                            backgroundColor: 'rgba(40, 167, 69, 0.2)',
                            borderColor: 'rgba(40, 167, 69, 0.8)',
                            pointBackgroundColor: 'rgba(40, 167, 69, 1)',
                            pointBorderColor: '#fff',
                            pointHoverBackgroundColor: '#fff',
                            pointHoverBorderColor: 'rgba(40, 167, 69, 1)'
                        }]
                    },
                    options: {
                        elements: {
                            line: {
                                borderWidth: 3
                            }
                        },
                        scales: {
                            r: {
                                angleLines: {
                                    display: true
                                },
                                suggestedMin: 0,
                                suggestedMax: 30
                            }
                        }
                    }
                });
            }
        }
    }
});