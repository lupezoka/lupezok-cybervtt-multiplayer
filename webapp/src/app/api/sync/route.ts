import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const dbPath = path.join(process.cwd(), 'database.json');

export async function GET() {
  try {
    if (fs.existsSync(dbPath)) {
      const data = fs.readFileSync(dbPath, 'utf8');
      return NextResponse.json(JSON.parse(data));
    }
    return NextResponse.json({ empty: true });
  } catch(e) {
    return NextResponse.json({ error: 'Failed to read' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
    return NextResponse.json({ success: true });
  } catch(e) {
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 });
  }
}
