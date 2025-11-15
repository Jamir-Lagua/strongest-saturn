export const prerender = false;
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { spawnPythonScript } from '../../utils/python-executor.js';

// Get the current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export async function GET({ request }) {
  const url = new URL(request.url);
  const trees = url.searchParams.get('trees') || 100;
  const testSize = url.searchParams.get('test_size') || 0.2;
  const tuning = url.searchParams.get('tuning') === 'true';
  const elevation = url.searchParams.get('elevation') || 42;
  
  // Set up Server-Sent Events stream
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      // Message to send data to client
      const sendMessage = (data) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };
      
      try {
        // Get Python script path
        const scriptPath = join(process.cwd(), 'train_model.py');
        
        // Spawn the Python process with arguments using our utility
        const pythonProcess = await spawnPythonScript(scriptPath, [
          '--trees', trees.toString(),
          '--test_size', testSize.toString(),
          '--tuning', tuning ? 'true' : 'false',
          '--web_mode', 'true',
          '--elevation', elevation.toString()
        ]);
        
        // Send initial success message with Python info
        const envType = pythonProcess.isVenv ? 'virtual environment' : 'system';
        sendMessage({
          type: 'log',
          message: `✓ Python environment validated (${envType}): ${pythonProcess.pythonExecutable}`
        });
      
        // Handle log output
        pythonProcess.stdout.on('data', (data) => {
          const output = data.toString().trim();
          
          // Check if this is a progress update (format: PROGRESS:percentage:status)
          if (output.startsWith('PROGRESS:')) {
            const parts = output.replace('PROGRESS:', '').split(':');
            const percentage = parseInt(parts[0]);
            const status = parts[1] || 'Processing';
            
            sendMessage({
              type: 'progress',
              percentage,
              status
            });
          }
          // Check if this is the completion message (format: COMPLETE:model_path:accuracy)
          else if (output.startsWith('COMPLETE:')) {
            const parts = output.replace('COMPLETE:', '').split(':');
            sendMessage({
              type: 'complete',
              model_path: parts[0],
              accuracy: parts[1]
            });
          }
          // Regular log message
          else {
            sendMessage({
              type: 'log',
              message: output
            });
          }
        });
        
        // Handle error output
        pythonProcess.stderr.on('data', (data) => {
          const errorMsg = data.toString().trim();
          sendMessage({
            type: 'log',
            message: `⚠ ${errorMsg}`
          });
        });
        
        // Handle process completion
        pythonProcess.on('close', (code) => {
          if (code !== 0) {
            sendMessage({
              type: 'error',
              message: `Training failed with exit code ${code}. Check Python environment and dependencies.`
            });
          }
          
          // Close the stream
          controller.close();
        });
        
        // Handle process errors
        pythonProcess.on('error', (error) => {
          sendMessage({
            type: 'error',
            message: `Failed to start Python: ${error.message}`
          });
          controller.close();
        });
        
      } catch (error) {
        // Handle Python executor errors
        sendMessage({
          type: 'error',
          message: error.message || 'Failed to execute Python script'
        });
        controller.close();
      }
    }
  });
  
  // Return the SSE stream
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive'
    }
  });
}