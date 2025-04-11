import subprocess
import os
import sys

def main():
    print("Starting PALAYAN API Server...")
    
    # Create models directory if it doesn't exist
    if not os.path.exists('models'):
        os.makedirs('models')
        print("Created models directory")
    
    # Create virtual environment if it doesn't exist
    if not os.path.exists('venv'):
        print("Creating virtual environment...")
        subprocess.run([sys.executable, "-m", "venv", "venv"])
    
    # Determine the Python executable path in the virtual environment
    if os.name == 'nt':  # Windows
        python_executable = os.path.join("venv", "Scripts", "python.exe")
        pip_executable = os.path.join("venv", "Scripts", "pip.exe")
    else:  # macOS/Linux
        python_executable = os.path.join("venv", "bin", "python")
        pip_executable = os.path.join("venv", "bin", "pip")
    
    # Install requirements
    print("Installing requirements...")
    subprocess.run([pip_executable, "install", "-r", "api/requirements.txt"])
    
    # Run the API
    print("Starting API server...")
    subprocess.run([python_executable, "api/app.py"])

if __name__ == "__main__":
    main()