export const prerender = false;
import { existsSync, mkdirSync } from 'fs';
import { copyFile, readdir, stat, mkdir } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export async function POST() {
  try {
    const projectRoot = process.cwd();
    const sourceDir = join(projectRoot, 'models');
    const targetDir = join(projectRoot, 'api', 'models');
    const backupDir = join(targetDir, 'backup');
    
    // Model files to deploy
    const modelFiles = [
      'palayan_rf_model.pkl',
      'palayan_scaler.pkl',
      'model_features.pkl'
    ];
    
    // Validate source directory
    if (!existsSync(sourceDir)) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Source models directory not found',
        message: 'Please train a model first before deploying.'
      }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Check if all model files exist in source
    const missingFiles = [];
    for (const file of modelFiles) {
      const filePath = join(sourceDir, file);
      if (!existsSync(filePath)) {
        missingFiles.push(file);
      }
    }
    
    if (missingFiles.length > 0) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Missing model files',
        message: `The following files are missing: ${missingFiles.join(', ')}. Please train a model first.`,
        missingFiles
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Create target and backup directories if they don't exist
    if (!existsSync(targetDir)) {
      mkdirSync(targetDir, { recursive: true });
    }
    
    if (!existsSync(backupDir)) {
      mkdirSync(backupDir, { recursive: true });
    }
    
    // Backup existing models in target directory
    const backupTimestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const backupSubDir = join(backupDir, `backup_${backupTimestamp}`);
    
    if (!existsSync(backupSubDir)) {
      mkdirSync(backupSubDir, { recursive: true });
    }
    
    const backedUpFiles = [];
    for (const file of modelFiles) {
      const targetFile = join(targetDir, file);
      if (existsSync(targetFile)) {
        const backupFile = join(backupSubDir, file);
        await copyFile(targetFile, backupFile);
        backedUpFiles.push(file);
      }
    }
    
    // Deploy new models
    const deployedFiles = [];
    for (const file of modelFiles) {
      const sourceFile = join(sourceDir, file);
      const targetFile = join(targetDir, file);
      await copyFile(sourceFile, targetFile);
      deployedFiles.push(file);
    }
    
    // Get file stats for response
    const sourceStats = await stat(join(sourceDir, 'palayan_rf_model.pkl'));
    const targetStats = await stat(join(targetDir, 'palayan_rf_model.pkl'));
    
    return new Response(JSON.stringify({
      success: true,
      message: 'Model deployed successfully to production API!',
      details: {
        deployed: deployedFiles,
        backedUp: backedUpFiles.length > 0 ? backedUpFiles : 'No existing models to backup',
        backupLocation: backupSubDir,
        sourceDate: sourceStats.mtime.toISOString(),
        deploymentDate: new Date().toISOString()
      }
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error('Model deployment error:', error);
    return new Response(JSON.stringify({
      success: false,
      error: 'Deployment failed',
      message: error.message || 'An unexpected error occurred during deployment.',
      details: error.stack
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

export async function GET() {
  try {
    const projectRoot = process.cwd();
    const sourceDir = join(projectRoot, 'models');
    const targetDir = join(projectRoot, 'api', 'models');
    
    const modelInfo = {
      source: { exists: false, files: [], date: null },
      target: { exists: false, files: [], date: null }
    };
    
    // Check source models
    if (existsSync(sourceDir)) {
      modelInfo.source.exists = true;
      const sourceFiles = await readdir(sourceDir);
      modelInfo.source.files = sourceFiles.filter(f => f.endsWith('.pkl'));
      
      if (existsSync(join(sourceDir, 'palayan_rf_model.pkl'))) {
        const stats = await stat(join(sourceDir, 'palayan_rf_model.pkl'));
        modelInfo.source.date = stats.mtime.toISOString();
      }
    }
    
    // Check target models
    if (existsSync(targetDir)) {
      modelInfo.target.exists = true;
      const targetFiles = await readdir(targetDir);
      modelInfo.target.files = targetFiles.filter(f => f.endsWith('.pkl'));
      
      if (existsSync(join(targetDir, 'palayan_rf_model.pkl'))) {
        const stats = await stat(join(targetDir, 'palayan_rf_model.pkl'));
        modelInfo.target.date = stats.mtime.toISOString();
      }
    }
    
    return new Response(JSON.stringify(modelInfo), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error('Error getting model info:', error);
    return new Response(JSON.stringify({
      error: 'Failed to get model information',
      message: error.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
