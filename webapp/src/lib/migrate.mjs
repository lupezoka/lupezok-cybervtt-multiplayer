import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Root is 2 levels up from src/lib
const root = path.join(__dirname, '..', '..');
const assetsPath = path.join(root, 'assets.json');
const uploadsDir = path.join(root, 'public', 'uploads');

console.log(`Starting migration...`);
console.log(`Assets path: ${assetsPath}`);
console.log(`Uploads dir: ${uploadsDir}`);

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

if (!fs.existsSync(assetsPath)) {
  console.error('No assets.json found at path:', assetsPath);
  process.exit(1);
}

try {
  const data = fs.readFileSync(assetsPath, 'utf8');
  if (!data || data.trim() === '') {
    console.log('assets.json is empty.');
    process.exit(0);
  }

  const assetsMap = JSON.parse(data);
  const newIndex = {};
  let count = 0;

  for (const [id, value] of Object.entries(assetsMap)) {
    // If value is a string and starts with data: (base64)
    if (typeof value === 'string' && value.startsWith('data:')) {
      const matches = value.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        const type = matches[1];
        const buffer = Buffer.from(matches[2], 'base64');
        const ext = type.split('/')[1].split(';')[0] || 'png';
        const filename = `${id}.${ext}`;
        const filePath = path.join(uploadsDir, filename);

        fs.writeFileSync(filePath, buffer);
        newIndex[id] = `/uploads/${filename}`;
        count++;
        process.stdout.write('.');
        continue;
      }
    }
    
    // If it's already an index entry or unknown format, keep as is
    newIndex[id] = value;
  }

  fs.writeFileSync(assetsPath, JSON.stringify(newIndex, null, 2));
  console.log(`\nMigration complete! ${count} assets migrated.`);
} catch (e) {
  console.error('\nMigration failed:', e);
  process.exit(1);
}
