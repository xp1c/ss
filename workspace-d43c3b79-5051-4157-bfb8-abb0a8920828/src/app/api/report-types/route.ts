import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const types = await db.reportType.findMany({
      where: { isActive: true },
      orderBy: { nameAr: 'asc' }
    });

    return NextResponse.json(types);
  } catch (error) {
    console.error('Get report types error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب أنواع البلاغات' },
      { status: 500 }
    );
  }
}
