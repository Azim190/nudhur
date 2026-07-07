# Nudhur (نُذُر) — Civil Defense Visit Alert System

Nudhur ("Alert/Warning") is a multi-tenant compliance and inspection visit tracking system built specifically for engineering consulting offices (Mumtaz Pro). It ensures active tracking of Civil Defense visits, schedules safety inspections, alerts officers through multiple notification channels, and archives compliance documentation.

---

## ENGLISH SYSTEM MANUAL

### 1. Project Directory Structure
*   `/backend` - NestJS Core REST API, Prisma ORM, PostgreSQL connection.
*   `/web` - Next.js (React) web dashboard utilizing Mumtaz Pro editorial styling rules.
*   `/mobile` - Android Kotlin Jetpack Compose application with Room offline cache sync.
*   `docker-compose.yml` - Spins up local PostgreSQL and Redis services.

### 2. Environment Prerequisites
Ensure you have the following installed:
- **Node.js**: v20 or later
- **npm**: v10 or later
- **Docker & Docker Compose** (for database & cache engines)
- **Android SDK & JDK 21** (for building/running the mobile client)

---

### 3. Step-by-Step Installation

#### Step 3.1: Database and Cache Services
Launch PostgreSQL and Redis containers:
```bash
docker-compose up -d
```

#### Step 3.2: NestJS Backend Service
1. Navigate to backend:
   ```bash
   cd backend
   ```
2. Install modules:
   ```bash
   npm install
   ```
3. Copy environment configurations:
   Create a `.env` file with the connection strings (default values are ready in `.env`).
4. Generate the Prisma database client:
   ```bash
   npm run prisma:generate
   ```
5. Apply migrations and seed mock database data:
   ```bash
   npx prisma db push
   npm run prisma:seed
   ```
6. Start the API server:
   ```bash
   npm run start:dev
   ```
   *The backend will run on `http://localhost:3001`.*

#### Step 3.3: Next.js Frontend Dashboard
1. Navigate to web:
   ```bash
   cd ../web
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   *The frontend dashboard will load on `http://localhost:3000`.*

#### Step 3.4: Kotlin Android Application
1. Open the `/mobile` project in Android Studio.
2. Select target JDK: **JDK 21**.
3. Compile the debug application package:
   ```bash
   ./gradlew assembleDebug
   ```
   *When running in the Android Emulator, the app connects to the host machine backend via `http://10.0.2.2:3001/api/`.*

---

### 4. API Endpoints Specification

| Method | Endpoint | Description | Access Level |
|---|---|---|---|
| **POST** | `/api/auth/register` | Sign up new tenant and administrator account | Public |
| **POST** | `/api/auth/login` | Login credentials check & initiates 2FA | Public |
| **POST** | `/api/auth/verify-2fa` | Complete 2FA OTP verification & issues tokens | Public |
| **POST** | `/api/branches` | Register new office branch with safety officers | SUPER_ADMIN / BRANCH_ADMIN |
| **GET** | `/api/branches` | List all branches scoped to tenant | All Roles |
| **POST** | `/api/visits` | Schedule an upcoming Civil Defense inspection | SUPER_ADMIN / BRANCH_ADMIN |
| **GET** | `/api/visits` | Get inspections list & countdown details | All Roles |
| **POST** | `/api/visits/findings` | Log safety violation found during visit | SUPER_ADMIN / BRANCH_ADMIN / OFFICER |
| **PUT** | `/api/visits/findings/:id/status` | Update corrective action status (OPEN -> CLOSED) | SUPER_ADMIN / BRANCH_ADMIN / OFFICER |
| **POST** | `/api/visits/documents` | Archive license or safety certificate | SUPER_ADMIN / BRANCH_ADMIN / OFFICER |

---

### 5. Role-Based User Manual
*   **Super Admin (Owner)**: Complete control over SaaS billing, branch creations, audit logs review, and safety compliance reports.
*   **Branch Admin**: Manages inspections, staff, and documents specifically for their assigned branch.
*   **Compliance Officer**: Logs safety violations (findings), updates resolving statuses, and archives safety certifications.
*   **Viewer**: Read-only access to branch inspection calendar details and compliance rates.

---
---

## دليل تشغيل النظام باللغة العربية (ARABIC MANUAL)

### ١. بنية المجلدات
*   `/backend` - خادم المشروع ولغة قواعد البيانات NestJS و Prisma.
*   `/web` - لوحة التحكم الويب بـ Next.js و Tailwind بتصميم ممتاز برو.
*   `/mobile` - تطبيق الأندرويد Kotlin و Compose مع ذاكرة التخزين المحلية Room.

### ٢. المتطلبات البرمجية
تأكد من تنصيب التالي على جهازك:
- **Node.js**: إصدار 20 أو أحدث.
- **npm**: إصدار 10 أو أحدث.
- **Docker Compose** لتشغيل خادم قواعد البيانات.
- **Android SDK & JDK 21** لتشغيل تطبيق الجوال.

---

### ٣. خطوات التثبيت والتشغيل

#### خطوة ٣.١: تشغيل خوادم قواعد البيانات والذاكرة المؤقتة
قم بتشغيل الحاويات:
```bash
docker-compose up -d
```

#### خطوة ٣.٢: خادم التطبيق (NestJS Backend)
١. الدخول للمجلد:
   ```bash
   cd backend
   ```
٢. تثبيت المكاتب:
   ```bash
   npm install
   ```
٣. تهيئة وتوليد قاعدة البيانات:
   ```bash
   npm run prisma:generate
   npx prisma db push
   ```
٤. زرع البيانات الأولية لمكتب ممتاز برو:
   ```bash
   npm run prisma:seed
   ```
٥. تشغيل الخادم في وضع التطوير:
   ```bash
   npm run start:dev
   ```
   *يعمل الخادم على المنفذ: `http://localhost:3001`.*

#### خطوة ٣.٣: لوحة التحكم الويب (Next.js Dashboard)
١. الدخول للمجلد:
   ```bash
   cd ../web
   ```
٢. تثبيت المكاتب:
   ```bash
   npm install
   ```
٣. تشغيل اللوحة:
   ```bash
   npm run dev
   ```
   *تعمل لوحة التحكم على الرابط: `http://localhost:3000`.*

#### خطوة ٣.٤: تطبيق أندرويد (Kotlin App)
١. افتح مجلد `/mobile` باستخدام برنامج Android Studio.
٢. اضبط مجمع الجافا على **JDK 21**.
٣. لتجميع ملف الـ APK البرمجي:
   ```bash
   ./gradlew assembleDebug
   ```

---

### ٤. صلاحيات ودليل الأدوار والمستخدمين
*   **مدير النظام (Super Admin)**: إدارة كاملة للفروع والموظفين، واستعراض تقارير سجل الأمان والرقابة (Audit Logs).
*   **مشرف الفرع (Branch Admin)**: جدولة الزيارات والمفتشين وتعديل تفاصيل الفروع.
*   **مسؤول الامتثال والسلامة (Compliance Officer)**: رصد الملاحظات والمخالفات ورفع صورها وتعديل حالتها ورفع التراخيص.
*   **المشاهد (Viewer)**: استعراض لوحة التقارير ونسبة الامتثال فقط دون إمكانية التعديل.
