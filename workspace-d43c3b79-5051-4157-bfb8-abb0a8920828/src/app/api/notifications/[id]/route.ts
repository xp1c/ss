import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// تحديث الإشعار (قراءة)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const notification = await db.notification.update({
      where: { id },
      data: { isRead: true }
    });

    return NextResponse.json(notification);
  } catch (error) {
    console.error('Update notification error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تحديث الإشعار' },
      { status: 500 }
    );
  }
}
