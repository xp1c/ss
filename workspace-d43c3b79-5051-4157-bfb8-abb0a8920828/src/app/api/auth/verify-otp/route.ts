import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, code } = body;

    // التحقق من البيانات
    if (!userId || !code) {
      return NextResponse.json(
        { error: 'معرف المستخدم ورمز التحقق مطلوبان' },
        { status: 400 }
      );
    }

    // البحث عن رمز التحقق
    const otpRecord = await db.oTPCode.findFirst({
      where: {
        userId,
        code,
        type: 'verification',
        used: false,
        expiresAt: { gt: new Date() }
      }
    });

    if (!otpRecord) {
      return NextResponse.json(
        { error: 'رمز التحقق غير صحيح أو منتهي الصلاحية' },
        { status: 400 }
      );
    }

    // تحديث رمز التحقق كمستخدم
    await db.oTPCode.update({
      where: { id: otpRecord.id },
      data: { used: true }
    });

    // تفعيل الحساب
    await db.user.update({
      where: { id: userId },
      data: { isActive: true }
    });

    return NextResponse.json({
      message: 'تم تفعيل الحساب بنجاح'
    });
  } catch (error) {
    console.error('OTP verification error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء التحقق' },
      { status: 500 }
    );
  }
}
