import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// جلب جميع الوزارات
export async function GET() {
  try {
    const ministries = await db.ministry.findMany({
      where: { isActive: true },
      orderBy: { nameAr: 'asc' }
    });

    return NextResponse.json(ministries);
  } catch (error) {
    console.error('Get ministries error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب الوزارات' },
      { status: 500 }
    );
  }
}

// إنشاء وزارة جديدة
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { nameAr, nameEn, description } = body;

    // التحقق من البيانات
    if (!nameAr) {
      return NextResponse.json(
        { error: 'اسم الوزارة بالعربية مطلوب' },
        { status: 400 }
      );
    }

    // التحقق من عدم وجود وزارة بنفس الاسم
    const existingMinistry = await db.ministry.findFirst({
      where: { nameAr }
    });

    if (existingMinistry) {
      return NextResponse.json(
        { error: 'يوجد وزارة بهذا الاسم مسبقاً' },
        { status: 400 }
      );
    }

    // إنشاء الوزارة
    const ministry = await db.ministry.create({
      data: {
        nameAr,
        nameEn: nameEn || null,
        description: description || null,
        isActive: true,
      }
    });

    return NextResponse.json({
      message: 'تم إنشاء الوزارة بنجاح',
      ministry
    });
  } catch (error) {
    console.error('Create ministry error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء إنشاء الوزارة' },
      { status: 500 }
    );
  }
}
