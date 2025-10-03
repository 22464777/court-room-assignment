import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

// single Prisma instance for dev/hot-reload
const g = globalThis;
const prisma = g._prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') g._prisma = prisma;

export async function GET(_req, { params }) {
  try {
    const row = await prisma.output.findUnique({ where: { id: params.id } });
    if (!row) {
      return new NextResponse('Not found', {
        status: 404,
        headers: { 'content-type': 'text/plain; charset=utf-8' }
      });
    }
    // Return the saved HTML directly
    return new NextResponse(row.content, {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' }
    });
  } catch (e) {
    console.error('GET /api/pages/[id] error:', e);
    return new NextResponse('Server error', {
      status: 500,
      headers: { 'content-type': 'text/plain; charset=utf-8' }
    });
  }
}
