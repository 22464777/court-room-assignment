import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const g = globalThis;
const prisma = g._prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') g._prisma = prisma;

export async function GET(_, { params }) {
  try {
    const row = await prisma.output.findUnique({ where: { id: params.id } });
    if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(row);
  } catch (e) {
    console.error('GET /api/outputs/[id] error:', e);
    return NextResponse.json({ error: 'server error' }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    const { content } = await req.json();
    const row = await prisma.output.update({ where: { id: params.id }, data: { content } });
    return NextResponse.json(row);
  } catch (e) {
    console.error('PUT /api/outputs/[id] error:', e);
    return NextResponse.json({ error: 'update failed' }, { status: 400 });
  }
}

export async function DELETE(_, { params }) {
  try {
    await prisma.output.delete({ where: { id: params.id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('DELETE /api/outputs/[id] error:', e);
    return NextResponse.json({ error: 'delete failed' }, { status: 400 });
  }
}
