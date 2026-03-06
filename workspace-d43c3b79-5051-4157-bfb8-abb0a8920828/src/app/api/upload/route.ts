import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

// أنواع الملفات المسموحة
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/quicktime'];
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files') as File[];
    
    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'لم يتم تحديد أي ملفات' }, { status: 400 });
    }

    const uploadedFiles: { fileName: string; filePath: string; fileType: string; fileSize: number }[] = [];

    // التأكد من وجود مجلد الرفع
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });

    for (const file of files) {
      // التحقق من حجم الملف
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json({ 
          error: `الملف ${file.name} كبير جداً. الحد الأقصى 50 ميجابايت` 
        }, { status: 400 });
      }

      // التحقق من نوع الملف
      const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
      const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type);
      
      if (!isImage && !isVideo) {
        return NextResponse.json({ 
          error: `نوع الملف ${file.type} غير مدعوم. الأنواع المدعومة: صور (JPEG, PNG, GIF, WebP) وفيديو (MP4, WebM, MOV)` 
        }, { status: 400 });
      }

      // إنشاء اسم فريد للملف
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 8);
      const extension = file.name.split('.').pop() || 'bin';
      const fileName = `${timestamp}-${randomString}.${extension}`;
      const filePath = path.join(uploadDir, fileName);

      // حفظ الملف
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      await writeFile(filePath, buffer);

      uploadedFiles.push({
        fileName: file.name,
        filePath: `/uploads/${fileName}`,
        fileType: isImage ? 'image' : 'video',
        fileSize: file.size
      });
    }

    return NextResponse.json({ 
      success: true, 
      files: uploadedFiles 
    });
  } catch (error) {
    console.error('Error uploading files:', error);
    return NextResponse.json({ 
      error: 'حدث خطأ أثناء رفع الملفات' 
    }, { status: 500 });
  }
}
