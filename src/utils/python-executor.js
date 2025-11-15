/**
 * Python Executor Utility
 * Provides cross-platform Python execution with automatic venv detection
 * and validation. No more hardcoded paths!
 */

import { existsSync } from 'fs';
import { join } from 'path';
import { spawn } from 'child_process';

/**
 * Finds the Python executable in the following order:
 * 1. Virtual environment (venv) in project root
 * 2. System Python (if venv doesn't exist)
 * 3. Throws error if Python not found
 * 
 * @returns {Object} { executable: string, isVenv: boolean }
 */
export function findPythonExecutable() {
  const projectRoot = process.cwd();
  
  // Try virtual environment first
  const venvPaths = {
    win32: join(projectRoot, 'venv', 'Scripts', 'python.exe'),
    linux: join(projectRoot, 'venv', 'bin', 'python'),
    darwin: join(projectRoot, 'venv', 'bin', 'python')
  };
  
  const venvPath = venvPaths[process.platform] || venvPaths.linux;
  
  if (existsSync(venvPath)) {
    console.log(`✓ Found Python in virtual environment: ${venvPath}`);
    return { executable: venvPath, isVenv: true };
  }
  
  console.warn('⚠ Virtual environment not found, falling back to system Python');
  
  // Fall back to system Python
  const systemPython = process.platform === 'win32' ? 'python.exe' : 'python3';
  return { executable: systemPython, isVenv: false };
}

/**
 * Validates that the Python executable exists and is working
 * 
 * @param {string} pythonPath - Path to Python executable
 * @returns {Promise<Object>} { valid: boolean, version?: string, error?: string }
 */
export async function validatePython(pythonPath) {
  return new Promise((resolve) => {
    const pythonProcess = spawn(pythonPath, ['--version']);
    
    let output = '';
    let error = '';
    
    pythonProcess.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    pythonProcess.stderr.on('data', (data) => {
      // Python --version outputs to stderr in some versions
      output += data.toString();
      error += data.toString();
    });
    
    pythonProcess.on('close', (code) => {
      if (code === 0 && output.includes('Python')) {
        const version = output.trim();
        resolve({ valid: true, version });
      } else {
        resolve({ 
          valid: false, 
          error: error || 'Python validation failed' 
        });
      }
    });
    
    pythonProcess.on('error', (err) => {
      resolve({ 
        valid: false, 
        error: err.code === 'ENOENT' 
          ? 'Python not found in PATH' 
          : err.message 
      });
    });
  });
}

/**
 * Gets Python executable with validation
 * 
 * @returns {Promise<Object>} { executable: string, isVenv: boolean, version: string }
 * @throws {Error} If Python is not found or invalid
 */
export async function getPythonExecutable() {
  const { executable, isVenv } = findPythonExecutable();
  
  const validation = await validatePython(executable);
  
  if (!validation.valid) {
    throw new Error(
      `Python validation failed: ${validation.error}\n` +
      `Please ensure Python is installed and accessible.\n` +
      `Attempted to use: ${executable}`
    );
  }
  
  console.log(`✓ Python validated: ${validation.version}`);
  console.log(`✓ Using ${isVenv ? 'virtual environment' : 'system'} Python`);
  
  return {
    executable,
    isVenv,
    version: validation.version
  };
}

/**
 * Spawns a Python script with proper error handling
 * 
 * @param {string} scriptPath - Path to Python script
 * @param {Array<string>} args - Script arguments
 * @param {Object} options - spawn options
 * @returns {Promise<Object>} Python process with enhanced error handling
 */
export async function spawnPythonScript(scriptPath, args = [], options = {}) {
  const { executable, isVenv } = await getPythonExecutable();
  
  // Validate script exists
  if (!existsSync(scriptPath)) {
    throw new Error(`Python script not found: ${scriptPath}`);
  }
  
  const envInfo = isVenv ? 'venv' : 'system';
  console.log(`[Python Executor] Using ${envInfo} Python: ${executable}`);
  console.log(`[Python Executor] Executing: ${executable} ${scriptPath} ${args.join(' ')}`);
  
  const pythonProcess = spawn(executable, [scriptPath, ...args], {
    cwd: process.cwd(),
    ...options
  });
  
  // Store the executable info on the process for debugging
  pythonProcess.pythonExecutable = executable;
  pythonProcess.isVenv = isVenv;
  
  // Add helpful error context
  pythonProcess.on('error', (error) => {
    console.error('Python execution error:', error);
    if (error.code === 'ENOENT') {
      console.error(
        'Python not found. Please run setup_palayan.bat to configure the environment.'
      );
    }
  });
  
  return pythonProcess;
}

/**
 * Checks if virtual environment is properly configured
 * 
 * @returns {Promise<Object>} { configured: boolean, missingPackages?: Array<string> }
 */
export async function checkVenvConfiguration() {
  const { executable, isVenv } = findPythonExecutable();
  
  if (!isVenv) {
    return { 
      configured: false, 
      error: 'Virtual environment not found',
      suggestion: 'Run setup_palayan.bat to create virtual environment'
    };
  }
  
  // Check if required packages are installed
  return new Promise((resolve) => {
    const checkProcess = spawn(executable, [
      '-c',
      'import sklearn, pandas, joblib; print("OK")'
    ]);
    
    let output = '';
    
    checkProcess.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    checkProcess.on('close', (code) => {
      if (code === 0 && output.includes('OK')) {
        resolve({ configured: true });
      } else {
        resolve({
          configured: false,
          error: 'Required packages not installed',
          suggestion: 'Run: pip install -r requirements.txt'
        });
      }
    });
    
    checkProcess.on('error', () => {
      resolve({
        configured: false,
        error: 'Failed to check Python packages'
      });
    });
  });
}
