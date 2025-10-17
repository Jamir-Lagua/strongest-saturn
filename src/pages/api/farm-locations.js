export function GET() {
  // Sample farm data with different soil types and NDVI values
  const farms = [
    {
      soil_type: 'clay',
      estimated_hectares: 24.5,
      ndvi: 0.72,
      coordinates: [121.1546, 14.1498]
    },
    {
      soil_type: 'sandy_loam',
      estimated_hectares: 18.2,
      ndvi: 0.48,
      coordinates: [121.2235, 14.2109]
    },
    {
      soil_type: 'clay',
      estimated_hectares: 31.7,
      ndvi: 0.65,
      coordinates: [121.0897, 14.0765]
    },
    {
      soil_type: 'loam',
      estimated_hectares: 15.3,
      ndvi: 0.58,
      coordinates: [121.3175, 14.1834]
    },
    {
      soil_type: 'sandy_loam',
      estimated_hectares: 22.8,
      ndvi: 0.37,
      coordinates: [121.1923, 14.1342]
    }
  ];
  
  return new Response(JSON.stringify(farms), {
    status: 200,
    headers: {
      "Content-Type": "application/json"
    }
  });
}