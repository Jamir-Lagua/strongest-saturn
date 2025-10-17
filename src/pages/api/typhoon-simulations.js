// Typhoon Simulation API endpoint
export async function POST({ request }) {
  try {
    const body = await request.json();
    const { action, data } = body;
    
    switch (action) {
      case 'save':
        return handleSaveSimulation(data);
      case 'load':
        return handleLoadSimulations();
      case 'delete':
        return handleDeleteSimulation(data.id);
      default:
        return new Response(JSON.stringify({ error: 'Invalid action' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
    }
  } catch (error) {
    console.error('Typhoon simulation API error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function GET() {
  try {
    return handleLoadSimulations();
  } catch (error) {
    console.error('Error loading simulations:', error);
    return new Response(JSON.stringify({ error: 'Failed to load simulations' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function handleSaveSimulation(simulationData) {
  // In a real application, you would save to a database
  // For now, we'll just validate the data and return success
  
  const requiredFields = ['name', 'windSpeed', 'stormRadius', 'path', 'damageAssessment'];
  const missingFields = requiredFields.filter(field => !simulationData[field]);
  
  if (missingFields.length > 0) {
    return new Response(JSON.stringify({ 
      error: `Missing required fields: ${missingFields.join(', ')}` 
    }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }
  
  // Validate simulation data
  if (simulationData.path.length < 2) {
    return new Response(JSON.stringify({ 
      error: 'Typhoon path must have at least 2 points' 
    }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }
  
  const savedSimulation = {
    id: Date.now(),
    ...simulationData,
    savedAt: new Date().toISOString(),
    version: '1.0'
  };
  
  return new Response(JSON.stringify({ 
    success: true, 
    message: 'Simulation saved successfully',
    simulation: savedSimulation
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}

async function handleLoadSimulations() {
  // In a real application, you would load from a database
  // For now, return sample simulations
  const sampleSimulations = [
    {
      id: 1,
      name: "Hurricane Rolly",
      windSpeed: 185,
      stormRadius: 75,
      movementSpeed: 20,
      rainfallIntensity: 200,
      path: [
        [14.1, 121.0],
        [14.2, 121.2],
        [14.3, 121.4]
      ],
      damageAssessment: {
        totalArea: { affected: 45.2, low: 10.5, moderate: 20.1, high: 14.6 },
        averageDamagePercent: 67.3,
        economicImpact: 1200000
      },
      savedAt: new Date(Date.now() - 86400000).toISOString() // 1 day ago
    },
    {
      id: 2,
      name: "Typhoon Ulysses",
      windSpeed: 150,
      stormRadius: 60,
      movementSpeed: 15,
      rainfallIntensity: 150,
      path: [
        [14.0, 121.1],
        [14.2, 121.3],
        [14.4, 121.5]
      ],
      damageAssessment: {
        totalArea: { affected: 32.7, low: 15.2, moderate: 12.3, high: 5.2 },
        averageDamagePercent: 42.8,
        economicImpact: 850000
      },
      savedAt: new Date(Date.now() - 172800000).toISOString() // 2 days ago
    }
  ];
  
  return new Response(JSON.stringify({ 
    success: true, 
    simulations: sampleSimulations 
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}

async function handleDeleteSimulation(simulationId) {
  // In a real application, you would delete from a database
  return new Response(JSON.stringify({ 
    success: true, 
    message: 'Simulation deleted successfully' 
  }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
}
