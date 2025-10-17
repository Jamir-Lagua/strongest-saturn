"""
Enhanced Weather Service for PALAYAN Platform
============================================

This module provides enhanced weather functionality by integrating with the 
Philippines Weather Data Collector service.
"""

import sys
import os
import requests
import json
import random
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any
import logging

# Weather service configuration
WEATHER_SERVICE_AVAILABLE = False  # Set to True when external weather service is available

# Fallback functions for when external weather service is not available
def is_weather_service_available() -> bool:
    """Check if external weather service is available"""
    return False  # Always return False for now

def get_weather_for_palayan_simulation() -> Dict[str, Any]:
    """Fallback function for simulation weather data"""
    return {
        'temperature': 27.5,
        'humidity': 82.0,
        'precipitation': 2.5,
        'wind_speed': 3.2,
        'solar_radiation': 22.0,
        'location': 'Los Baños, Laguna',
        'timestamp': datetime.now().isoformat()
    }

def get_weather_for_ml_training() -> List[Dict]:
    """Fallback function for ML training weather data"""
    return []

logger = logging.getLogger(__name__)

class EnhancedWeatherService:
    """Enhanced weather service with multiple data sources"""
    
    def __init__(self):
        self.weather_api_key = "8b16dc849cd74aa191772208252504"  # Replace with actual key
        self.fallback_weather_data = {
            'temperature': 27.5,
            'humidity': 82.0,
            'precipitation': 2.5,
            'wind_speed': 3.2,
            'solar_radiation': 22.0,
            'location': 'Los Baños, Laguna',
            'timestamp': datetime.now().isoformat()
        }
    
    def get_current_weather(self, location: str = "Los Baños") -> Dict[str, Any]:
        """Get current weather with fallback to multiple sources"""
        
        # For now, external weather service is not available, so use fallback
        if WEATHER_SERVICE_AVAILABLE and is_weather_service_available():
            # Future: Add external weather service integration here
            logger.info(f"External weather service not yet implemented")
        
        # Try WeatherAPI.com as fallback
        try:
            weather_data = self._get_weather_from_api(location)
            if weather_data:
                logger.info(f"Weather data obtained from WeatherAPI.com")
                return weather_data
        except Exception as e:
            logger.warning(f"WeatherAPI.com failed: {e}")
        
        # Use fallback data
        logger.info("Using fallback weather data")
        return self.fallback_weather_data
    
    def get_historical_weather(self, location: str = "Los Baños", days: int = 30) -> List[Dict]:
        """Get historical weather data"""
        
        # For now, external weather service is not available, so use synthetic data
        if WEATHER_SERVICE_AVAILABLE and is_weather_service_available():
            # Future: Add external weather service integration here
            logger.info(f"External weather service not yet implemented")
        
        # Generate synthetic historical data as fallback
        logger.info("Generating synthetic historical weather data")
        return self._generate_synthetic_historical_data(days)
    
    def get_weather_for_simulation(self) -> Dict[str, Any]:
        """Get weather data formatted for simulation"""
        
        if WEATHER_SERVICE_AVAILABLE and is_weather_service_available():
            try:
                return get_weather_for_palayan_simulation()
            except Exception as e:
                logger.warning(f"Simulation weather data failed: {e}")
        
        return self.fallback_weather_data
    
    def get_weather_for_ml_model(self, days: int = 365) -> List[Dict]:
        """Get weather data formatted for machine learning models"""
        
        if WEATHER_SERVICE_AVAILABLE and is_weather_service_available():
            try:
                return get_weather_for_ml_training()
            except Exception as e:
                logger.warning(f"ML weather data failed: {e}")
        
        # Generate synthetic data for ML training
        return self._generate_synthetic_ml_data(days)
    
    def _format_weather_data(self, raw_data: Dict) -> Dict[str, Any]:
        """Format weather data for consistency"""
        return {
            'temperature': raw_data.get('temperature', 27.5),
            'humidity': raw_data.get('humidity', 82.0),
            'precipitation': raw_data.get('precipitation', 2.5),
            'wind_speed': raw_data.get('wind_speed', 3.2),
            'solar_radiation': raw_data.get('solar_radiation', 22.0),
            'pressure': raw_data.get('pressure', 1013.25),
            'location': raw_data.get('location', 'Los Baños, Laguna'),
            'timestamp': raw_data.get('timestamp', datetime.now().isoformat()),
            'data_source': raw_data.get('data_source', 'unknown')
        }
    
    def _get_weather_from_api(self, location: str) -> Optional[Dict]:
        """Get weather from WeatherAPI.com"""
        try:
            # This is a simplified example - you would need to implement actual API calls
            # For now, return None to trigger fallback
            return None
            
        except Exception as e:
            logger.error(f"WeatherAPI.com request failed: {e}")
            return None
    
    def _generate_synthetic_historical_data(self, days: int) -> List[Dict]:
        """Generate synthetic historical weather data"""
        import random
        
        historical_data = []
        base_date = datetime.now() - timedelta(days=days)
        
        for i in range(days):
            date = base_date + timedelta(days=i)
            
            # Generate realistic weather patterns for Philippines
            temp = 25 + random.uniform(-3, 5) + 2 * (0.5 - abs(i % 365 - 182.5) / 365)  # Seasonal variation
            humidity = 75 + random.uniform(-15, 20)
            precipitation = np.random.exponential(2.0) if random.random() < 0.3 else 0  # 30% chance of rain
            wind_speed = 2 + random.uniform(0, 4)
            solar_radiation = 18 + random.uniform(-3, 8)
            
            historical_data.append({
                'date': date.isoformat(),
                'temperature': round(temp, 1),
                'humidity': round(humidity, 1),
                'precipitation': round(precipitation, 1),
                'wind_speed': round(wind_speed, 1),
                'solar_radiation': round(solar_radiation, 1),
                'location': 'Los Baños, Laguna'
            })
        
        return historical_data
    
    def _generate_synthetic_ml_data(self, days: int) -> List[Dict]:
        """Generate synthetic data for ML training"""
        return self._generate_synthetic_historical_data(days)
    
    def get_service_status(self) -> Dict[str, Any]:
        """Get weather service status"""
        status = {
            'external_weather_service': WEATHER_SERVICE_AVAILABLE and is_weather_service_available(),
            'weather_api_fallback': bool(self.weather_api_key),
            'fallback_data': True,
            'last_updated': datetime.now().isoformat()
        }
        
        return status

# Global instance
enhanced_weather_service = EnhancedWeatherService()

# Convenience functions for PALAYAN integration
def get_current_weather_for_palayan():
    """Get current weather for PALAYAN platform"""
    return enhanced_weather_service.get_current_weather()

def get_historical_weather_for_palayan(days=30):
    """Get historical weather for PALAYAN platform"""
    return enhanced_weather_service.get_historical_weather(days=days)

def get_weather_for_simulation():
    """Get weather data for simulation"""
    return enhanced_weather_service.get_weather_for_simulation()

def get_weather_for_ml():
    """Get weather data for machine learning"""
    return enhanced_weather_service.get_weather_for_ml_model()

def get_weather_service_status():
    """Get weather service status"""
    return enhanced_weather_service.get_service_status()
