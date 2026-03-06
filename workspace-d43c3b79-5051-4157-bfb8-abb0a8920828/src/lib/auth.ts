import { db } from './db';
import { UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

// تشفير كلمة المرور
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

// التحقق من كلمة المرور
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

// إنشاء رمز تحقق OTP
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// إنشاء رقم مرجعي للبلاغ
export function generateReferenceNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `REP-${timestamp}-${random}`;
}

// إنشاء مستخدم أدمن افتراضي
export async function createDefaultAdmin() {
  const existingAdmin = await db.user.findFirst({
    where: { role: UserRole.ADMIN }
  });

  if (!existingAdmin) {
    const hashedPassword = await hashPassword('admin123');
    await db.user.create({
      data: {
        email: 'admin@gov.sy',
        password: hashedPassword,
        name: 'مدير النظام',
        phone: '0500000000',
        role: UserRole.ADMIN,
        isActive: true,
      }
    });
    console.log('Default admin created');
  }
}

// إنشاء الوزارات الافتراضية
export async function createDefaultMinistries() {
  const ministries = [
    { nameAr: 'وزارة الداخلية', nameEn: 'Ministry of Interior' },
    { nameAr: 'وزارة الصحة', nameEn: 'Ministry of Health' },
    { nameAr: 'وزارة التعليم', nameEn: 'Ministry of Education' },
    { nameAr: 'وزارة البلديات والقروية', nameEn: 'Ministry of Municipal and Rural Affairs' },
    { nameAr: 'وزارة التجارة', nameEn: 'Ministry of Commerce' },
    { nameAr: 'وزارة العمل والتنمية الاجتماعية', nameEn: 'Ministry of Labor' },
    { nameAr: 'وزارة النقل', nameEn: 'Ministry of Transport' },
    { nameAr: 'وزارة الإسكان', nameEn: 'Ministry of Housing' },
    { nameAr: 'وزارة البيئة والمياه والزراعة', nameEn: 'Ministry of Environment' },
    { nameAr: 'وزارة الثقافة', nameEn: 'Ministry of Culture' },
    { nameAr: 'وزارة السياحة', nameEn: 'Ministry of Tourism' },
    { nameAr: 'وزارة الاتصالات وتقنية المعلومات', nameEn: 'Ministry of Communications' },
  ];

  for (const ministry of ministries) {
    const exists = await db.ministry.findFirst({
      where: { nameAr: ministry.nameAr }
    });
    if (!exists) {
      await db.ministry.create({ data: ministry });
    }
  }
  console.log('Default ministries created');
}

// إنشاء أنواع البلاغات الافتراضية
export async function createDefaultReportTypes() {
  const types = [
    { nameAr: 'شكوى خدمية', nameEn: 'Service Complaint' },
    { nameAr: 'بلاغ بيئي', nameEn: 'Environmental Report' },
    { nameAr: 'بلاغ مروري', nameEn: 'Traffic Report' },
    { nameAr: 'بلاغ صحي', nameEn: 'Health Report' },
    { nameAr: 'بلاغ بلدي', nameEn: 'Municipal Report' },
    { nameAr: 'شكوى تجارية', nameEn: 'Commercial Complaint' },
    { nameAr: 'بلاغ أمني', nameEn: 'Security Report' },
    { nameAr: 'اقتراح', nameEn: 'Suggestion' },
    { nameAr: 'استفسار', nameEn: 'Inquiry' },
    { nameAr: 'أخرى', nameEn: 'Other' },
  ];

  for (const type of types) {
    const exists = await db.reportType.findFirst({
      where: { nameAr: type.nameAr }
    });
    if (!exists) {
      await db.reportType.create({ data: type });
    }
  }
  console.log('Default report types created');
}

// التحقق من الجلسة
export async function getSessionUser(token: string) {
  try {
    const user = await db.user.findUnique({
      where: { id: token },
      include: { ministry: true }
    });
    return user;
  } catch {
    return null;
  }
}
