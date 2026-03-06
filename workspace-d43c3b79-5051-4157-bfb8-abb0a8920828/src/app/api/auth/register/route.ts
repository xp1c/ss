import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashPassword, generateOTP } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name, phone } = body;

    // التحقق من البيانات
    if (!email || !password || !name || !phone) {
      return NextResponse.json(
        { error: 'جميع الحقول مطلوبة' },
        { status: 400 }
      );
    }

    // التحقق من عدم وجود المستخدم
    const existingUser = await db.user.findFirst({
      where: {
        OR: [{ email }, { phone }]
      }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'البريد الإلكتروني أو رقم الجوال مسجل مسبقاً' },
        { status: 400 }
      );
    }

    // تشفير كلمة المرور
    const hashedPassword = await hashPassword(password);

    // إنشاء المستخدم
    const user = await db.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        phone,
        role: 'CITIZEN',
        isActive: false,
      }
    });

    // إنشاء رمز تحقق
    const otpCode = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 دقائق

    await db.oTPCode.create({
      data: {
        userId: user.id,
        code: otpCode,
        type: 'verification',
        expiresAt,
      }
    });

    // في الإنتاج، هنا يتم إرسال OTP عبر SMS أو البريد
    console.log(`OTP for ${email}: ${otpCode}`);

    return NextResponse.json({
      message: 'تم إنشاء الحساب بنجاح. يرجى التحقق من الحساب',
      userId: user.id,
      otp: otpCode, // للتطوير فقط
    });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء التسجيل' },
      { status: 500 }
    );
  }
}
