# ⚖️ مكتب المستشار حسين الوشاحي
## نظام إدارة مكتب المحاماة

نظام متكامل لإدارة جميع عمليات مكتب المحاماة.

---

## 🚀 تشغيل المشروع

### المتطلبات
- Node.js v18+
- MongoDB v6+ (محلي أو Atlas)
- npm أو yarn

---

### 1. إعداد Backend

```bash
cd backend
npm install

# إعداد ملف البيئة
cp .env.example .env
# عدّل MONGO_URI إذا لزم

# إنشاء البيانات التجريبية
npm run seed

# تشغيل الخادم
npm run dev
# أو للإنتاج:
npm start
```

الخادم يعمل على: `http://localhost:5000`

---

### 2. إعداد Frontend

```bash
cd frontend
npm install
npm start
```

التطبيق يعمل على: `http://localhost:3000`

---

## 🔑 بيانات الدخول

| المستخدم | البريد الإلكتروني | كلمة المرور |
|----------|-------------------|-------------|
| مدير النظام | admin@alwishahi.law | admin123456 |
| محامي | lawyer@alwishahi.law | lawyer123456 |

---

## 📁 هيكل المشروع

```
law-office/
├── backend/
│   ├── server.js              ← نقطة الدخول
│   ├── models/
│   │   └── index.js           ← جميع نماذج MongoDB
│   ├── routes/
│   │   ├── auth.js            ← تسجيل الدخول
│   │   ├── clients.js         ← العملاء
│   │   ├── cases.js           ← القضايا
│   │   ├── sessions.js        ← الجلسات
│   │   ├── employees.js       ← الموظفون
│   │   ├── attendance.js      ← الحضور
│   │   ├── tasks.js           ← المهام
│   │   ├── expenses.js        ← المصاريف
│   │   ├── fees.js            ← الأتعاب
│   │   ├── payments.js        ← المدفوعات
│   │   ├── dashboard.js       ← لوحة التحكم
│   │   └── reports.js         ← التقارير
│   ├── middleware/
│   │   ├── auth.js            ← JWT middleware
│   │   └── upload.js          ← رفع الملفات
│   ├── utils/
│   │   ├── seed.js            ← بيانات تجريبية
│   │   └── makeRouter.js      ← مساعد إنشاء Routes
│   └── .env
│
└── frontend/
    └── src/
        ├── App.js             ← الراوتر الرئيسي
        ├── index.css          ← CSS العام
        ├── context/
        │   └── AuthContext.js ← إدارة المصادقة
        ├── utils/
        │   └── api.js         ← طبقة API
        ├── components/
        │   ├── layout/
        │   │   └── Layout.js  ← القالب الرئيسي + Sidebar
        │   └── ui/
        │       └── index.js   ← مكونات مشتركة
        └── pages/
            ├── LoginPage.js
            ├── DashboardPage.js
            ├── ClientsPage.js
            ├── CasesPage.js
            ├── SessionsPage.js
            ├── EmployeesPage.js
            ├── TasksPage.js
            ├── ExpensesPage.js
            ├── FeesPage.js
            ├── ReportsPage.js
            └── SettingsPage.js
```

---

## 🔌 API Endpoints

| Method | Endpoint | الوصف |
|--------|----------|-------|
| POST | /api/auth/login | تسجيل الدخول |
| GET | /api/auth/me | بيانات المستخدم الحالي |
| GET/POST | /api/clients | العملاء |
| GET/PUT/DELETE | /api/clients/:id | عميل محدد |
| GET/POST | /api/cases | القضايا |
| GET/PUT/DELETE | /api/cases/:id | قضية محددة |
| GET/POST | /api/sessions | الجلسات |
| GET/POST | /api/employees | الموظفون |
| GET/POST | /api/attendance | الحضور والانصراف |
| GET/POST | /api/tasks | المهام |
| GET/POST | /api/expenses | المصاريف |
| GET | /api/fees | الأتعاب والمدفوعات |
| GET/POST | /api/payments | الدفعات |
| GET | /api/dashboard/stats | إحصائيات لوحة التحكم |
| GET | /api/dashboard/upcoming-sessions | الجلسات القادمة |
| GET | /api/dashboard/alerts | التنبيهات |
| GET | /api/reports/summary | ملخص التقارير |

---

## 🛡️ الأمان

- JWT Authentication (مدة 30 يوم)
- تشفير كلمات المرور بـ bcrypt
- حماية Routes بـ middleware
- نظام أدوار: admin / lawyer / employee
- Permissions لكل وحدة (view/add/edit/delete)

---

## 🎨 التقنيات المستخدمة

**Frontend:** React 18 + React Router v6 + Recharts + react-hot-toast  
**Backend:** Node.js + Express.js + Mongoose  
**Database:** MongoDB  
**Auth:** JWT + bcryptjs  
**Upload:** Multer  
**Style:** CSS Custom Properties (بدون framework)

---

## 📝 ملاحظات للتطوير

- جميع الصفحات تعمل مع بيانات تجريبية عند عدم توفر الـ API
- رفع الملفات يتطلب مجلد `/backend/uploads/`
- استخدم `npm run seed` لإعادة تهيئة البيانات التجريبية
