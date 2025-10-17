# PALAYAN Active Typhoon Simulation Guide

## Overview
The enhanced typhoon simulator now includes active simulation capabilities, custom path creation, and real-time damage calculation based on your agricultural data. This guide explains how to use all the new features.

## 🌪️ Active Simulation Features

### 1. Real-Time Simulation Mode
**What it does:** Simulates typhoon progression in real-time, calculating damage every 5 seconds (representing 3-hour intervals in simulation time).

**How to use:**
1. Select a typhoon from the dropdown or create a custom path
2. Click "Start Real-Time" button
3. Watch as the typhoon moves automatically and damages farms in real-time
4. Receive instant alerts when farms reach critical damage levels (>50%)
5. Click "Stop" to pause the real-time simulation

**Benefits:**
- Immediate damage assessment
- Real-time alerts for emergency response
- Continuous monitoring of economic losses
- Live statistics updates

### 2. Custom Typhoon Path Creation
**What it does:** Allows you to draw your own typhoon path on the map with custom wind speeds for each point.

**Step-by-step process:**
1. Click "Create Path" button
2. Adjust the wind speed slider (60-300 km/h) for the current point
3. Click anywhere on the map to add path points
4. Each point will use the current wind speed setting
5. Add at least 2 points to create a valid path
6. Click "Finish" to create the custom typhoon
7. Use "Clear" to remove all points and start over

**Features:**
- Variable wind speeds along the path
- Visual markers for each path point
- Real-time path status (shows number of points)
- Remove individual points by clicking their popup
- Automatic pressure and radius calculations based on wind speed

### 3. Enhanced Damage Calculation
**What it does:** Calculates detailed crop damage based on multiple agricultural factors.

**Damage factors considered:**
- **Wind Speed:** Primary damage factor (60-300 km/h range)
- **Crop Stage:** Different vulnerability levels
  - Seedling: 30% more vulnerable
  - Tillering: 10% more vulnerable
  - Flowering: 20% more vulnerable
  - Grain Filling: Normal vulnerability
  - Maturity: 20% less vulnerable
- **Soil Type:** Affects wind resistance
  - Clay: 10% more resistant
  - Loam: Normal resistance
  - Sandy: 20% less resistant
- **Distance from Typhoon:** Wind speed decreases with distance

**Damage calculation formula:**
```
Base Damage = Wind Speed Category Damage
Stage Modifier = Crop Stage Vulnerability
Soil Modifier = Soil Type Resistance
Final Damage = Base Damage × Stage Modifier × Soil Modifier
```

## 🎯 Interactive Features

### Farm Management
- **View Damage History:** Click "View History" on any farm popup
- **Reset Farm Damage:** Click "Reset" to clear damage for testing
- **Real-time Updates:** Farm markers change color based on damage level
  - Green: No damage (0%)
  - Yellow: Light damage (5-20%)
  - Orange: Moderate damage (20-40%)
  - Orange-Red: High damage (40-60%)
  - Red: Severe damage (60-80%)
  - Dark Red: Critical damage (80%+)

### Live Statistics
The system provides real-time statistics including:
- **Affected Farms:** Number of farms with damage vs total farms
- **Average Damage:** Overall damage percentage across all farms
- **Total Economic Loss:** Sum of all economic losses in Philippine Pesos
- **Individual Farm Data:** Per-farm damage and economic impact

## 🗺️ Map Controls

### Layer Toggles
- **Wind Speed Zones:** Shows color-coded wind intensity circles
- **Damage Heatmap:** Visual representation of crop damage intensity
- **Pressure System:** (Future feature) Shows pressure gradients

### Animation Controls
- **Play/Pause:** Control animation playback
- **Reset:** Return to beginning of simulation
- **Speed Control:** Adjust animation speed (0.5x to 3x)
- **Progress Bar:** Shows current frame and total frames

## 📊 Damage Analysis

### Wind Damage Categories
Based on the Saffir-Simpson scale adapted for rice crops:

| Wind Speed (km/h) | Category | Base Damage | Impact on Rice |
|-------------------|----------|-------------|----------------|
| 60-90 | Tropical Storm | 5-15% | Light leaf damage |
| 90-120 | Category 1 | 15-30% | Moderate lodging |
| 120-150 | Category 2 | 30-50% | Severe lodging |
| 150-180 | Category 3 | 50-70% | Heavy crop loss |
| 180-220 | Category 4 | 70-85% | Extreme damage |
| 220+ | Category 5 | 85-95% | Total devastation |

### Economic Loss Calculation
```
Economic Loss = (Damage %) × Farm Area (ha) × Expected Yield (4.5 t/ha) × Rice Price (₱35,000/t)
```

**Example:**
- 2.5 hectare farm
- 60% damage
- Expected yield: 4.5 tons/hectare
- Rice price: ₱35,000/ton
- Economic Loss = 60% × 2.5 × 4.5 × ₱35,000 = ₱236,250

## 🚨 Alert System

### Damage Alerts
The system automatically generates alerts when:
- Any farm reaches >50% damage (High damage alert)
- Economic losses exceed critical thresholds
- Multiple farms in an area are affected

### Notification Types
- **Info:** General information (blue)
- **Success:** Successful operations (green)
- **Warning:** Important notices (yellow)
- **Danger:** Critical alerts (red)

## 🎮 Usage Scenarios

### Scenario 1: Testing Historical Typhoons
1. Select "Typhoon Yolanda (Haiyan) 2013" from dropdown
2. Click "Play" to see historical damage patterns
3. Analyze which areas were most affected
4. Use data for disaster preparedness planning

### Scenario 2: Creating Emergency Response Plans
1. Click "Create Path" to simulate potential typhoon tracks
2. Set high wind speeds (200+ km/h) for worst-case scenarios
3. Use "Real-Time" mode to see immediate impact assessment
4. Identify critical evacuation areas and response priorities

### Scenario 3: Agricultural Planning
1. Create moderate typhoon paths (120-150 km/h)
2. Test different crop stages to find optimal planting times
3. Analyze soil type performance for farm location decisions
4. Calculate potential insurance needs based on economic losses

## 🔧 Technical Features

### Data Persistence
- Custom typhoon paths are temporarily stored in browser session
- Damage history is maintained for each farm during simulation
- Statistics are updated in real-time and displayed continuously

### Performance Optimization
- Efficient distance calculations using Haversine formula
- Progressive damage calculation (only increases, never decreases)
- Optimized rendering for smooth animations
- Responsive design for mobile and desktop use

### Integration with Existing Systems
- Uses the same rice farm data as the main PALAYAN platform
- Compatible with existing damage calculation algorithms
- Integrates with the PALAYAN prediction models
- Exports data in formats compatible with disaster management systems

## 🎯 Best Practices

### For Emergency Managers
1. **Pre-Storm Planning:** Use custom paths to simulate potential tracks
2. **Real-Time Monitoring:** Use real-time mode during actual events
3. **Damage Assessment:** Review farm-by-farm impact data post-storm
4. **Resource Allocation:** Use economic loss data for aid distribution

### For Farmers
1. **Seasonal Planning:** Test different planting schedules
2. **Crop Selection:** Compare damage for different growth stages
3. **Insurance Planning:** Use economic loss calculations for coverage decisions
4. **Farm Management:** Understand soil type impacts on vulnerability

### For Researchers
1. **Model Validation:** Compare simulated damage with actual events
2. **Climate Studies:** Analyze patterns across multiple typhoon scenarios
3. **Agricultural Resilience:** Test adaptation strategies
4. **Policy Development:** Use data to support agricultural policies

## 🔮 Future Enhancements

### Planned Features
- **Multi-Typhoon Scenarios:** Simulate multiple storms simultaneously
- **Climate Change Integration:** Include sea level rise and increased intensity
- **Advanced Soil Modeling:** More detailed soil type classifications
- **Satellite Data Integration:** Real-time NDVI and weather data
- **Machine Learning Predictions:** AI-powered damage forecasting

### Data Integration
- **Real Weather Data:** Connect to live weather APIs
- **Farm Registry:** Integration with official agricultural databases
- **Economic Models:** Updated rice pricing and yield data
- **Insurance Systems:** Direct integration with agricultural insurance

## 🆘 Troubleshooting

### Common Issues
1. **Map not loading:** Check internet connection and refresh page
2. **Custom path not working:** Ensure at least 2 points are added
3. **Simulation running slowly:** Reduce animation speed or disable layers
4. **Damage not calculating:** Verify typhoon is selected and playing

### Performance Tips
- Close unused browser tabs to free memory
- Disable damage heatmap for better performance
- Use lower animation speeds for complex simulations
- Clear browser cache if experiencing issues

## 📞 Support

For technical support or feature requests:
- Check the main PALAYAN documentation
- Review calculation methodology in PALAYAN_CALCULATION_DOCUMENTATION.md
- Contact the development team through the main platform

---

**Last Updated:** December 2024  
**Version:** Enhanced Simulation v2.0  
**Platform:** PALAYAN Agricultural Decision Support System
