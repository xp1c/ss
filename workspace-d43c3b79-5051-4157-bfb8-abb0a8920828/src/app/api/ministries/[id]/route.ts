import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// حذف وزارة
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // التحقق من وجود موظفين في الوزارة
    const employeesCount = await db.user.count({
      where: { ministryId: id }
    });

    if (employeesCount > 0) {
      return NextResponse.json(
        { error: 'لا يمكن حذف الوزارة لوجود موظفين تابعين لها' },
        { status: 400 }
      );
    }

    // التحقق من وجود بلاغات موجهة للوزارة
    const reportsCount = await db.report.count({
      where: { ministryId: id }
    });

    if (reportsCount > 0) {
      // بدلاً من الحذف، نقوم بتعطيل الوزارة
      await db.ministry.update({
        where: { id },
        data: { isActive: false }
      });

      return NextResponse.json({
        message: 'تم تعطيل الوزارة لوجود بلاغات مرتبطة بها'
      });
    }

    // حذف الوزارة
    await db.ministry.delete({
      where: { id }
    });

    return NextResponse.json({
      message: 'تم حذف الوزارة بنجاح'
    });
  } catch (error) {
    console.error('Delete ministry error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء حذف الوزارة' },
      { status: 500 }
    );
  }
}

// تحديث وزارة
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { nameAr, nameEn, description, isActive } = body;

    const updateData: any = {};
    if (nameAr) updateData.nameAr = nameAr;
    if (nameEn !== undefined) updateData.nameEn = nameEn;
    if (description !== undefined) updateData.description = description;
    if (isActive !== undefined) updateData.isActive = isActive;

    const ministry = await db.ministry.update({
      where: { id },
      data: updateData
    });

    return NextResponse.json({
      message: 'تم تحديث الوزارة بنجاح',
      ministry
    });
  } catch (error) {
    console.error('Update ministry error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تحديث الوزارة' },
      { status: 500 }
    );
  }
}
