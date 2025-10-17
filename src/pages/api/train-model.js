export const prerender = false;
import { spawn } from 'child_process';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

// Get the current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export function GET({ request }) {
  const url = new URL(request.url);
  const trees = url.searchParams.get('trees') || 100;
  const testSize = url.searchParams.get('test_size') || 0.2;
  const tuning = url.searchParams.get('tuning') === 'true';
  const elevation = url.searchParams.get('elevation') || 42;
  
  // Set up Server-Sent Events stream
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      // Message to send data to client
      const sendMessage = (data) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };
      
      // Get Python executable from virtual environment
      const pythonExecutable = process.platform === 'win32' 
        ? join(process.cwd(), 'venv', 'Scripts', 'python.exe')
        : join(process.cwd(), 'venv', 'bin', 'python');
      
      // Spawn the Python process with arguments
      const pythonProcess = spawn(pythonExecutable, [
        join(process.cwd(), 'train_model.py'),
        '--trees', trees.toString(),
        '--test_size', testSize.toString(),
        '--tuning', tuning ? 'true' : 'false',
        '--web_mode', 'true',
        '--elevation', elevation.toString()
      ]);
      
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
        sendMessage({
          type: 'log',
          message: `Error: ${data.toString().trim()}`
        });
      });
      
      // Handle process completion
      pythonProcess.on('close', (code) => {
        if (code !== 0) {
          sendMessage({
            type: 'error',
            message: `Process exited with code ${code}`
          });
        }
        
        // Close the stream
        controller.close();
      });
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