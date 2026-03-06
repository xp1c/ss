import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

// جلب جميع الموظفين
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const ministryId = searchParams.get('ministryId');

    const where: any = { role: 'EMPLOYEE' };
    if (ministryId) {
      where.ministryId = ministryId;
    }

    const employees = await db.user.findMany({
      where,
      include: {
        ministry: true
      },
      orderBy: { name: 'asc' }
    });

    return NextResponse.json(employees);
  } catch (error) {
    console.error('Get employees error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب الموظفين' },
      { status: 500 }
    );
  }
}

// إنشاء موظف جديد
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, phone, password, ministryId } = body;

    // التحقق من البيانات
    if (!name || !email || !phone || !password || !ministryId) {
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

    // إنشاء الموظف
    const employee = await db.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        phone,
        role: 'EMPLOYEE',
        ministryId,
        isActive: true,
      },
      include: {
        ministry: true
      }
    });

    return NextResponse.json({
      message: 'تم إنشاء حساب الموظف بنجاح',
      employee: {
        id: employee.id,
        name: employee.name,
        email: employee.email,
        phone: employee.phone,
        ministry: employee.ministry,
      }
    });
  } catch (error) {
    console.error('Create employee error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء إنشاء الموظف' },
      { status: 500 }
    );
  }
}
