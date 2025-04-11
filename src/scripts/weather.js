// Weather API Module
document.addEventListener('DOMContentLoaded', async () => {
    // Initialize range input displays
    const rainfallValue = document.getElementById('rainfall-value');
    const tempValue = document.getElementById('temp-value');
    const humidityValue = document.getElementById('humidity-value');
    const rainfallInput = document.getElementById('rainfall-input');
    const tempInput = document.getElementById('temp-input');
    const humidityInput = document.getElementById('humidity-input');
    
    if (rainfallValue && rainfallInput) {
        rainfallValue.textContent = rainfallInput.value + 'mm';
        rainfallInput.addEventListener('input', (e) => {
            const target = e.target;
            if (rainfallValue && target) {
                rainfallValue.textContent = target.value + 'mm';
            }
        });
    }
    
    if (tempValue && tempInput) {
        tempValue.textContent = tempInput.value + '°C';
        tempInput.addEventListener('input', (e) => {
            const target = e.target;
            if (tempValue && target) {
                tempValue.textContent = target.value + '°C';
            }
        });
    }
    
    if (humidityValue && humidityInput) {
        humidityValue.textContent = humidityInput.value + '%';
        humidityInput.addEventListener('input', (e) => {
            const target = e.target;
            if (humidityValue && target) {
                humidityValue.textContent = target.value + '%';
            }
        });
    }
    
    // API setup
    const apiKey = '66b6707a3e7c479990155255250104';
    const location = { lat: 14.2085, lng: 121.1746, name: 'Laguna' };
    window.currentWeatherData = null;

    // Fetch current weather for the hero section
    try {
        const currentResponse = await fetch(`https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${location.lat},${location.lng}`);
        const currentData = await currentResponse.json();
        window.currentWeatherData = currentData;
        
        const currentWeatherElement = document.getElementById('current-weather');
        if (currentWeatherElement && currentData.current) {
            currentWeatherElement.innerHTML = `
                <div class="d-flex align-items-center justify-content-center">
                    <img src="${currentData.current.condition.icon}" alt="${currentData.current.condition.text}" width="64" height="64">
                    <div class="ms-3 text-start">
                        <h2 class="mb-0">${currentData.current.temp_c}°C</h2>
                        <p class="mb-0">${currentData.current.condition.text}</p>
                    </div>
                </div>
                <div class="row mt-3">
                    <div class="col-6 text-start">
                        <p class="mb-1"><i class="fas fa-tint me-2"></i>Humidity: ${currentData.current.humidity}%</p>
                        <p class="mb-0"><i class="fas fa-wind me-2"></i>Wind: ${currentData.current.wind_kph} kph</p>
                    </div>
                    <div class="col-6 text-start">
                        <p class="mb-1"><i class="fas fa-water me-2"></i>Rain: ${currentData.current.precip_mm} mm</p>
                        <p class="mb-0"><i class="fas fa-sun me-2"></i>UV: ${currentData.current.uv}</p>
                    </div>
                </div>
            `;
        }
    } catch (error) {
        console.error('Failed to fetch current weather:', error);
        const currentWeatherElement = document.getElementById('current-weather');
        if (currentWeatherElement) {
            currentWeatherElement.innerHTML = '<p class="text-danger">Failed to load current weather data</p>';
        }
    }

    // Fetch 7-day weather forecast
    try {
        const forecastResponse = await fetch(`https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${location.lat},${location.lng}&days=7`);
        const forecastData = await forecastResponse.json();
        
        const forecastContainer = document.getElementById('weather-forecast');
        const loadingElement = document.getElementById('weather-forecast-loading');
        const containerElement = document.getElementById('weather-forecast-container');
        
        if (forecastContainer && loadingElement && containerElement && forecastData && forecastData.forecast) {
            // Generate forecast boxes for each day
            let forecastHTML = '';
            
            forecastData.forecast.forecastday.forEach((day, index) => {
                // Determine weather icon class based on condition
                let weatherIconClass = 'fa-cloud';
                const condition = day.day.condition.text.toLowerCase();
                
                if (condition.includes('sun') || condition.includes('clear')) {
                    weatherIconClass = 'fa-sun';
                } else if (condition.includes('rain') || condition.includes('drizzle')) {
                    weatherIconClass = 'fa-cloud-rain';
                } else if (condition.includes('storm') || condition.includes('thunder')) {
                    weatherIconClass = 'fa-bolt';
                } else if (condition.includes('snow')) {
                    weatherIconClass = 'fa-snowflake';
                } else if (condition.includes('fog') || condition.includes('mist')) {
                    weatherIconClass = 'fa-smog';
                } else if (condition.includes('cloud')) {
                    weatherIconClass = 'fa-cloud';
                }
                
                // Convert background color based on rain probability
                const rainChance = day.day.daily_chance_of_rain;
                let bgColorClass = 'bg-success';
                
                if (rainChance > 70) {
                    bgColorClass = 'bg-primary';
                } else if (rainChance > 40) {
                    bgColorClass = 'bg-info text-dark';
                } else if (rainChance > 20) {
                    bgColorClass = 'bg-warning text-dark';
                } else {
                    bgColorClass = 'bg-success';
                }
                
                const date = new Date(day.date);
                const dayName = date.toLocaleDateString('en-US', {weekday: 'short'});
                const dayNumber = date.getDate();
                
                // Generate HTML for this day
                forecastHTML += `
                    <div class="col">
                        <div class="card h-100 forecast-card">
                            <div class="card-header ${bgColorClass} text-white text-center py-2">
                                <strong>Day ${index + 1} - ${dayName} ${dayNumber}</strong>
                            </div>
                            <div class="card-body p-2 text-center">
                                <div class="weather-icon mb-2">
                                    <i class="fas ${weatherIconClass} fa-2x"></i>
                                </div>
                                <h5 class="mb-1">${day.day.avgtemp_c}°C</h5>
                                <p class="small mb-2">${day.day.condition.text}</p>
                                <div class="d-flex justify-content-between">
                                    <small><i class="fas fa-tint text-primary"></i> ${rainChance}%</small>
                                    <small><i class="fas fa-wind"></i> ${day.day.maxwind_kph}kph</small>
                                </div>
                            </div>
                            <div class="card-footer p-1 text-center bg-light">
                                <small class="text-muted">${day.day.mintemp_c}°C - ${day.day.maxtemp_c}°C</small>
                            </div>
                        </div>
                    </div>
                `;
            });
            
            // Update the UI
            forecastContainer.innerHTML = forecastHTML;
            if (loadingElement) loadingElement.style.display = 'none';
            if (containerElement) containerElement.style.display = 'block';
        } else {
            throw new Error('Invalid forecast data');
        }
    } catch (error) {
        console.error('Failed to fetch weather forecast:', error);
        const loadingElement = document.getElementById('weather-forecast-loading');
        if (loadingElement) {
            loadingElement.innerHTML = '<p class="text-danger">Failed to load 7-day weather forecast. Please try again later.</p>';
        }
    }
    
    // Use current weather button
    const useCurrentWeatherBtn = document.getElementById('use-current-weather');
    if (useCurrentWeatherBtn) {
        useCurrentWeatherBtn.addEventListener('click', () => {
            if (window.currentWeatherData && window.currentWeatherData.current) {
                if (rainfallInput) {
                    rainfallInput.value = Math.min(800, Math.max(0, window.currentWeatherData.current.precip_mm * 30)).toString();
                    if (rainfallValue) rainfallValue.textContent = rainfallInput.value + 'mm';
                }
                
                if (tempInput) {
                    tempInput.value = Math.min(35, Math.max(24, window.currentWeatherData.current.temp_c)).toString();
                    if (tempValue) tempValue.textContent = tempInput.value + '°C';
                }
                
                if (humidityInput) {
                    humidityInput.value = Math.min(95, Math.max(60, window.currentWeatherData.current.humidity)).toString();
                    if (humidityValue) humidityValue.textContent = humidityInput.value + '%';
                }
                
                // Set season based on current month
                const seasonInput = document.getElementById('season-input');
                if (seasonInput) {
                    const currentMonth = new Date().getMonth() + 1; // JavaScript months are 0-indexed
                    const isWetSeason = currentMonth >= 6 && currentMonth <= 11;
                    seasonInput.value = isWetSeason ? 'wet' : 'dry';
                }
            }
        });
    }
});