import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { generateReferenceNumber } from '@/lib/auth';
import { ReportStatus } from '@prisma/client';

// جلب البلاغات
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const userRole = searchParams.get('userRole');
    const ministryId = searchParams.get('ministryId');
    const status = searchParams.get('status') as ReportStatus | null;

    let where: any = {};

    // فلترة حسب دور المستخدم
    if (userRole === 'CITIZEN' && userId) {
      where.citizenId = userId;
    } else if (userRole === 'EMPLOYEE' && ministryId) {
      where.ministryId = ministryId;
    }

    // فلترة حسب الحالة
    if (status) {
      where.status = status;
    }

    const reports = await db.report.findMany({
      where,
      include: {
        ministry: true,
        type: true,
        citizen: {
          select: { id: true, name: true, email: true, phone: true }
        },
        assignedTo: {
          select: { id: true, name: true }
        },
        attachments: true,
        notes: {
          include: {
            report: { select: { id: true } }
          },
          orderBy: { createdAt: 'desc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(reports);
  } catch (error) {
    console.error('Get reports error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب البلاغات' },
      { status: 500 }
    );
  }
}

// إنشاء بلاغ جديد
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description, location, latitude, longitude, ministryId, typeId, citizenId, attachments } = body;

    // التحقق من البيانات
    if (!title || !description || !ministryId || !typeId || !citizenId) {
      return NextResponse.json(
        { error: 'جميع الحقول المطلوبة يجب ملؤها' },
        { status: 400 }
      );
    }

    // إنشاء رقم مرجعي
    const referenceNumber = generateReferenceNumber();

    // إنشاء البلاغ
    const report = await db.report.create({
      data: {
        referenceNumber,
        title,
        description,
        location,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        ministryId,
        typeId,
        citizenId,
        status: ReportStatus.PENDING,
        attachments: attachments ? {
          create: attachments.map((att: any) => ({
            fileName: att.fileName,
            filePath: att.filePath,
            fileType: att.fileType,
            fileSize: att.fileSize,
          }))
        } : undefined,
      },
      include: {
        ministry: true,
        type: true,
        attachments: true,
      }
    });

    // إنشاء إشعار للموظفين في الوزارة
    const ministryEmployees = await db.user.findMany({
      where: { ministryId, role: 'EMPLOYEE', isActive: true }
    });

    for (const employee of ministryEmployees) {
      await db.notification.create({
        data: {
          userId: employee.id,
          title: 'بلاغ جديد',
          message: `تم استلام بلاغ جديد: ${title}`,
          type: 'new_report',
          link: `/reports/${report.id}`,
        }
      });
    }

    return NextResponse.json({
      message: 'تم تقديم البلاغ بنجاح',
      report,
    });
  } catch (error) {
    console.error('Create report error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تقديم البلاغ' },
      { status: 500 }
    );
  }
}
