export const prerender = false;
import { readFile } from 'fs/promises';
import { existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

// Get the current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dataDir = join(__dirname, '../../../data');

export async function GET() {
  try {
    const stats = {
      weather: 0,
      production: 0,
      processed: 0
    };
    
    // Count weather data rows
    const weatherFilePath = join(dataDir, 'Science-Garden-Monthly-Data.csv');
    if (existsSync(weatherFilePath)) {
      const weatherContent = await readFile(weatherFilePath, 'utf8');
      stats.weather = weatherContent.split('\n').filter(line => line.trim()).length - 1; // Subtract header
    }
    
    // Count production data years
    const productionFilePath = join(dataDir, '2E4EVCP0.csv');
    if (existsSync(productionFilePath)) {
      const productionContent = await readFile(productionFilePath, 'utf8');
      const headerLine = productionContent.split('\n').find(line => line.includes('Ecosystem/Croptype'));
      if (headerLine) {
        const columns = headerLine.split(';').length;
        stats.production = Math.floor((columns - 2) / 7); // Subtract non-year columns and divide by columns per year
      }
    }
    
    // Count processed data rows
    const processedFilePath = join(dataDir, 'processed_rice_data.csv');
    if (existsSync(processedFilePath)) {
      const processedContent = await readFile(processedFilePath, 'utf8');
      stats.processed = processedContent.split('\n').filter(line => line.trim()).length - 1; // Subtract header
    }
    
    return new Response(
      JSON.stringify(stats),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error getting dataset stats:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Failed to get dataset statistics' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}