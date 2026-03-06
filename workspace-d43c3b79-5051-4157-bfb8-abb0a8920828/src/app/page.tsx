'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useAuthStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { 
  Building2, FileText, Users, LogOut, Plus, 
  CheckCircle2, Clock, MapPin, Upload, Eye,
  BarChart3, UserCog, LayoutDashboard, ChevronLeft,
  Phone, Mail, Lock, User, Building, Calendar,
  TrendingUp, Hourglass, CheckCircle, XCircle, Menu, Trash2, Edit
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

// تحميل مكون الخريطة ديناميكياً (بدون SSR)
const LocationPicker = dynamic(() => import('@/components/map/LocationPicker'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[300px] rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50">
      <p className="text-gray-500">جاري تحميل الخريطة...</p>
    </div>
  )
});

const LocationViewer = dynamic(() => import('@/components/map/LocationViewer'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[200px] rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50">
      <p className="text-gray-500">جاري تحميل الخريطة...</p>
    </div>
  )
});

// أنواع البيانات
interface Ministry {
  id: string;
  nameAr: string;
  nameEn?: string;
}

interface ReportType {
  id: string;
  nameAr: string;
}

interface Report {
  id: string;
  referenceNumber: string;
  title: string;
  description: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'REJECTED';
  createdAt: string;
  ministryId: string;
  ministry: Ministry;
  type: ReportType;
  attachments?: { id: string; fileName: string; filePath: string; fileType: string; fileSize: number }[];
  notes?: { id: string; content: string; createdAt: string; isInternal: boolean }[];
}

interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  ministry: Ministry;
  ministryId: string;
  isActive: boolean;
}

// دالة مساعدة لحالة البلاغ
const getStatusBadge = (status: string) => {
  const config: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; icon: typeof Clock }> = {
    PENDING: { label: 'قيد المراجعة', variant: 'secondary', icon: Clock },
    IN_PROGRESS: { label: 'جاري المعالجة', variant: 'default', icon: Hourglass },
    COMPLETED: { label: 'تم الإنهاء', variant: 'outline', icon: CheckCircle },
    REJECTED: { label: 'مرفوض', variant: 'destructive', icon: XCircle }
  };
  const { label, variant, icon: Icon } = config[status] || config.PENDING;
  return <Badge variant={variant} className="gap-1"><Icon className="h-3 w-3" />{label}</Badge>;
};

// مكون القائمة الجانبية
function SidebarContent({ user, activeTab, setActiveTab, onNavigate }: { 
  user: any; 
  activeTab: string; 
  setActiveTab: (tab: string) => void;
  onNavigate?: () => void;
}) {
  const handleNav = (tab: string) => {
    setActiveTab(tab);
    onNavigate?.();
  };

  return (
    <nav className="space-y-2">
      {user?.role === 'CITIZEN' && (
        <>
          <Button 
            variant={activeTab === 'overview' ? 'secondary' : 'ghost'} 
            className="w-full justify-start gap-2" 
            onClick={() => handleNav('overview')}
          >
            <LayoutDashboard className="h-4 w-4" />
            نظرة عامة
          </Button>
          <Button 
            variant={activeTab === 'new-report' ? 'secondary' : 'ghost'} 
            className="w-full justify-start gap-2" 
            onClick={() => handleNav('new-report')}
          >
            <Plus className="h-4 w-4" />
            تقديم بلاغ
          </Button>
          <Button 
            variant={activeTab === 'my-reports' ? 'secondary' : 'ghost'} 
            className="w-full justify-start gap-2" 
            onClick={() => handleNav('my-reports')}
          >
            <FileText className="h-4 w-4" />
            بلاغاتي
          </Button>
        </>
      )}
      {user?.role === 'EMPLOYEE' && (
        <>
          <Button 
            variant={activeTab === 'overview' ? 'secondary' : 'ghost'} 
            className="w-full justify-start gap-2" 
            onClick={() => handleNav('overview')}
          >
            <LayoutDashboard className="h-4 w-4" />
            نظرة عامة
          </Button>
          <Button 
            variant={activeTab === 'reports' ? 'secondary' : 'ghost'} 
            className="w-full justify-start gap-2" 
            onClick={() => handleNav('reports')}
          >
            <FileText className="h-4 w-4" />
            البلاغات
          </Button>
        </>
      )}
      {user?.role === 'ADMIN' && (
        <>
          <Button 
            variant={activeTab === 'overview' ? 'secondary' : 'ghost'} 
            className="w-full justify-start gap-2" 
            onClick={() => handleNav('overview')}
          >
            <BarChart3 className="h-4 w-4" />
            الإحصائيات
          </Button>
          <Button 
            variant={activeTab === 'ministries' ? 'secondary' : 'ghost'} 
            className="w-full justify-start gap-2" 
            onClick={() => handleNav('ministries')}
          >
            <Building2 className="h-4 w-4" />
            الوزارات
          </Button>
          <Button 
            variant={activeTab === 'employees' ? 'secondary' : 'ghost'} 
            className="w-full justify-start gap-2" 
            onClick={() => handleNav('employees')}
          >
            <UserCog className="h-4 w-4" />
            الموظفين
          </Button>
          <Button 
            variant={activeTab === 'all-reports' ? 'secondary' : 'ghost'} 
            className="w-full justify-start gap-2" 
            onClick={() => handleNav('all-reports')}
          >
            <FileText className="h-4 w-4" />
            جميع البلاغات
          </Button>
        </>
      )}
    </nav>
  );
}

export default function Home() {
  const { user, isAuthenticated, login, logout } = useAuthStore();
  const [currentView, setCurrentView] = useState<'landing' | 'login' | 'register' | 'otp' | 'dashboard'>('landing');
  const [ministries, setMinistries] = useState<Ministry[]>([]);
  const [reportTypes, setReportTypes] = useState<ReportType[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [deletingEmployee, setDeletingEmployee] = useState<Employee | null>(null);
  const [deletingMinistry, setDeletingMinistry] = useState<Ministry | null>(null);
  const [viewingReport, setViewingReport] = useState<Report | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  
  // نماذج النماذج
  const [ministryForm, setMinistryForm] = useState({ nameAr: '', nameEn: '' });
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [otpCode, setOtpCode] = useState('');
  const [pendingUserId, setPendingUserId] = useState('');
  const [reportForm, setReportForm] = useState({
    title: '',
    description: '',
    location: '',
    ministryId: '',
    typeId: '',
    latitude: undefined as number | undefined,
    longitude: undefined as number | undefined
  });
  const [uploadedFiles, setUploadedFiles] = useState<{ fileName: string; filePath: string; fileType: string; fileSize: number }[]>([]);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [employeeForm, setEmployeeForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    ministryId: ''
  });

  // تحديد العرض الحالي بناءً على حالة المصادقة
  const effectiveView = isAuthenticated && user ? 'dashboard' : currentView;

  // جلب البيانات عند تحميل الصفحة
  useEffect(() => {
    fetch('/api/init').then(res => res.json()).then(console.log);
    void (async () => {
      try {
        const [ministriesRes, typesRes] = await Promise.all([
          fetch('/api/ministries'),
          fetch('/api/report-types')
        ]);
        const ministriesData = await ministriesRes.json();
        const typesData = await typesRes.json();
        setMinistries(ministriesData);
        setReportTypes(typesData);
      } catch (error) {
        console.error('Error fetching initial data:', error);
      }
    })();
  }, []);

  // جلب البيانات عند تسجيل الدخول
  useEffect(() => {
    if (isAuthenticated && user) {
      void (async () => {
        try {
          const params = new URLSearchParams({
            userId: user.id,
            userRole: user.role,
            ministryId: user.ministryId || ''
          });
          const res = await fetch(`/api/reports?${params}`);
          const data = await res.json();
          setReports(data);
        } catch (error) {
          console.error('Error fetching reports:', error);
        }
      })();
      if (user.role === 'ADMIN') {
        void (async () => {
          try {
            const res = await fetch('/api/users/employee');
            const data = await res.json();
            setEmployees(data);
          } catch (error) {
            console.error('Error fetching employees:', error);
          }
        })();
      }
    }
  }, [isAuthenticated, user]);

  // تسجيل الدخول
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      });
      const data = await res.json();
      if (res.ok) {
        login(data.user, data.token);
        toast({ title: 'تم تسجيل الدخول بنجاح', description: `مرحباً ${data.user.name}` });
      } else {
        toast({ title: 'خطأ', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'خطأ', description: 'حدث خطأ أثناء تسجيل الدخول', variant: 'destructive' });
    }
    setLoading(false);
  };

  // التسجيل
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (registerForm.password !== registerForm.confirmPassword) {
      toast({ title: 'خطأ', description: 'كلمتا المرور غير متطابقتين', variant: 'destructive' });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: registerForm.name,
          email: registerForm.email,
          phone: registerForm.phone,
          password: registerForm.password
        })
      });
      const data = await res.json();
      if (res.ok) {
        setPendingUserId(data.userId);
        setCurrentView('otp');
        toast({ title: 'تم إنشاء الحساب', description: `رمز التحقق: ${data.otp}` });
      } else {
        toast({ title: 'خطأ', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'خطأ', description: 'حدث خطأ أثناء التسجيل', variant: 'destructive' });
    }
    setLoading(false);
  };

  // التحقق من OTP
  const handleVerifyOTP = async () => {
    if (otpCode.length !== 6) {
      toast({ title: 'خطأ', description: 'يرجى إدخال رمز التحقق كاملاً', variant: 'destructive' });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: pendingUserId, code: otpCode })
      });
      const data = await res.json();
      if (res.ok) {
        toast({ title: 'تم التفعيل', description: 'تم تفعيل حسابك بنجاح، يمكنك الآن تسجيل الدخول' });
        setCurrentView('login');
      } else {
        toast({ title: 'خطأ', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'خطأ', description: 'حدث خطأ أثناء التحقق', variant: 'destructive' });
    }
    setLoading(false);
  };

  // تقديم بلاغ جديد
  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...reportForm, citizenId: user.id, attachments: uploadedFiles })
      });
      const data = await res.json();
      if (res.ok) {
        toast({ title: 'تم تقديم البلاغ', description: `رقم المرجع: ${data.report.referenceNumber}` });
        setReportForm({ title: '', description: '', location: '', ministryId: '', typeId: '', latitude: undefined, longitude: undefined });
        setUploadedFiles([]);
        const params = new URLSearchParams({ userId: user.id, userRole: user.role, ministryId: user.ministryId || '' });
        const reportsRes = await fetch(`/api/reports?${params}`);
        setReports(await reportsRes.json());
        setActiveTab('my-reports');
      } else {
        toast({ title: 'خطأ', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'خطأ', description: 'حدث خطأ أثناء تقديم البلاغ', variant: 'destructive' });
    }
    setLoading(false);
  };

  // رفع الملفات
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingFiles(true);
    try {
      const formData = new FormData();
      for (let i = 0; i < files.length; i++) {
        formData.append('files', files[i]);
      }

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      
      if (res.ok) {
        setUploadedFiles(prev => [...prev, ...data.files]);
        toast({ title: 'تم الرفع', description: `تم رفع ${data.files.length} ملف بنجاح` });
      } else {
        toast({ title: 'خطأ', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'خطأ', description: 'حدث خطأ أثناء رفع الملفات', variant: 'destructive' });
    }
    setUploadingFiles(false);
    e.target.value = '';
  };

  // حذف ملف مرفق
  const handleRemoveFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  // إنشاء موظف جديد
  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/users/employee', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(employeeForm)
      });
      const data = await res.json();
      if (res.ok) {
        toast({ title: 'تم الإنشاء', description: 'تم إنشاء حساب الموظف بنجاح' });
        setEmployeeForm({ name: '', email: '', phone: '', password: '', ministryId: '' });
        const employeesRes = await fetch('/api/users/employee');
        setEmployees(await employeesRes.json());
      } else {
        toast({ title: 'خطأ', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'خطأ', description: 'حدث خطأ أثناء إنشاء الموظف', variant: 'destructive' });
    }
    setLoading(false);
  };

  // تحديث موظف
  const handleUpdateEmployee = async () => {
    if (!editingEmployee) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/users/${editingEmployee.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editingEmployee.name,
          phone: editingEmployee.phone,
          ministryId: editingEmployee.ministryId,
          isActive: editingEmployee.isActive
        })
      });
      if (res.ok) {
        toast({ title: 'تم التحديث', description: 'تم تحديث بيانات الموظف بنجاح' });
        setEditingEmployee(null);
        const employeesRes = await fetch('/api/users/employee');
        setEmployees(await employeesRes.json());
      } else {
        const data = await res.json();
        toast({ title: 'خطأ', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'خطأ', description: 'حدث خطأ أثناء التحديث', variant: 'destructive' });
    }
    setLoading(false);
  };

  // حذف موظف
  const handleDeleteEmployee = async () => {
    if (!deletingEmployee) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/users/${deletingEmployee.id}`, { method: 'DELETE' });
      if (res.ok) {
        toast({ title: 'تم الحذف', description: 'تم حذف الموظف بنجاح' });
        setDeletingEmployee(null);
        const employeesRes = await fetch('/api/users/employee');
        setEmployees(await employeesRes.json());
      } else {
        const data = await res.json();
        toast({ title: 'خطأ', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'خطأ', description: 'حدث خطأ أثناء الحذف', variant: 'destructive' });
    }
    setLoading(false);
  };

  // تحديث حالة البلاغ
  const handleUpdateReportStatus = async (reportId: string, status: string, note?: string) => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/reports/${reportId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, userId: user.id, note })
      });
      if (res.ok) {
        toast({ title: 'تم التحديث', description: 'تم تحديث حالة البلاغ بنجاح' });
        const params = new URLSearchParams({ userId: user.id, userRole: user.role, ministryId: user.ministryId || '' });
        const reportsRes = await fetch(`/api/reports?${params}`);
        setReports(await reportsRes.json());
      }
    } catch {
      toast({ title: 'خطأ', description: 'حدث خطأ أثناء التحديث', variant: 'destructive' });
    }
    setLoading(false);
  };

  // تسجيل الخروج
  const handleLogout = () => {
    logout();
    setCurrentView('landing');
    setLoginForm({ email: '', password: '' });
  };

  // إنشاء وزارة جديدة
  const handleCreateMinistry = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/ministries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ministryForm)
      });
      const data = await res.json();
      if (res.ok) {
        toast({ title: 'تم الإنشاء', description: 'تم إنشاء الوزارة بنجاح' });
        setMinistryForm({ nameAr: '', nameEn: '' });
        const ministriesRes = await fetch('/api/ministries');
        setMinistries(await ministriesRes.json());
      } else {
        toast({ title: 'خطأ', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'خطأ', description: 'حدث خطأ أثناء إنشاء الوزارة', variant: 'destructive' });
    }
    setLoading(false);
  };

  // حذف وزارة
  const handleDeleteMinistry = async () => {
    if (!deletingMinistry) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/ministries/${deletingMinistry.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        toast({ title: 'تم الحذف', description: data.message });
        setDeletingMinistry(null);
        const ministriesRes = await fetch('/api/ministries');
        setMinistries(await ministriesRes.json());
      } else {
        toast({ title: 'خطأ', description: data.error, variant: 'destructive' });
      }
    } catch {
      toast({ title: 'خطأ', description: 'حدث خطأ أثناء الحذف', variant: 'destructive' });
    }
    setLoading(false);
  };

  // صفحة الهبوط
  if (effectiveView === 'landing') {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-emerald-50 to-white">
        <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-3 md:py-4 flex items-center justify-between">
            <div className="flex items-center gap-2 md:gap-3">
              <Building2 className="h-6 w-6 md:h-8 md:w-8 text-emerald-600" />
              <div>
                <h1 className="text-base md:text-xl font-bold text-gray-900">منصة البلاغات الحكومية</h1>
                <p className="hidden md:block text-xs text-gray-500">نظام إلكتروني متكامل لاستقبال البلاغات</p>
              </div>
            </div>
            <div className="flex gap-2 md:gap-3">
              <Button variant="ghost" size="sm" className="text-sm" onClick={() => setCurrentView('login')}>دخول</Button>
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setCurrentView('register')}>حساب جديد</Button>
            </div>
          </div>
        </header>

        <section className="container mx-auto px-4 py-8 md:py-16 text-center">
          <div className="max-w-3xl mx-auto">
            <Badge className="mb-3 md:mb-4 bg-emerald-100 text-emerald-700">منصة حكومية موحدة</Badge>
            <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-4 md:mb-6 leading-tight">
              قدّم بلاغك بسهولة وشفافية
              <br />
              <span className="text-emerald-600">إلى أي جهة حكومية</span>
            </h2>
            <p className="text-sm md:text-lg text-gray-600 mb-6 md:mb-8">
              منصة إلكترونية متكاملة تمكنك من تقديم البلاغات والشكاوى إلى جميع الوزارات والجهات الحكومية
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => setCurrentView('register')}>
                ابدأ الآن <ChevronLeft className="h-4 w-4 mr-2" />
              </Button>
              <Button size="lg" variant="outline" onClick={() => setCurrentView('login')}>
                لديك حساب؟ سجل دخولك
              </Button>
            </div>
          </div>
        </section>

        <section className="container mx-auto px-4 py-8 md:py-12">
          <div className="grid md:grid-cols-3 gap-4 md:gap-6">
            {[
              { icon: FileText, title: 'تقديم البلاغات', desc: 'قدّم بلاغك إلى أي جهة حكومية بسهولة' },
              { icon: Eye, title: 'تتبع البلاغات', desc: 'تتبع حالة بلاغك في أي وقت' },
              { icon: Users, title: 'إشعارات فورية', desc: 'احصل على إشعارات عند تحديث حالة بلاغك' }
            ].map((item, i) => (
              <Card key={i} className="text-center p-4 md:p-6 border-emerald-100">
                <div className="w-12 h-12 md:w-14 md:h-14 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3 md:mb-4">
                  <item.icon className="h-6 w-6 md:h-7 md:w-7 text-emerald-600" />
                </div>
                <h3 className="text-base md:text-lg font-semibold mb-1 md:mb-2">{item.title}</h3>
                <p className="text-gray-600 text-xs md:text-sm">{item.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="container mx-auto px-4 py-8 md:py-12 bg-white rounded-2xl mb-4 md:mb-8">
          <h3 className="text-xl md:text-2xl font-bold text-center mb-6 md:mb-8">الجهات الحكومية المدعومة</h3>
          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 md:gap-4">
            {ministries.slice(0, 12).map((ministry) => (
              <div key={ministry.id} className="flex flex-col items-center p-2 md:p-4 rounded-lg hover:bg-gray-50 transition-colors">
                <Building className="h-8 w-8 md:h-10 md:w-10 text-gray-400 mb-1 md:mb-2" />
                <span className="text-[10px] md:text-xs text-center text-gray-600">{ministry.nameAr}</span>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-auto bg-gray-900 text-white py-6 md:py-8">
          <div className="container mx-auto px-4 text-center">
            <p className="text-xs md:text-sm text-gray-400">© 2025 منصة البلاغات الحكومية - جميع الحقوق محفوظة</p>
          </div>
        </footer>
      </div>
    );
  }

  // صفحة تسجيل الدخول
  if (effectiveView === 'login') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-emerald-50 to-white p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Building2 className="h-8 w-8 text-emerald-600 mx-auto mb-4" />
            <CardTitle className="text-2xl">تسجيل الدخول</CardTitle>
            <CardDescription>أدخل بيانات حسابك للوصول إلى المنصة</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">البريد الإلكتروني</Label>
                <div className="relative">
                  <Mail className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                  <Input id="email" type="email" placeholder="example@email.com" className="pr-10" value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">كلمة المرور</Label>
                <div className="relative">
                  <Lock className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                  <Input id="password" type="password" placeholder="••••••••" className="pr-10" value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} required />
                </div>
              </div>
              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={loading}>
                {loading ? 'جاري التحميل...' : 'تسجيل الدخول'}
              </Button>
            </form>
            <Separator className="my-4" />
            <div className="text-center text-sm">
              <span className="text-gray-600">ليس لديك حساب؟</span>
              <Button variant="link" className="text-emerald-600" onClick={() => setCurrentView('register')}>إنشاء حساب جديد</Button>
            </div>
            <Button variant="ghost" className="w-full mt-2" onClick={() => setCurrentView('landing')}>العودة للصفحة الرئيسية</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // صفحة التسجيل
  if (effectiveView === 'register') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-emerald-50 to-white p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <Building2 className="h-8 w-8 text-emerald-600 mx-auto mb-4" />
            <CardTitle className="text-2xl">إنشاء حساب جديد</CardTitle>
            <CardDescription>أنشئ حسابك كمواطن للبدء في تقديم البلاغات</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegister} className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="name">الاسم الكامل</Label>
                <div className="relative">
                  <User className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                  <Input id="name" placeholder="أدخل اسمك الكامل" className="pr-10" value={registerForm.name} onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-email">البريد الإلكتروني</Label>
                <div className="relative">
                  <Mail className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                  <Input id="reg-email" type="email" placeholder="example@email.com" className="pr-10" value={registerForm.email} onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">رقم الجوال</Label>
                <div className="relative">
                  <Phone className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                  <Input id="phone" type="tel" placeholder="05xxxxxxxx" className="pr-10" value={registerForm.phone} onChange={(e) => setRegisterForm({ ...registerForm, phone: e.target.value })} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-password">كلمة المرور</Label>
                <div className="relative">
                  <Lock className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                  <Input id="reg-password" type="password" placeholder="••••••••" className="pr-10" value={registerForm.password} onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">تأكيد كلمة المرور</Label>
                <div className="relative">
                  <Lock className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                  <Input id="confirm-password" type="password" placeholder="••••••••" className="pr-10" value={registerForm.confirmPassword} onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })} required />
                </div>
              </div>
              <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={loading}>
                {loading ? 'جاري التسجيل...' : 'إنشاء الحساب'}
              </Button>
            </form>
            <Separator className="my-4" />
            <div className="text-center text-sm">
              <span className="text-gray-600">لديك حساب بالفعل؟</span>
              <Button variant="link" className="text-emerald-600" onClick={() => setCurrentView('login')}>تسجيل الدخول</Button>
            </div>
            <Button variant="ghost" className="w-full mt-2" onClick={() => setCurrentView('landing')}>العودة للصفحة الرئيسية</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // صفحة التحقق من OTP
  if (effectiveView === 'otp') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-emerald-50 to-white p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto mb-4" />
            <CardTitle className="text-2xl">التحقق من الحساب</CardTitle>
            <CardDescription>أدخل رمز التحقق المرسل إلى جوالك أو بريدك الإلكتروني</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-center">
              <InputOTP maxLength={6} value={otpCode} onChange={setOtpCode}>
                <InputOTPGroup>
                  {[0,1,2,3,4,5].map(i => <InputOTPSlot key={i} index={i} />)}
                </InputOTPGroup>
              </InputOTP>
            </div>
            <Button onClick={handleVerifyOTP} className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={loading || otpCode.length !== 6}>
              {loading ? 'جاري التحقق...' : 'تأكيد'}
            </Button>
            <p className="text-center text-sm text-gray-500">
              لم يصلك الرمز؟ <Button variant="link" className="text-emerald-600 p-0">إعادة الإرسال</Button>
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // لوحة التحكم
  if (effectiveView === 'dashboard' && user) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        {/* Header */}
        <header className="bg-white border-b sticky top-0 z-50">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-3">
              {/* Mobile Menu */}
              <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-64 p-4">
                  <SheetTitle className="sr-only">القائمة الرئيسية</SheetTitle>
                  <SheetDescription className="sr-only">قائمة التنقل الرئيسية للتطبيق</SheetDescription>
                  <div className="mb-4 pb-4 border-b">
                    <p className="font-medium">{user.name}</p>
                    <p className="text-sm text-gray-500">
                      {user.role === 'CITIZEN' ? 'مواطن' : user.role === 'EMPLOYEE' ? `موظف - ${user.ministry?.nameAr}` : 'مدير النظام'}
                    </p>
                  </div>
                  <SidebarContent user={user} activeTab={activeTab} setActiveTab={setActiveTab} onNavigate={() => setSheetOpen(false)} />
                </SheetContent>
              </Sheet>
              <Building2 className="h-6 w-6 md:h-7 md:w-7 text-emerald-600" />
              <h1 className="text-base md:text-lg font-bold text-gray-900">منصة البلاغات الحكومية</h1>
            </div>
            <div className="flex items-center gap-2 md:gap-4">
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium">{user.name}</p>
                <p className="text-xs text-gray-500">
                  {user.role === 'CITIZEN' ? 'مواطن' : user.role === 'EMPLOYEE' ? `موظف - ${user.ministry?.nameAr}` : 'مدير النظام'}
                </p>
              </div>
              <Button variant="ghost" size="icon" onClick={handleLogout}>
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </header>

        <div className="flex-1 flex">
          {/* Desktop Sidebar */}
          <aside className="w-64 bg-white border-l p-4 hidden md:block">
            <SidebarContent user={user} activeTab={activeTab} setActiveTab={setActiveTab} />
          </aside>

          {/* Main Content */}
          <main className="flex-1 p-4 md:p-6 overflow-auto">
            {/* Citizen Dashboard */}
            {user.role === 'CITIZEN' && (
              <>
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <h2 className="text-xl md:text-2xl font-bold">مرحباً، {user.name}</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                      {[
                        { icon: FileText, value: reports.length, label: 'إجمالي البلاغات', bg: 'bg-gray-100', color: 'text-gray-600' },
                        { icon: Clock, value: reports.filter(r => r.status === 'PENDING').length, label: 'قيد المراجعة', bg: 'bg-yellow-100', color: 'text-yellow-600' },
                        { icon: Hourglass, value: reports.filter(r => r.status === 'IN_PROGRESS').length, label: 'جاري المعالجة', bg: 'bg-blue-100', color: 'text-blue-600' },
                        { icon: CheckCircle, value: reports.filter(r => r.status === 'COMPLETED').length, label: 'تم الإنهاء', bg: 'bg-green-100', color: 'text-green-600' }
                      ].map((item, i) => (
                        <Card key={i}>
                          <CardContent className="p-3 md:p-4 flex items-center gap-3 md:gap-4">
                            <div className={`w-10 h-10 md:w-12 md:h-12 ${item.bg} rounded-full flex items-center justify-center`}>
                              <item.icon className={`h-5 w-5 md:h-6 md:w-6 ${item.color}`} />
                            </div>
                            <div>
                              <p className="text-xl md:text-2xl font-bold">{item.value}</p>
                              <p className="text-xs md:text-sm text-gray-500">{item.label}</p>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base md:text-lg">أحدث البلاغات</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {reports.length === 0 ? (
                          <p className="text-center text-gray-500 py-8">لا توجد بلاغات حتى الآن</p>
                        ) : (
                          <div className="space-y-3">
                            {reports.slice(0, 5).map((report) => (
                              <div key={report.id} className="flex flex-col md:flex-row md:items-center justify-between p-3 md:p-4 bg-gray-50 rounded-lg gap-2">
                                <div>
                                  <p className="font-medium text-sm md:text-base">{report.title}</p>
                                  <p className="text-xs md:text-sm text-gray-500">{report.ministry.nameAr} • {report.referenceNumber}</p>
                                </div>
                                {getStatusBadge(report.status)}
                              </div>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                )}

                {activeTab === 'new-report' && (
                  <Card className="max-w-2xl mx-auto">
                    <CardHeader>
                      <CardTitle>تقديم بلاغ جديد</CardTitle>
                      <CardDescription>أدخل تفاصيل البلاغ الذي تريد تقديمه</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleSubmitReport} className="space-y-4">
                        <div className="space-y-2">
                          <Label>عنوان البلاغ</Label>
                          <Input placeholder="أدخل عنوان البلاغ" value={reportForm.title} onChange={(e) => setReportForm({ ...reportForm, title: e.target.value })} required />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>نوع البلاغ</Label>
                            <Select value={reportForm.typeId} onValueChange={(value) => setReportForm({ ...reportForm, typeId: value })}>
                              <SelectTrigger><SelectValue placeholder="اختر نوع البلاغ" /></SelectTrigger>
                              <SelectContent>
                                {reportTypes.map((type) => <SelectItem key={type.id} value={type.id}>{type.nameAr}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>الجهة الحكومية</Label>
                            <Select value={reportForm.ministryId} onValueChange={(value) => setReportForm({ ...reportForm, ministryId: value })}>
                              <SelectTrigger><SelectValue placeholder="اختر الجهة" /></SelectTrigger>
                              <SelectContent>
                                {ministries.map((ministry) => <SelectItem key={ministry.id} value={ministry.id}>{ministry.nameAr}</SelectItem>)}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>الموقع النصي (اختياري)</Label>
                          <div className="relative">
                            <MapPin className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                            <Input placeholder="أدخل وصف الموقع" className="pr-10" value={reportForm.location} onChange={(e) => setReportForm({ ...reportForm, location: e.target.value })} />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>تحديد الموقع على الخريطة</Label>
                          <LocationPicker 
                            latitude={reportForm.latitude}
                            longitude={reportForm.longitude}
                            onLocationChange={(lat, lng) => setReportForm({ ...reportForm, latitude: lat, longitude: lng })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>تفاصيل البلاغ</Label>
                          <Textarea placeholder="اشرح تفاصيل البلاغ بالكامل..." rows={5} value={reportForm.description} onChange={(e) => setReportForm({ ...reportForm, description: e.target.value })} required />
                        </div>
                        <div className="space-y-2">
                          <Label>إرفاق صور أو فيديوهات (اختياري)</Label>
                          <div className="border-2 border-dashed rounded-lg p-4 md:p-6 text-center hover:bg-gray-50 cursor-pointer relative">
                            <input 
                              type="file" 
                              multiple 
                              accept="image/*,video/*" 
                              onChange={handleFileUpload}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                              disabled={uploadingFiles}
                            />
                            <Upload className="h-6 w-6 md:h-8 md:w-8 mx-auto text-gray-400 mb-2" />
                            <p className="text-xs md:text-sm text-gray-500">
                              {uploadingFiles ? 'جاري الرفع...' : 'انقر لاختيار صور أو فيديوهات'}
                            </p>
                            <p className="text-[10px] md:text-xs text-gray-400 mt-1">
                              الأنواع المدعومة: JPEG, PNG, GIF, WebP, MP4, WebM, MOV (الحد الأقصى 50 ميجابايت)
                            </p>
                          </div>
                          
                          {/* معاينة الملفات المرفوعة */}
                          {uploadedFiles.length > 0 && (
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-3">
                              {uploadedFiles.map((file, index) => (
                                <div key={index} className="relative group">
                                  {file.fileType === 'image' ? (
                                    <img 
                                      src={file.filePath} 
                                      alt={file.fileName}
                                      className="w-full h-24 md:h-32 object-cover rounded-lg border"
                                    />
                                  ) : (
                                    <div className="w-full h-24 md:h-32 bg-gray-100 rounded-lg border flex items-center justify-center">
                                      <div className="text-center">
                                        <video className="h-12 w-12 mx-auto text-gray-400" />
                                        <p className="text-xs text-gray-500 mt-1">فيديو</p>
                                      </div>
                                    </div>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveFile(index)}
                                    className="absolute top-1 left-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <XCircle className="h-4 w-4" />
                                  </button>
                                  <p className="text-[10px] text-gray-500 truncate mt-1">{file.fileName}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <Button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700" disabled={loading}>
                          {loading ? 'جاري الإرسال...' : 'إرسال البلاغ'}
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                )}

                {activeTab === 'my-reports' && (
                  <div className="space-y-6">
                    <h2 className="text-xl md:text-2xl font-bold">بلاغاتي</h2>
                    {reports.length === 0 ? (
                      <Card>
                        <CardContent className="text-center py-12">
                          <FileText className="h-12 w-12 md:h-16 md:w-16 mx-auto text-gray-300 mb-4" />
                          <p className="text-gray-500 mb-4">لم تقم بتقديم أي بلاغات بعد</p>
                          <Button onClick={() => setActiveTab('new-report')} className="bg-emerald-600 hover:bg-emerald-700">تقديم بلاغ جديد</Button>
                        </CardContent>
                      </Card>
                    ) : (
                      <div className="grid gap-3 md:gap-4">
                        {reports.map((report) => (
                          <Card key={report.id}>
                            <CardContent className="p-3 md:p-4">
                              <div className="flex flex-col md:flex-row md:items-start justify-between gap-2">
                                <div className="space-y-1">
                                  <p className="font-semibold text-sm md:text-base">{report.title}</p>
                                  <p className="text-xs md:text-sm text-gray-500">{report.referenceNumber}</p>
                                  <div className="flex flex-wrap items-center gap-2 md:gap-4 text-xs md:text-sm text-gray-600">
                                    <span className="flex items-center gap-1"><Building className="h-3 w-3 md:h-4 md:w-4" />{report.ministry.nameAr}</span>
                                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3 md:h-4 md:w-4" />{new Date(report.createdAt).toLocaleDateString('ar-SA')}</span>
                                  </div>
                                </div>
                                {getStatusBadge(report.status)}
                              </div>
                              <Separator className="my-2 md:my-3" />
                              <p className="text-xs md:text-sm text-gray-600 line-clamp-2">{report.description}</p>
                              <div className="mt-3 flex justify-end">
                                <Button size="sm" variant="outline" onClick={() => setViewingReport(report)}>
                                  <Eye className="h-4 w-4 ml-1" />
                                  عرض التفاصيل
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                    
                    {/* Report Details Dialog for Citizen */}
                    <Dialog open={!!viewingReport} onOpenChange={(open) => !open && setViewingReport(null)}>
                      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        {viewingReport && (
                          <>
                            <DialogHeader>
                              <DialogTitle className="flex items-center gap-2">
                                تفاصيل البلاغ
                                {getStatusBadge(viewingReport.status)}
                              </DialogTitle>
                              <DialogDescription>
                                رقم المرجع: {viewingReport.referenceNumber}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label className="text-gray-500">عنوان البلاغ</Label>
                                  <p className="font-medium">{viewingReport.title}</p>
                                </div>
                                <div>
                                  <Label className="text-gray-500">الجهة الحكومية</Label>
                                  <p className="font-medium">{viewingReport.ministry.nameAr}</p>
                                </div>
                                <div>
                                  <Label className="text-gray-500">نوع البلاغ</Label>
                                  <p className="font-medium">{viewingReport.type.nameAr}</p>
                                </div>
                                <div>
                                  <Label className="text-gray-500">تاريخ التقديم</Label>
                                  <p className="font-medium">{new Date(viewingReport.createdAt).toLocaleDateString('ar-SA')}</p>
                                </div>
                              </div>
                              <Separator />
                              <div>
                                <Label className="text-gray-500">تفاصيل البلاغ</Label>
                                <p className="mt-1 text-gray-700 whitespace-pre-wrap">{viewingReport.description}</p>
                              </div>
                              {viewingReport.location && (
                                <div>
                                  <Label className="text-gray-500">وصف الموقع</Label>
                                  <p className="mt-1 text-gray-700 flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-gray-400" />
                                    {viewingReport.location}
                                  </p>
                                </div>
                              )}
                              {viewingReport.latitude && viewingReport.longitude && (
                                <div>
                                  <Label className="text-gray-500 mb-2 block">موقع البلاغ على الخريطة</Label>
                                  <LocationViewer 
                                    latitude={viewingReport.latitude} 
                                    longitude={viewingReport.longitude}
                                    locationName={viewingReport.location}
                                  />
                                </div>
                              )}
                              {viewingReport.attachments && viewingReport.attachments.length > 0 && (
                                <div>
                                  <Label className="text-gray-500 mb-2 block">الصور والفيديوهات المرفقة</Label>
                                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {viewingReport.attachments.map((attachment) => (
                                      <div key={attachment.id} className="border rounded-lg overflow-hidden">
                                        {attachment.fileType === 'image' ? (
                                          <img 
                                            src={attachment.filePath} 
                                            alt={attachment.fileName}
                                            className="w-full h-32 object-cover"
                                          />
                                        ) : (
                                          <video 
                                            src={attachment.filePath} 
                                            controls
                                            className="w-full h-32 object-cover"
                                          />
                                        )}
                                        <div className="p-2 bg-gray-50">
                                          <p className="text-xs text-gray-600 truncate">{attachment.fileName}</p>
                                          <p className="text-[10px] text-gray-400">
                                            {(attachment.fileSize / 1024).toFixed(1)} كيلوبايت
                                          </p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                              <Separator />
                              <div className="flex justify-end">
                                <Button variant="outline" onClick={() => setViewingReport(null)}>إغلاق</Button>
                              </div>
                            </div>
                          </>
                        )}
                      </DialogContent>
                    </Dialog>
                  </div>
                )}
              </>
            )}

            {/* Employee Dashboard */}
            {user.role === 'EMPLOYEE' && (
              <>
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <h2 className="text-xl md:text-2xl font-bold">لوحة التحكم - {user.ministry?.nameAr}</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                      {[
                        { icon: FileText, value: reports.length, label: 'إجمالي البلاغات', bg: 'bg-gray-100', color: 'text-gray-600' },
                        { icon: Clock, value: reports.filter(r => r.status === 'PENDING').length, label: 'بانتظار المراجعة', bg: 'bg-yellow-100', color: 'text-yellow-600' },
                        { icon: Hourglass, value: reports.filter(r => r.status === 'IN_PROGRESS').length, label: 'قيد المعالجة', bg: 'bg-blue-100', color: 'text-blue-600' },
                        { icon: CheckCircle, value: reports.filter(r => r.status === 'COMPLETED').length, label: 'تم الإنهاء', bg: 'bg-green-100', color: 'text-green-600' }
                      ].map((item, i) => (
                        <Card key={i}>
                          <CardContent className="p-3 md:p-4 flex items-center gap-3 md:gap-4">
                            <div className={`w-10 h-10 md:w-12 md:h-12 ${item.bg} rounded-full flex items-center justify-center`}>
                              <item.icon className={`h-5 w-5 md:h-6 md:w-6 ${item.color}`} />
                            </div>
                            <div>
                              <p className="text-xl md:text-2xl font-bold">{item.value}</p>
                              <p className="text-xs md:text-sm text-gray-500">{item.label}</p>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base md:text-lg">البلاغات بانتظار المراجعة</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {reports.filter(r => r.status === 'PENDING').slice(0, 5).map((report) => (
                            <div key={report.id} className="p-3 md:p-4 border rounded-lg">
                              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                                <div>
                                  <p className="font-medium text-sm md:text-base">{report.title}</p>
                                  <p className="text-xs md:text-sm text-gray-500">{report.referenceNumber}</p>
                                </div>
                                <Button size="sm" className="bg-emerald-600 w-full md:w-auto" onClick={() => handleUpdateReportStatus(report.id, 'IN_PROGRESS')}>بدء المعالجة</Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {activeTab === 'reports' && (
                  <div className="space-y-6">
                    <h2 className="text-xl md:text-2xl font-bold">البلاغات</h2>
                    <div className="grid gap-3 md:gap-4">
                      {reports.map((report) => (
                        <Card key={report.id}>
                          <CardContent className="p-3 md:p-4">
                            <div className="flex flex-col md:flex-row md:items-start justify-between gap-2 mb-3">
                              <div>
                                <p className="font-semibold text-sm md:text-base">{report.title}</p>
                                <p className="text-xs md:text-sm text-gray-500">{report.referenceNumber}</p>
                              </div>
                              {getStatusBadge(report.status)}
                            </div>
                            <p className="text-xs md:text-sm text-gray-600 mb-4">{report.description}</p>
                            <Separator className="mb-4" />
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                              <p className="text-xs md:text-sm text-gray-500">{new Date(report.createdAt).toLocaleDateString('ar-SA')}</p>
                              <div className="flex gap-2">
                                <Button size="sm" variant="outline" className="flex-1 md:flex-none" onClick={() => setViewingReport(report)}>
                                  <Eye className="h-4 w-4 ml-1" />
                                  التفاصيل
                                </Button>
                                {report.status === 'PENDING' && (
                                  <Button size="sm" className="bg-emerald-600 flex-1 md:flex-none" onClick={() => handleUpdateReportStatus(report.id, 'IN_PROGRESS')}>بدء المعالجة</Button>
                                )}
                                {report.status === 'IN_PROGRESS' && (
                                  <Button size="sm" className="bg-green-600 flex-1 md:flex-none" onClick={() => handleUpdateReportStatus(report.id, 'COMPLETED', 'تم إنهاء البلاغ')}>إنهاء البلاغ</Button>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Report Details Dialog for Employee */}
                <Dialog open={!!viewingReport} onOpenChange={(open) => !open && setViewingReport(null)}>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    {viewingReport && (
                      <>
                        <DialogHeader>
                          <DialogTitle className="flex items-center gap-2">
                            تفاصيل البلاغ
                            {getStatusBadge(viewingReport.status)}
                          </DialogTitle>
                          <DialogDescription>
                            رقم المرجع: {viewingReport.referenceNumber}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label className="text-gray-500">عنوان البلاغ</Label>
                              <p className="font-medium">{viewingReport.title}</p>
                            </div>
                            <div>
                              <Label className="text-gray-500">الجهة الحكومية</Label>
                              <p className="font-medium">{viewingReport.ministry.nameAr}</p>
                            </div>
                            <div>
                              <Label className="text-gray-500">نوع البلاغ</Label>
                              <p className="font-medium">{viewingReport.type.nameAr}</p>
                            </div>
                            <div>
                              <Label className="text-gray-500">تاريخ التقديم</Label>
                              <p className="font-medium">{new Date(viewingReport.createdAt).toLocaleDateString('ar-SA')}</p>
                            </div>
                          </div>
                          <Separator />
                          <div>
                            <Label className="text-gray-500">تفاصيل البلاغ</Label>
                            <p className="mt-1 text-gray-700 whitespace-pre-wrap">{viewingReport.description}</p>
                          </div>
                          {viewingReport.location && (
                            <div>
                              <Label className="text-gray-500">وصف الموقع</Label>
                              <p className="mt-1 text-gray-700 flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-gray-400" />
                                {viewingReport.location}
                              </p>
                            </div>
                          )}
                          {viewingReport.latitude && viewingReport.longitude && (
                            <div>
                              <Label className="text-gray-500 mb-2 block">موقع البلاغ على الخريطة</Label>
                              <LocationViewer 
                                latitude={viewingReport.latitude} 
                                longitude={viewingReport.longitude}
                                locationName={viewingReport.location}
                              />
                            </div>
                          )}
                          {viewingReport.attachments && viewingReport.attachments.length > 0 && (
                            <div>
                              <Label className="text-gray-500 mb-2 block">الصور والفيديوهات المرفقة</Label>
                              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {viewingReport.attachments.map((attachment) => (
                                  <div key={attachment.id} className="border rounded-lg overflow-hidden">
                                    {attachment.fileType === 'image' ? (
                                      <img 
                                        src={attachment.filePath} 
                                        alt={attachment.fileName}
                                        className="w-full h-32 object-cover"
                                      />
                                    ) : (
                                      <video 
                                        src={attachment.filePath} 
                                        controls
                                        className="w-full h-32 object-cover"
                                      />
                                    )}
                                    <div className="p-2 bg-gray-50">
                                      <p className="text-xs text-gray-600 truncate">{attachment.fileName}</p>
                                      <p className="text-[10px] text-gray-400">
                                        {(attachment.fileSize / 1024).toFixed(1)} كيلوبايت
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          {viewingReport.notes && viewingReport.notes.length > 0 && (
                            <div>
                              <Label className="text-gray-500 mb-2 block">الملاحظات</Label>
                              <div className="space-y-2">
                                {viewingReport.notes.map((note) => (
                                  <div key={note.id} className="bg-gray-50 p-3 rounded-lg">
                                    <p className="text-sm">{note.content}</p>
                                    <p className="text-xs text-gray-400 mt-1">
                                      {new Date(note.createdAt).toLocaleDateString('ar-SA')}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          <Separator />
                          <div className="flex gap-2 justify-end">
                            {viewingReport.status === 'PENDING' && (
                              <Button className="bg-emerald-600" onClick={() => { handleUpdateReportStatus(viewingReport.id, 'IN_PROGRESS'); setViewingReport(null); }}>
                                بدء المعالجة
                              </Button>
                            )}
                            {viewingReport.status === 'IN_PROGRESS' && (
                              <Button className="bg-green-600" onClick={() => { handleUpdateReportStatus(viewingReport.id, 'COMPLETED', 'تم إنهاء البلاغ'); setViewingReport(null); }}>
                                إنهاء البلاغ
                              </Button>
                            )}
                            <Button variant="outline" onClick={() => setViewingReport(null)}>إغلاق</Button>
                          </div>
                        </div>
                      </>
                    )}
                  </DialogContent>
                </Dialog>
              </>
            )}

            {/* Admin Dashboard */}
            {user.role === 'ADMIN' && (
              <>
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <h2 className="text-xl md:text-2xl font-bold">لوحة تحكم المدير</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
                      {[
                        { icon: FileText, value: reports.length, label: 'إجمالي البلاغات', bg: 'bg-emerald-100', color: 'text-emerald-600' },
                        { icon: Building2, value: ministries.length, label: 'الوزارات', bg: 'bg-blue-100', color: 'text-blue-600' },
                        { icon: Users, value: employees.length, label: 'الموظفين', bg: 'bg-purple-100', color: 'text-purple-600' },
                        { icon: TrendingUp, value: reports.length > 0 ? Math.round((reports.filter(r => r.status === 'COMPLETED').length / reports.length) * 100) + '%' : '0%', label: 'نسبة الإنهاء', bg: 'bg-green-100', color: 'text-green-600' }
                      ].map((item, i) => (
                        <Card key={i}>
                          <CardContent className="p-3 md:p-4 flex items-center gap-3 md:gap-4">
                            <div className={`w-10 h-10 md:w-12 md:h-12 ${item.bg} rounded-full flex items-center justify-center`}>
                              <item.icon className={`h-5 w-5 md:h-6 md:w-6 ${item.color}`} />
                            </div>
                            <div>
                              <p className="text-xl md:text-2xl font-bold">{item.value}</p>
                              <p className="text-xs md:text-sm text-gray-500">{item.label}</p>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-base md:text-lg">البلاغات حسب الوزارة</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {ministries.slice(0, 6).map((ministry) => {
                            const count = reports.filter(r => r.ministryId === ministry.id).length;
                            return (
                              <div key={ministry.id} className="flex items-center gap-3 md:gap-4">
                                <div className="w-24 md:w-32 text-xs md:text-sm truncate">{ministry.nameAr}</div>
                                <Progress value={reports.length > 0 ? (count / reports.length) * 100 : 0} className="flex-1 h-2" />
                                <div className="w-8 md:w-12 text-xs md:text-sm text-left">{count}</div>
                              </div>
                            );
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}

                {activeTab === 'ministries' && (
                  <div className="space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <h2 className="text-xl md:text-2xl font-bold">إدارة الوزارات</h2>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button className="bg-emerald-600 hover:bg-emerald-700 w-full md:w-auto">
                            <Plus className="h-4 w-4 ml-2" /> إضافة وزارة
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle>إضافة وزارة جديدة</DialogTitle>
                            <DialogDescription>أدخل بيانات الوزارة الجديدة</DialogDescription>
                          </DialogHeader>
                          <form onSubmit={handleCreateMinistry} className="space-y-4">
                            <div className="space-y-2">
                              <Label>اسم الوزارة بالعربية *</Label>
                              <Input 
                                placeholder="مثال: وزارة الصحة" 
                                value={ministryForm.nameAr} 
                                onChange={(e) => setMinistryForm({ ...ministryForm, nameAr: e.target.value })} 
                                required 
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>اسم الوزارة بالإنجليزية (اختياري)</Label>
                              <Input 
                                placeholder="Ministry of Health" 
                                value={ministryForm.nameEn} 
                                onChange={(e) => setMinistryForm({ ...ministryForm, nameEn: e.target.value })} 
                              />
                            </div>
                            <DialogFooter>
                              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 w-full" disabled={loading}>
                                {loading ? 'جاري الإنشاء...' : 'إنشاء الوزارة'}
                              </Button>
                            </DialogFooter>
                          </form>
                        </DialogContent>
                      </Dialog>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                      {ministries.map((ministry) => (
                        <Card key={ministry.id}>
                          <CardContent className="p-3 md:p-4">
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 md:w-12 md:h-12 bg-gray-100 rounded-full flex items-center justify-center">
                                  <Building className="h-5 w-5 md:h-6 md:w-6 text-gray-600" />
                                </div>
                                <div>
                                  <p className="font-medium text-sm md:text-base">{ministry.nameAr}</p>
                                  <p className="text-xs md:text-sm text-gray-500">{reports.filter(r => r.ministryId === ministry.id).length} بلاغ</p>
                                </div>
                              </div>
                              <Button 
                                size="sm" 
                                variant="ghost" 
                                className="text-red-500 hover:text-red-700 hover:bg-red-50"
                                onClick={() => setDeletingMinistry(ministry)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>

                    {/* Delete Ministry Confirmation Dialog */}
                    <Dialog open={!!deletingMinistry} onOpenChange={(open) => !open && setDeletingMinistry(null)}>
                      <DialogContent className="max-w-sm">
                        <DialogHeader>
                          <DialogTitle>تأكيد حذف الوزارة</DialogTitle>
                          <DialogDescription>
                            هل أنت متأكد من حذف وزارة "{deletingMinistry?.nameAr}"؟
                            <br />
                            <span className="text-amber-600 text-xs">
                              ملاحظة: إذا كانت هناك بلاغات مرتبطة بالوزارة، سيتم تعطيلها بدلاً من حذفها.
                            </span>
                          </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="gap-2">
                          <Button variant="outline" onClick={() => setDeletingMinistry(null)} className="w-full md:w-auto">إلغاء</Button>
                          <Button variant="destructive" onClick={handleDeleteMinistry} disabled={loading} className="w-full md:w-auto">
                            {loading ? 'جاري الحذف...' : 'حذف'}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                )}

                {activeTab === 'employees' && (
                  <div className="space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <h2 className="text-xl md:text-2xl font-bold">إدارة الموظفين</h2>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button className="bg-emerald-600 hover:bg-emerald-700 w-full md:w-auto">
                            <Plus className="h-4 w-4 ml-2" /> إضافة موظف
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-md">
                          <DialogHeader>
                            <DialogTitle>إضافة موظف جديد</DialogTitle>
                            <DialogDescription>أدخل بيانات الموظف الجديد</DialogDescription>
                          </DialogHeader>
                          <form onSubmit={handleCreateEmployee} className="space-y-4">
                            <div className="space-y-2">
                              <Label>اسم الموظف</Label>
                              <Input placeholder="أدخل اسم الموظف" value={employeeForm.name} onChange={(e) => setEmployeeForm({ ...employeeForm, name: e.target.value })} required />
                            </div>
                            <div className="space-y-2">
                              <Label>البريد الإلكتروني</Label>
                              <Input type="email" placeholder="email@example.com" value={employeeForm.email} onChange={(e) => setEmployeeForm({ ...employeeForm, email: e.target.value })} required />
                            </div>
                            <div className="space-y-2">
                              <Label>رقم الجوال</Label>
                              <Input type="tel" placeholder="05xxxxxxxx" value={employeeForm.phone} onChange={(e) => setEmployeeForm({ ...employeeForm, phone: e.target.value })} required />
                            </div>
                            <div className="space-y-2">
                              <Label>كلمة المرور</Label>
                              <Input type="password" placeholder="••••••••" value={employeeForm.password} onChange={(e) => setEmployeeForm({ ...employeeForm, password: e.target.value })} required />
                            </div>
                            <div className="space-y-2">
                              <Label>الوزارة</Label>
                              <Select value={employeeForm.ministryId} onValueChange={(value) => setEmployeeForm({ ...employeeForm, ministryId: value })}>
                                <SelectTrigger><SelectValue placeholder="اختر الوزارة" /></SelectTrigger>
                                <SelectContent>
                                  {ministries.map((ministry) => <SelectItem key={ministry.id} value={ministry.id}>{ministry.nameAr}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                            <DialogFooter>
                              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-700 w-full" disabled={loading}>
                                {loading ? 'جاري الإنشاء...' : 'إنشاء الموظف'}
                              </Button>
                            </DialogFooter>
                          </form>
                        </DialogContent>
                      </Dialog>
                    </div>
                    
                    <Card>
                      <CardContent className="p-0">
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="text-right p-3 md:p-4 font-medium text-xs md:text-sm">الاسم</th>
                                <th className="text-right p-3 md:p-4 font-medium text-xs md:text-sm hidden md:table-cell">البريد</th>
                                <th className="text-right p-3 md:p-4 font-medium text-xs md:text-sm hidden sm:table-cell">الوزارة</th>
                                <th className="text-right p-3 md:p-4 font-medium text-xs md:text-sm">الحالة</th>
                                <th className="text-right p-3 md:p-4 font-medium text-xs md:text-sm">إجراءات</th>
                              </tr>
                            </thead>
                            <tbody>
                              {employees.map((employee) => (
                                <tr key={employee.id} className="border-t">
                                  <td className="p-3 md:p-4 text-sm">{employee.name}</td>
                                  <td className="p-3 md:p-4 text-sm hidden md:table-cell">{employee.email}</td>
                                  <td className="p-3 md:p-4 text-sm hidden sm:table-cell">{employee.ministry?.nameAr}</td>
                                  <td className="p-3 md:p-4">
                                    <Badge variant={employee.isActive ? 'default' : 'secondary'}>{employee.isActive ? 'فعال' : 'غير فعال'}</Badge>
                                  </td>
                                  <td className="p-3 md:p-4">
                                    <div className="flex gap-2">
                                      <Button size="sm" variant="outline" onClick={() => setEditingEmployee(employee)}>
                                        <Edit className="h-4 w-4" />
                                      </Button>
                                      <Button size="sm" variant="destructive" onClick={() => setDeletingEmployee(employee)}>
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Edit Employee Dialog */}
                    <Dialog open={!!editingEmployee} onOpenChange={(open) => !open && setEditingEmployee(null)}>
                      <DialogContent className="max-w-md">
                        <DialogHeader>
                          <DialogTitle>تعديل بيانات الموظف</DialogTitle>
                        </DialogHeader>
                        {editingEmployee && (
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <Label>الاسم</Label>
                              <Input value={editingEmployee.name} onChange={(e) => setEditingEmployee({ ...editingEmployee, name: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                              <Label>رقم الجوال</Label>
                              <Input value={editingEmployee.phone} onChange={(e) => setEditingEmployee({ ...editingEmployee, phone: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                              <Label>الوزارة</Label>
                              <Select value={editingEmployee.ministryId} onValueChange={(value) => setEditingEmployee({ ...editingEmployee, ministryId: value })}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  {ministries.map((ministry) => <SelectItem key={ministry.id} value={ministry.id}>{ministry.nameAr}</SelectItem>)}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="flex items-center gap-2">
                              <input type="checkbox" id="isActive" checked={editingEmployee.isActive} onChange={(e) => setEditingEmployee({ ...editingEmployee, isActive: e.target.checked })} className="h-4 w-4" />
                              <Label htmlFor="isActive">حساب مفعل</Label>
                            </div>
                            <DialogFooter className="gap-2">
                              <Button variant="outline" onClick={() => setEditingEmployee(null)} className="w-full md:w-auto">إلغاء</Button>
                              <Button onClick={handleUpdateEmployee} className="bg-emerald-600 hover:bg-emerald-700 w-full md:w-auto" disabled={loading}>
                                {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                              </Button>
                            </DialogFooter>
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>

                    {/* Delete Confirmation Dialog */}
                    <Dialog open={!!deletingEmployee} onOpenChange={(open) => !open && setDeletingEmployee(null)}>
                      <DialogContent className="max-w-sm">
                        <DialogHeader>
                          <DialogTitle>تأكيد الحذف</DialogTitle>
                          <DialogDescription>
                            هل أنت متأكد من حذف الموظف "{deletingEmployee?.name}"؟ لا يمكن التراجع عن هذا الإجراء.
                          </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="gap-2">
                          <Button variant="outline" onClick={() => setDeletingEmployee(null)} className="w-full md:w-auto">إلغاء</Button>
                          <Button variant="destructive" onClick={handleDeleteEmployee} disabled={loading} className="w-full md:w-auto">
                            {loading ? 'جاري الحذف...' : 'حذف'}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                )}

                {activeTab === 'all-reports' && (
                  <div className="space-y-6">
                    <h2 className="text-xl md:text-2xl font-bold">جميع البلاغات</h2>
                    <Card>
                      <CardContent className="p-0">
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="text-right p-3 md:p-4 font-medium text-xs md:text-sm">الرقم المرجعي</th>
                                <th className="text-right p-3 md:p-4 font-medium text-xs md:text-sm">العنوان</th>
                                <th className="text-right p-3 md:p-4 font-medium text-xs md:text-sm hidden md:table-cell">الوزارة</th>
                                <th className="text-right p-3 md:p-4 font-medium text-xs md:text-sm">الحالة</th>
                                <th className="text-right p-3 md:p-4 font-medium text-xs md:text-sm hidden sm:table-cell">التاريخ</th>
                              </tr>
                            </thead>
                            <tbody>
                              {reports.map((report) => (
                                <tr key={report.id} className="border-t">
                                  <td className="p-3 md:p-4 font-mono text-xs md:text-sm">{report.referenceNumber}</td>
                                  <td className="p-3 md:p-4 text-sm">{report.title}</td>
                                  <td className="p-3 md:p-4 text-sm hidden md:table-cell">{report.ministry.nameAr}</td>
                                  <td className="p-3 md:p-4">{getStatusBadge(report.status)}</td>
                                  <td className="p-3 md:p-4 text-sm hidden sm:table-cell">{new Date(report.createdAt).toLocaleDateString('ar-SA')}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    );
  }

  return null;
}
