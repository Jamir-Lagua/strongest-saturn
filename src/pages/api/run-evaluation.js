import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { spawnPythonScript } from '../../utils/python-executor.js';

export async function POST() {
  try {
    console.log('Starting automatic model evaluation...');
    
    // Get the project root directory
    const projectRoot = process.cwd();
    const pythonScript = join(projectRoot, 'evaluate_model_dashboard.py');
    
    // Check if the evaluation script exists
    if (!existsSync(pythonScript)) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Evaluation script not found',
        message: 'The evaluate_model_dashboard.py script was not found in the project root.',
        details: `Looking for: ${pythonScript}`
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Execute the Python evaluation script with our utility
    console.log(`Executing Python script: ${pythonScript}`);
    
    return new Promise(async (resolve) => {
      let pythonProcess;
      
      try {
        pythonProcess = await spawnPythonScript(pythonScript, [], {
          cwd: projectRoot,
          stdio: ['pipe', 'pipe', 'pipe']
        });
      } catch (error) {
        console.error('Failed to start Python process:', error);
        resolve(new Response(JSON.stringify({
          success: false,
          error: 'Failed to start Python',
          details: error.message,
          message: 'Please ensure Python is installed and the virtual environment is configured. Run setup_palayan.bat to fix.'
        }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }));
        return;
      }
      
      let stdout = '';
      let stderr = '';
      
      pythonProcess.stdout.on('data', (data) => {
        stdout += data.toString();
        console.log('Python output:', data.toString());
      });
      
      pythonProcess.stderr.on('data', (data) => {
        stderr += data.toString();
        console.error('Python error:', data.toString());
      });
      
      pythonProcess.on('close', (code) => {
        console.log(`Python process exited with code: ${code}`);
        
        if (code === 0) {
          // Check if the evaluation was successful by looking for output files
          const metricsFile = join(projectRoot, 'exports', 'model_metrics.json');
          const evaluationSuccess = existsSync(metricsFile);
          
          if (evaluationSuccess) {
            resolve(new Response(JSON.stringify({
              success: true,
              message: 'Model evaluation completed successfully!',
              output: stdout,
              timestamp: new Date().toISOString(),
              exitCode: code
            }), {
              status: 200,
              headers: { 'Content-Type': 'application/json' }
            }));
          } else {
            resolve(new Response(JSON.stringify({
              success: false,
              error: 'Evaluation completed but no metrics file was generated',
              output: stdout,
              stderr: stderr,
              exitCode: code
            }), {
              status: 500,
              headers: { 'Content-Type': 'application/json' }
            }));
          }
        } else {
          resolve(new Response(JSON.stringify({
            success: false,
            error: `Python script failed with exit code ${code}`,
            output: stdout,
            stderr: stderr,
            exitCode: code,
            details: 'The evaluation script encountered an error during execution.'
          }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
          }));
        }
      });
      
      pythonProcess.on('error', (error) => {
        console.error('Python process error:', error);
        
        resolve(new Response(JSON.stringify({
          success: false,
          error: 'Python execution error',
          details: error.message,
          message: 'An error occurred during Python execution. Check the console for details.'
        }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }));
      });
      
      // Set a timeout for the evaluation (10 minutes)
      setTimeout(() => {
        pythonProcess.kill();
        resolve(new Response(JSON.stringify({
          success: false,
          error: 'Evaluation timeout',
          details: 'The evaluation process took longer than 10 minutes and was terminated.',
          output: stdout,
          stderr: stderr
        }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }));
      }, 600000); // 10 minutes
    });
    
  } catch (error) {
    console.error('Error in run-evaluation endpoint:', error);
    
    return new Response(JSON.stringify({
      success: false,
      error: 'Server Error',
      details: error.message || 'Unknown error occurred',
      message: 'An unexpected error occurred while starting the evaluation.'
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}