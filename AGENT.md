# ClinicFlow Manager - Project Agent Guide

> **Son Güncelleme:** Ocak 2025  
> **Proje Durumu:** ✅ Tamamlandı - Production Ready

---

## 📋 Proje Özeti

**ClinicFlow Manager**, teknik mülakatlara uygun, temiz mimari ve ölçeklenebilirlik prensiplerini gösteren full-stack bir klinik yönetim sistemidir.

### Hedefler
- ✅ API-first tasarım yaklaşımı
- ✅ Clean Architecture prensipleri
- ✅ Role-Based Access Control (RBAC)
- ✅ DevOps temelleri (Docker, CI/CD)
- ✅ Mobile-ready backend

### Teknoloji Stack'i

| Katman | Teknoloji | Versiyon |
|--------|-----------|----------|
| **Backend** | NestJS + TypeScript | v11.x |
| **Database** | MongoDB + Mongoose | v7.x |
| **Frontend** | Next.js (App Router) + TypeScript | v15.x |
| **Styling** | Tailwind CSS | v4.x |
| **State Management** | Zustand | v5.x |
| **HTTP Client** | Axios | v1.x |
| **Auth** | JWT + RBAC + Passport | - |
| **DevOps** | Docker, Docker Compose, GitHub Actions | - |

---

## 🗂️ Proje Yapısı

```
clinicflow-manager/
├── client/                     # Next.js Frontend
│   ├── src/
│   │   ├── app/                # App Router pages
│   │   │   ├── (auth)/         # Auth layout group
│   │   │   │   └── login/
│   │   │   ├── (dashboard)/    # Dashboard layout group
│   │   │   │   ├── dashboard/
│   │   │   │   ├── patients/
│   │   │   │   ├── appointments/
│   │   │   │   ├── tasks/
│   │   │   │   ├── notifications/
│   │   │   │   └── users/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── components/
│   │   │   ├── ui/             # Reusable UI components
│   │   │   ├── forms/          # Form components
│   │   │   └── layouts/        # Layout components
│   │   ├── hooks/              # Custom React hooks
│   │   ├── services/           # API service layer
│   │   ├── store/              # Zustand stores
│   │   ├── styles/             # Global styles
│   │   └── types/              # TypeScript types
│   ├── public/                 # Static assets
│   ├── Dockerfile              # Production build
│   ├── Dockerfile.dev          # Development build
│   ├── .env.example
│   └── package.json
│
├── server/                     # NestJS Backend
│   ├── src/
│   │   ├── auth/               # Authentication module
│   │   │   ├── dto/
│   │   │   ├── guards/
│   │   │   ├── strategies/
│   │   │   ├── decorators/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.module.ts
│   │   ├── users/              # Users module
│   │   │   ├── dto/
│   │   │   ├── schemas/
│   │   │   ├── users.controller.ts
│   │   │   ├── users.service.ts
│   │   │   └── users.module.ts
│   │   ├── patients/           # Patients module
│   │   │   ├── dto/
│   │   │   ├── schemas/
│   │   │   ├── patients.controller.ts
│   │   │   ├── patients.service.ts
│   │   │   └── patients.module.ts
│   │   ├── appointments/       # Appointments module
│   │   │   ├── dto/
│   │   │   ├── schemas/
│   │   │   ├── appointments.controller.ts
│   │   │   ├── appointments.service.ts
│   │   │   └── appointments.module.ts
│   │   ├── tasks/              # Tasks module
│   │   │   ├── dto/
│   │   │   ├── schemas/
│   │   │   ├── tasks.controller.ts
│   │   │   ├── tasks.service.ts
│   │   │   └── tasks.module.ts
│   │   ├── notifications/      # Notifications module
│   │   │   ├── dto/
│   │   │   ├── schemas/
│   │   │   ├── notifications.controller.ts
│   │   │   ├── notifications.service.ts
│   │   │   └── notifications.module.ts
│   │   ├── common/             # Shared utilities
│   │   │   ├── decorators/
│   │   │   ├── filters/
│   │   │   ├── guards/
│   │   │   └── dto/
│   │   ├── scripts/            # Utility scripts
│   │   │   └── seed.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── test/
│   ├── Dockerfile              # Production build
│   ├── Dockerfile.dev          # Development build
│   ├── .env.example
│   └── package.json
│
├── docker-compose.yml          # Production compose
├── docker-compose.dev.yml      # Development compose
├── .github/
│   └── workflows/
│       └── ci.yml              # GitHub Actions CI/CD
├── .gitignore
├── README.md
└── AGENT.md                    # Bu dosya
```

---

## 🔐 Kimlik Doğrulama ve Yetkilendirme

### Roller ve Yetkiler

| Rol | Açıklama | Yetkiler |
|-----|----------|----------|
| **admin** | Sistem Yöneticisi | Tüm işlemler |
| **doctor** | Doktor | Hasta görüntüleme, randevu yönetimi |
| **secretary** | Sekreter | Hasta ve randevu CRUD işlemleri |

### Token Yönetimi

- **Access Token:** 15 dakika geçerli
- **Refresh Token:** 7 gün geçerli
- Otomatik token yenileme (Axios interceptor)

### Default Kullanıcılar (Seed Script)

```typescript
// npm run seed ile oluşturulur
{ email: 'admin@clinic.com', password: 'Admin123!', role: 'admin' }
{ email: 'doctor@clinic.com', password: 'Doctor123!', role: 'doctor' }
{ email: 'secretary@clinic.com', password: 'Secretary123!', role: 'secretary' }
```

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Açıklama | Auth |
|--------|----------|----------|------|
| POST | `/api/auth/register` | Yeni kullanıcı kaydı | Public |
| POST | `/api/auth/login` | Kullanıcı girişi | Public |
| POST | `/api/auth/refresh` | Token yenileme | Refresh Token |
| GET | `/api/auth/me` | Profil bilgisi | ✅ |
| POST | `/api/auth/logout` | Çıkış yap | ✅ |

### Users
| Method | Endpoint | Açıklama | Roller |
|--------|----------|----------|--------|
| GET | `/api/users` | Tüm kullanıcılar | Admin |
| GET | `/api/users/:id` | Kullanıcı detayı | Admin |
| PATCH | `/api/users/:id` | Kullanıcı güncelle | Admin |
| DELETE | `/api/users/:id` | Kullanıcı sil | Admin |

### Patients
| Method | Endpoint | Açıklama | Roller |
|--------|----------|----------|--------|
| GET | `/api/patients` | Tüm hastalar | Doctor, Secretary, Admin |
| GET | `/api/patients/search?q=` | Hasta arama | Doctor, Secretary, Admin |
| GET | `/api/patients/:id` | Hasta detayı | Doctor, Secretary, Admin |
| POST | `/api/patients` | Yeni hasta | Secretary, Admin |
| PATCH | `/api/patients/:id` | Hasta güncelle | Secretary, Admin |
| DELETE | `/api/patients/:id` | Hasta sil | Admin |

### Appointments
| Method | Endpoint | Açıklama | Roller |
|--------|----------|----------|--------|
| GET | `/api/appointments` | Tüm randevular | All |
| GET | `/api/appointments/:id` | Randevu detayı | All |
| POST | `/api/appointments` | Yeni randevu | Secretary, Admin |
| PATCH | `/api/appointments/:id` | Randevu güncelle | All |
| DELETE | `/api/appointments/:id` | Randevu sil | Admin |
| GET | `/api/appointments/doctor/:id` | Doktor randevuları | Doctor, Admin |
| GET | `/api/appointments/patient/:id` | Hasta randevuları | All |

### Tasks
| Method | Endpoint | Açıklama | Roller |
|--------|----------|----------|--------|
| GET | `/api/tasks` | Tüm görevler | All |
| GET | `/api/tasks/my` | Benim görevlerim | All |
| POST | `/api/tasks` | Yeni görev | Admin |
| PATCH | `/api/tasks/:id` | Görev güncelle | All |
| DELETE | `/api/tasks/:id` | Görev sil | Admin |

### Notifications
| Method | Endpoint | Açıklama | Roller |
|--------|----------|----------|--------|
| GET | `/api/notifications` | Bildirimlerim | All |
| GET | `/api/notifications/unread/count` | Okunmamış sayısı | All |
| PATCH | `/api/notifications/:id/read` | Okundu işaretle | All |
| PATCH | `/api/notifications/read-all` | Tümünü okundu yap | All |
| DELETE | `/api/notifications/:id` | Bildirimi sil | All |

---

## 🗃️ Veritabanı Şemaları

### User Schema
```typescript
{
  email: string;              // Unique, required
  password: string;           // Hashed, required
  role: 'admin' | 'doctor' | 'secretary';
  fullName: string;
  avatar?: string;
  refreshToken?: string;
  isActive: boolean;          // default: true
  createdAt: Date;
  updatedAt: Date;
}
```

### Patient Schema
```typescript
{
  firstName: string;
  lastName: string;
  identityNumber: string;     // TC Kimlik No (Unique)
  phone: string;
  email?: string;
  gender: 'male' | 'female' | 'other';
  dateOfBirth: Date;
  bloodType?: 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
  allergies?: string[];       // Alerji listesi
  chronicDiseases?: string[]; // Kronik hastalıklar
  medicalHistory?: string[];
  address?: {
    street?: string;
    city?: string;
    district?: string;
    postalCode?: string;
  };
  notes?: string;
  isActive: boolean;          // default: true
  createdAt: Date;
  updatedAt: Date;
}
```

### Appointment Schema
```typescript
{
  doctorId: ObjectId;         // User reference
  patientId: ObjectId;        // Patient reference
  date: Date;
  timeSlot: string;           // "09:00-09:30"
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### Task Schema
```typescript
{
  title: string;
  description?: string;
  assignedTo: ObjectId;       // User reference
  createdBy: ObjectId;        // User reference
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in_progress' | 'done';
  dueDate?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

### Notification Schema
```typescript
{
  userId: ObjectId;           // User reference
  type: 'appointment' | 'task' | 'system';
  title: string;
  message: string;
  isRead: boolean;            // default: false
  createdAt: Date;
}
```

---

## 🚀 Hızlı Başlangıç

### Gereksinimler
- Node.js 20+
- Docker & Docker Compose
- MongoDB (veya Docker ile)

### Development Ortamı

```bash
# 1. Repository'yi klonla
git clone https://github.com/username/clinicflow-manager.git
cd clinicflow-manager

# 2. MongoDB başlat (Docker ile)
docker run -d -p 27017:27017 --name clinicflow-mongo \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=admin123 \
  mongo:7

# 3. Backend kurulumu
cd server
cp .env.example .env
npm install
npm run seed          # Test kullanıcıları oluştur
npm run start:dev     # http://localhost:4000

# 4. Frontend kurulumu (yeni terminal)
cd client
cp .env.example .env.local
npm install
npm run dev           # http://localhost:3000
```

### Docker ile Çalıştırma

```bash
# Development mode
docker-compose -f docker-compose.dev.yml up -d

# Production mode
docker-compose up -d

# Logları izle
docker-compose logs -f

# Servisleri durdur
docker-compose down
```

### Swagger API Dokümantasyonu

Backend çalışırken: http://localhost:4000/api

---

## 🧪 Test

```bash
# Backend testleri
cd server
npm run test          # Unit tests
npm run test:e2e      # E2E tests
npm run test:cov      # Coverage report

# Frontend testleri
cd client
npm run test
npm run test:coverage
```

---

## 📦 Build & Deploy

### Production Build

```bash
# Backend
cd server
npm run build
npm run start:prod

# Frontend
cd client
npm run build
npm run start
```

### Docker Production Build

```bash
# Build images
docker-compose build

# Deploy
docker-compose up -d
```

---

## 🔧 Environment Variables

### Backend (.env)

```env
# Application
NODE_ENV=development
PORT=4000

# Database
MONGODB_URI=mongodb://admin:admin123@localhost:27017/clinicflow?authSource=admin

# JWT
JWT_SECRET=your-super-secure-jwt-secret-key-min-32-chars
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your-super-secure-refresh-secret-key-min-32-chars
JWT_REFRESH_EXPIRES_IN=7d

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:3001

# Rate Limiting
RATE_LIMIT_TTL=60
RATE_LIMIT_MAX=100
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_APP_NAME=ClinicFlow Manager
NEXT_PUBLIC_APP_VERSION=1.0.0
```

---

## 📂 Frontend Custom Hooks

```typescript
// Available hooks in src/hooks/
useLoading()          // Loading ve error state yönetimi
useDebounce()         // Value debouncing
useDebouncedCallback()// Callback debouncing
usePagination()       // Pagination yönetimi
useLocalStorage()     // localStorage ile sync
```

---

## 🎨 UI Components

### Temel Bileşenler (`src/components/ui/`)
- Button - Farklı variant ve boyutlarda buton
- Input - Form input bileşeni
- Card - Kart container bileşeni
- Modal - Dialog/Modal bileşeni
- Spinner - Loading göstergesi
- Badge - Status/Label badge'leri
- Alert - Bildirim mesajları

### Form Bileşenleri (`src/components/forms/`)
- PatientForm - Hasta ekleme/düzenleme formu
- AppointmentForm - Randevu formu

### Layout Bileşenleri (`src/components/layouts/`)
- Sidebar - Navigasyon sidebar
- Header - Üst navigasyon

---

## 🛡️ Güvenlik Özellikleri

- ✅ JWT tabanlı kimlik doğrulama
- ✅ Refresh token rotasyonu
- ✅ Password hashing (bcrypt, salt: 10)
- ✅ Role-Based Access Control (RBAC)
- ✅ Rate limiting
- ✅ CORS konfigürasyonu
- ✅ Input validation (class-validator)
- ✅ MongoDB injection koruması (Mongoose)
- ✅ HTTP-only cookies için hazır yapı

---

## 📊 Proje Durumu

| Bileşen | Durum | Açıklama |
|---------|-------|----------|
| Backend API | ✅ | Tüm modüller tamamlandı |
| Authentication | ✅ | JWT + Refresh Token + RBAC |
| Database Schemas | ✅ | Tüm şemalar tanımlı |
| Frontend Pages | ✅ | Tüm sayfalar tamamlandı |
| API Integration | ✅ | Axios ile tam entegrasyon |
| State Management | ✅ | Zustand store'ları hazır |
| Docker Setup | ✅ | Dev ve Prod Dockerfile'lar |
| CI/CD Pipeline | ✅ | GitHub Actions workflow |
| Documentation | ✅ | README ve AGENT.md güncel |

---

## 📝 Geliştirme Notları

### Commit Formatı (Conventional Commits)
```
feat: yeni özellik eklendi
fix: bug düzeltildi
docs: dokümantasyon güncellendi
refactor: kod yeniden düzenlendi
style: formatting değişiklikleri
test: test eklendi
chore: genel bakım işleri
```

### Kod Kalitesi
- TypeScript strict mode aktif
- ESLint + Prettier konfigürasyonu
- Anlaşılır yorumlar ve JSDoc

---

## 🔗 Faydalı Linkler

- [NestJS Dokümantasyonu](https://docs.nestjs.com/)
- [Next.js App Router](https://nextjs.org/docs/app)
- [Mongoose Dokümantasyonu](https://mongoosejs.com/docs/)
- [Zustand](https://github.com/pmndrs/zustand)
- [Tailwind CSS](https://tailwindcss.com/docs)

---

*Bu dosya proje durumunu yansıtmak için güncel tutulmaktadır.*
