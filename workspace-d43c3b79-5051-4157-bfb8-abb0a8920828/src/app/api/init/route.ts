import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { createDefaultAdmin, createDefaultMinistries, createDefaultReportTypes } from '@/lib/auth';

export async function GET() {
  try {
    // إنشاء الأدمن الافتراضي
    await createDefaultAdmin();
    
    // إنشاء الوزارات الافتراضية
    await createDefaultMinistries();
    
    // إنشاء أنواع البلاغات الافتراضية
    await createDefaultReportTypes();

    // جلب البيانات للتأكد
    const adminCount = await db.user.count({ where: { role: 'ADMIN' } });
    const ministryCount = await db.ministry.count();
    const reportTypeCount = await db.reportType.count();

    return NextResponse.json({
      message: 'تم تهيئة النظام بنجاح',
      stats: {
        admins: adminCount,
        ministries: ministryCount,
        reportTypes: reportTypeCount,
      }
    });
  } catch (error) {
    console.error('Init error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تهيئة النظام' },
      { status: 500 }
    );
  }
}
