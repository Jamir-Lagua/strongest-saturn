# Philippine Farmland GeoJSON Data Collection Guide

## Overview

This comprehensive guide outlines the methodology for gathering Philippine farmland data in GeoJSON format with MultiPolygon geometries and detailed properties including locations, boundaries, crop types, asset values, vulnerability scores, and historical typhoon damage data.

## Data Sources and Access Methods

### 1. OpenStreetMap (Farmland Boundaries)

**Available Data**: 56,873 farm/farmland polygons across the Philippines

**Access Methods**:

#### Overpass API Query
```
[out:json][timeout:25];
(
  way["landuse"="farmland"](bbox:14.5,120.9,14.7,121.2);
  way["landuse"="farm"](bbox:14.5,120.9,14.7,121.2);
  way["crop"](bbox:14.5,120.9,14.7,121.2);
);
out geom;
```

**Endpoint**: `https://overpass-api.de/api/interpreter`

#### Alternative Sources
- **Geofabrik Extracts**: https://download.geofabrik.de/asia/philippines.html
- **HOT Export Tool**: https://data.humdata.org/dataset/hotosm_phl_buildings
- **Direct OSM API**: For specific area extracts

**Key OSM Tags**: `landuse=farmland`, `landuse=farm`, `crop=*`, `landuse=farmyard`

### 2. Sentinel-2 Satellite Data

**Resolution**: 10m-60m spatial resolution
**Temporal Resolution**: 5-day revisit frequency
**Coverage**: Complete Philippines

**Access Methods**:

#### Copernicus Data Space Ecosystem
- **URL**: https://dataspace.copernicus.eu/
- **Formats**: SAFE, GeoTIFF
- **Bands**: 13 spectral bands
- **Processing Levels**: L1C (Top-of-Atmosphere), L2A (Surface Reflectance)

#### Google Earth Engine
- **Collection**: COPERNICUS/S2_SR
- **Advantages**: Cloud computing, automated processing
- **Applications**: Crop classification, NDVI analysis, irrigation mapping

### 3. Philippine Statistics Authority (PSA) Data

**Coverage**: 280+ crops, national and provincial levels

**Access Points**:

#### PSA OpenStat Portal
- **URL**: https://openstat.psa.gov.ph/
- **Datasets**: Crops Production Survey, Palay and Corn Statistics
- **Format**: Excel, CSV

#### PSA GIS Data Portal
- **URL**: https://mapstat-psa.opendata.arcgis.com/
- **Format**: Shapefile, GeoJSON
- **Description**: Geospatial agricultural data

#### PalayStat System
- **URL**: https://www.data.pssc.org.ph/docs/palaystat/
- **Specialty**: Rice production data with 43 GIS visualizations

## GeoJSON Structure Specification

### Feature Geometry
```json
{
  "type": "MultiPolygon",
  "coordinates": [
    [
      [
        [longitude, latitude],
        [longitude, latitude],
        // ... boundary coordinates
      ]
    ]
  ]
}
```

### Required Properties Schema

#### Location Identifiers
- `farm_id`: Unique identifier
- `region`: Administrative region
- `province`: Province name
- `municipality`: Municipality name
- `barangay`: Barangay name

#### Boundary Information
- `area_hectares`: Farm area in hectares
- `perimeter_meters`: Boundary perimeter
- `boundary_source`: Data source (OpenStreetMap)
- `boundary_accuracy`: Spatial accuracy (±10m)
- `last_updated`: Data update timestamp

#### Crop Type Information
- `primary_crop`: Main crop type (rice, corn, etc.)
- `crop_variety`: Specific variety
- `secondary_crops`: Additional crops (array)
- `cropping_season`: Planting season
- `soil_type`: Soil classification
- `irrigation_type`: Irrigated/rainfed
- `farm_classification`: Scale classification

#### Asset Valuation
- `land_value_php_per_hectare`: Land value per hectare
- `total_asset_value_php`: Total farm asset value
- `crop_value_php_per_hectare`: Crop value per hectare
- `infrastructure_value_php`: Infrastructure value
- `valuation_date`: Valuation timestamp
- `valuation_method`: Method used

#### Vulnerability Scores
- `vulnerability_index`: Overall vulnerability (0-1 scale)
- `climate_vulnerability`: Object with specific risk scores
  - `flood_risk`: Flood vulnerability
  - `drought_risk`: Drought vulnerability
  - `typhoon_risk`: Typhoon vulnerability
  - `heat_stress_risk`: Heat stress vulnerability
  - `sea_level_rise_risk`: Sea level rise vulnerability

#### Historical Typhoon Damage
- `typhoon_damage_history`: Array of damage events
  - `event`: Typhoon name and year
  - `damage_php`: Financial damage in PHP
  - `recovery_time_months`: Recovery duration
  - `crop_loss_percentage`: Crop loss percentage

#### Recovery Statistics
- `average_recovery_time_months`: Average recovery time
- `recovery_success_rate`: Success rate (0-1 scale)
- `insurance_coverage`: Coverage type
- `government_support_received`: Support status

## Historical Typhoon Damage Data

### Recent Major Events (2024-2025)

#### Typhoon Kristine (2024)
- **Damage**: ₱6.20 billion
- **Affected Area**: 117,509 hectares
- **Production Loss**: 283,528 MT
- **Recovery Rate**: 65% of affected areas

#### Typhoon Carina (2024)
- **Damage**: ₱3.04 billion
- **Affected Area**: 56,839 hectares
- **Production Loss**: 30,644 MT
- **Recovery Rate**: 72.91% chance of recovery

#### Typhoons Pepito, Nika, Ofel (2024)
- **Damage**: ₱786 million
- **Affected Area**: 41,076 hectares
- **Production Loss**: 30,366 MT

### Recovery Time Analysis
- **Average Recovery Time**: 3-8 months
- **Factors Affecting Recovery**: Crop type, damage severity, government support
- **Typical Recovery Success Rate**: 65-85%

## Vulnerability Assessment Framework

### Climate Risk Vulnerability Assessment (CRVA)
- **Adopted by**: Department of Agriculture (2020)
- **Coverage**: 54 AMIA villages established
- **Components**: 
  - Exposure to climate hazards
  - Sensitivity of agricultural systems
  - Adaptive capacity of communities

### Vulnerability Scoring Methodology
- **Scale**: 0-1 (higher values indicate greater vulnerability)
- **Factors**: Flood probability, drought frequency, typhoon intensity, temperature variations
- **Data Sources**: Historical climate data, projection models, local assessments

## Asset Valuation Methodology

### Land Valuation Formula (LBP/DAR Standard)
**Primary Formula**: `LV = (CNI × 0.6) + (CS × 0.3) + (MV × 0.1)`

Where:
- **CNI**: Capitalized Net Income
- **CS**: Comparable Sales
- **MV**: Market Value

### Alternative Formulas
- **CS Missing**: `LV = (CNI × 0.9) + (MV × 0.1)`
- **CNI Missing**: `LV = (CS × 0.9) + (MV × 0.1)`
- **Both Missing**: `LV = MV × 2`

### Valuation Data Sources
- Land Bank of the Philippines (LBP)
- Department of Agrarian Reform (DAR)
- Bureau of Internal Revenue (BIR) zonal values
- Municipal assessor valuations

## Data Collection Workflow

### Phase 1: Spatial Data Acquisition
1. **Extract farmland boundaries** from OpenStreetMap using Overpass API
2. **Download Sentinel-2 imagery** for crop classification and monitoring
3. **Process satellite data** for vegetation indices and land use classification

### Phase 2: Statistical Data Integration
4. **Obtain PSA statistical data** for production and yield information
5. **Collect historical typhoon damage data** from DA reports
6. **Apply CRVA framework** for vulnerability scoring

### Phase 3: Valuation and Integration
7. **Calculate asset valuations** using LBP/DAR methodologies
8. **Integrate all data sources** into MultiPolygon GeoJSON format
9. **Validate data quality** and completeness

### Phase 4: Final Processing
10. **Apply coordinate system transformations** (WGS84)
11. **Generate final comprehensive farmland dataset**
12. **Quality assurance and documentation**

## Technical Specifications

### Coordinate Reference System
- **Primary CRS**: EPSG:4326 (WGS84 Geographic)
- **Units**: Decimal degrees
- **Precision**: 6 decimal places (±1 meter accuracy)

### File Format Standards
- **Format**: GeoJSON (.geojson)
- **Encoding**: UTF-8
- **Compression**: Optional GZIP compression for large datasets
- **Validation**: Against GeoJSON RFC 7946 specification

### Data Quality Standards
- **Geometry Accuracy**: ±10 meters for boundaries
- **Attribute Completeness**: >90% for required fields
- **Temporal Currency**: Updated within 12 months
- **Source Attribution**: Complete provenance tracking

## Applications and Use Cases

### Agricultural Planning
- Crop suitability mapping
- Irrigation system planning
- Mechanization feasibility studies

### Disaster Risk Management
- Vulnerability mapping
- Insurance premium calculation
- Emergency response planning

### Policy Development
- Land use planning
- Agricultural modernization programs
- Climate adaptation strategies

### Research Applications
- Climate change impact studies
- Agricultural productivity analysis
- Socioeconomic research

## Data Maintenance and Updates

### Update Frequency
- **Boundaries**: Annual or as needed
- **Crop Information**: Seasonal (2-3 times per year)
- **Asset Valuations**: Annual
- **Vulnerability Scores**: Bi-annual
- **Typhoon Damage**: Real-time after events

### Version Control
- Semantic versioning (e.g., 1.2.3)
- Change logs for major updates
- Backward compatibility considerations

### Data Validation
- Automated geometry validation
- Statistical consistency checks
- Cross-reference with official statistics
- Field verification for sample areas

## Limitations and Considerations

### Data Limitations
- OSM data completeness varies by region
- Satellite imagery affected by cloud cover
- Statistical data may have reporting delays
- Valuation methods may not capture all market factors

### Technical Considerations
- Large file sizes for comprehensive datasets
- Processing requirements for satellite imagery
- Network bandwidth for data downloads
- Storage requirements for historical data

### Legal and Ethical Considerations
- Data privacy for individual farmers
- Intellectual property rights
- Data sharing agreements
- Attribution requirements

## Contact and Support

For technical assistance with data collection and processing:
- **Department of Agriculture**: Geomatics and Remote Sensing Division
- **Philippine Statistics Authority**: GIS and Mapping Services
- **NAMRIA**: National mapping and GIS expertise
- **OpenStreetMap Philippines**: Community mapping support

---

*This guide represents the comprehensive methodology for creating detailed Philippine farmland GeoJSON datasets integrating multiple authoritative data sources for agricultural planning, disaster risk management, and policy development.*