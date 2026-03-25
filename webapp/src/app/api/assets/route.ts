import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const assetsPath = path.join(process.cwd(), 'assets.json');
const uploadsDir = path.join(process.cwd(), 'public', 'uploads');

// Ensure directories exist
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
if (!fs.existsSync(assetsPath)) {
  fs.writeFileSync(assetsPath, JSON.stringify({}), 'utf8');
}

export async function GET() {
  try {
    const data = await fs.promises.readFile(assetsPath, 'utf8');
    return NextResponse.json(JSON.parse(data));
  } catch (e) {
    return NextResponse.json({ error: 'Failed to read assets' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const incomingData = await req.json(); // Map of id -> base64 OR metadata
    const existingData = await fs.promises.readFile(assetsPath, 'utf8');
    const index = JSON.parse(existingData);
    
    let updated = false;

    for (const [id, value] of Object.entries(incomingData)) {
      if (typeof value === 'string' && value.startsWith('data:')) {
        // Extract base64 and save as file
        const matches = value.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
        if (matches && matches.length === 3) {
          const type = matches[1];
          const buffer = Buffer.from(matches[2], 'base64');
          const ext = type.split('/')[1].split(';')[0] || 'png';
          const filename = `${id}.${ext}`;
          const filePath = path.join(uploadsDir, filename);

          await fs.promises.writeFile(filePath, buffer);
          index[id] = `/uploads/${filename}`;
          updated = true;
          continue;
        }
      }
      
      // Store metadata or direct URLs
      index[id] = value;
      updated = true;
    }
    
    if (updated) {
      await fs.promises.writeFile(assetsPath, JSON.stringify(index, null, 2));
    }

    return NextResponse.json({ success: true });
  } catch (e) {
    console.error('Asset save error:', e);
    return NextResponse.json({ error: 'Failed to save assets' }, { status: 500 });
  }
}
