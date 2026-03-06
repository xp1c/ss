import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { ReportStatus } from '@prisma/client';

// جلب بلاغ محدد
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const report = await db.report.findUnique({
      where: { id },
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
          orderBy: { createdAt: 'desc' }
        },
        statusHistory: {
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!report) {
      return NextResponse.json(
        { error: 'البلاغ غير موجود' },
        { status: 404 }
      );
    }

    return NextResponse.json(report);
  } catch (error) {
    console.error('Get report error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب البلاغ' },
      { status: 500 }
    );
  }
}

// تحديث البلاغ
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, assignedToId, note, userId, isInternal } = body;

    const updateData: any = {};

    if (status) {
      updateData.status = status as ReportStatus;
      if (status === ReportStatus.COMPLETED) {
        updateData.completedAt = new Date();
      }
    }

    if (assignedToId !== undefined) {
      updateData.assignedToId = assignedToId;
    }

    // تحديث البلاغ
    const report = await db.report.update({
      where: { id },
      data: updateData
    });

    // إضافة ملاحظة إذا وجدت
    if (note && userId) {
      await db.reportNote.create({
        data: {
          reportId: id,
          userId,
          content: note,
          isInternal: isInternal || false,
        }
      });
    }

    // تسجيل تغيير الحالة
    if (status && userId) {
      await db.reportStatusHistory.create({
        data: {
          reportId: id,
          status: status as ReportStatus,
          changedBy: userId,
          note: note,
        }
      });

      // إشعار المواطن بتغيير الحالة
      await db.notification.create({
        data: {
          userId: report.citizenId,
          title: 'تحديث البلاغ',
          message: `تم تحديث حالة البلاغ ${report.referenceNumber} إلى ${getStatusLabel(status)}`,
          type: 'report_update',
          link: `/reports/${report.id}`,
        }
      });
    }

    return NextResponse.json({
      message: 'تم تحديث البلاغ بنجاح',
      report
    });
  } catch (error) {
    console.error('Update report error:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء تحديث البلاغ' },
      { status: 500 }
    );
  }
}

function getStatusLabel(status: ReportStatus): string {
  const labels: Record<ReportStatus, string> = {
    PENDING: 'قيد المراجعة',
    IN_PROGRESS: 'جاري المعالجة',
    COMPLETED: 'تم الإنهاء',
    REJECTED: 'مرفوض',
  };
  return labels[status];
}
