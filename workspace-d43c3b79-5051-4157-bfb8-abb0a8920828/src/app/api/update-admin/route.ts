import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    // تحديث بريد الأدمن
    const result = await db.user.updateMany({
      where: { role: 'ADMIN' },
      data: { email: 'admin@gov.sy' }
    });
    
    // التحقق من النتيجة
    const admin = await db.user.findFirst({
      where: { role: 'ADMIN' }
    });
    
    return NextResponse.json({
      success: true,
      updated: result.count,
      admin: admin ? { email: admin.email, name: admin.name } : null
    });
  } catch (error) {
    console.error('Error updating admin:', error);
    return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 });
  }
}
