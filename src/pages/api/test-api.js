export async function GET() {
  try {
    // Test basic API functionality
    const testResponse = {
      message: "PALAYAN Model Evaluation API is working!",
      timestamp: new Date().toISOString(),
      version: "1.0",
      endpoints: [
        "/api/model-metrics",
        "/api/feature-importance", 
        "/api/performance-history",
        "/api/residuals-data",
        "/api/model-info"
      ],
      status: "healthy"
    };

    return new Response(JSON.stringify(testResponse), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
      },
    });

  } catch (error) {
    return new Response(JSON.stringify({
      error: 'API test failed',
      message: error.message
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }
}