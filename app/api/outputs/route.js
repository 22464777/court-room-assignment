import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const g = globalThis;
const prisma = g._prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') g._prisma = prisma;

export async function GET() {
  try {
    const rows = await prisma.output.findMany({ orderBy: { createdAt: 'desc' } });
    return NextResponse.json(rows);
  } catch (e) {
    console.error('GET /api/outputs error:', e);
    return NextResponse.json({ error: 'server error' }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { scenario, content } = await req.json();
    if (!scenario || !content) {
      return NextResponse.json({ error: 'scenario and content required' }, { status: 400 });
    }
    const row = await prisma.output.create({ data: { scenario, content } });
    return NextResponse.json(row, { status: 201 });
  } catch (e) {
    console.error('POST /api/outputs error:', e);
    return NextResponse.json({ error: 'server error' }, { status: 500 });
  }
}
