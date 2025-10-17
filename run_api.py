#!/usr/bin/env python3
"""
PALAYAN ML API Server Runner

This script starts the Flask API server for the PALAYAN crop loss prediction system.
The API provides machine learning-based predictions that can be called from the frontend.

Usage:
    python run_api.py

The server will start on http://localhost:5000
Main endpoint: POST /predict
Test endpoint: GET /test
"""

import sys
import os

# Add the api directory to the Python path
api_dir = os.path.join(os.path.dirname(__file__), 'api')
sys.path.insert(0, api_dir)

try:
    # Import the Flask app from the api directory
    from app import app
    
    if __name__ == '__main__':
        print("=" * 60)
        print("🌾 PALAYAN ML API Server")
        print("=" * 60)
        print("🚀 Starting Flask API server...")
        print("📍 Server will be available at: http://localhost:5000")
        print("🔍 Test endpoint: http://localhost:5000/test")
        print("🧠 Prediction endpoint: http://localhost:5000/predict")
        print("=" * 60)
        print()
        
        app.run(
            host='0.0.0.0',
            port=5000,
            debug=True,
            use_reloader=False  # Disable reloader to prevent double startup messages
        )
        
except ImportError as e:
    print("❌ Error importing Flask app:")
    print(f"   {e}")
    print()
    print("💡 Make sure you have installed the required dependencies:")
    print("   pip install flask flask-cors joblib numpy scikit-learn")
    sys.exit(1)
    
except Exception as e:
    print("❌ Error starting the API server:")
    print(f"   {e}")
    sys.exit(1)
