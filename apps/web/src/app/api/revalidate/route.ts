import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';

export async function POST(req: NextRequest) {
  const expectedSecret = process.env.REVALIDATE_SECRET;
  const providedSecret = req.headers.get('x-revalidate-secret');

  if (!expectedSecret || providedSecret !== expectedSecret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  revalidateTag('portfolio');
  revalidatePath('/uz');
  revalidatePath('/ru');
  revalidatePath('/en');

  return NextResponse.json({ revalidated: true, timestamp: new Date().toISOString() });
}
