export const prerender = false;
import { writeFile, readFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';

// Get the current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dataDir = join(__dirname, '../../../data');

export async function POST({ request }) {
    try {
      // Ensure the data directory exists
      if (!existsSync(dataDir)) {
        await mkdir(dataDir, { recursive: true });
      }
      
      // Parse the multipart form data
      const formData = await request.formData();
      const file = formData.get('file');
      const dataType = formData.get('dataType');
      const appendData = formData.get('appendData') === 'true';
      
      if (!file || !dataType) {
        return new Response(
          JSON.stringify({ error: 'Missing file or data type' }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      
      // Get file content as text
      const fileContent = await file.text();
      
      // Determine the target filename based on data type
      let targetFilename;
      switch (dataType) {
        case 'weather':
          targetFilename = 'Science-Garden-Monthly-Data.csv';
          break;
        case 'production':
          targetFilename = '2E4EVCP0.csv';
          break;
        case 'elevation':
          targetFilename = 'elevation-data.csv';
          break;
        default:
          return new Response(
            JSON.stringify({ error: 'Invalid data type' }),
            { status: 400, headers: { 'Content-Type': 'application/json' } }
          );
      }
      
      // Path to save the file
      const filePath = join(dataDir, targetFilename);
      
      if (appendData && existsSync(filePath)) {
        // Read existing file
        const existingContent = await readFile(filePath, 'utf8');
        
        // Append new content without the header
        const newContentLines = fileContent.split('\n');
        newContentLines.shift(); // Remove header line
        
        // Write combined content
        await writeFile(filePath, existingContent + '\n' + newContentLines.join('\n'));
      } else {
        // Write new file
        await writeFile(filePath, fileContent);
      }
      
      // Call preprocessing function here if needed
      
      return new Response(
        JSON.stringify({ 
          message: `${appendData ? 'Updated' : 'Replaced'} ${dataType} data successfully.`,
          filename: targetFilename
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    } catch (error) {
      console.error('Upload error:', error);
      return new Response(
        JSON.stringify({ error: error.message || 'Failed to process upload' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }
  }