# 🏥 ClinicFlow Manager

Modern, full-stack klinik yönetim sistemi.

[![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=flat&logo=nestjs&logoColor=white)](https://nestjs.com/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=next.js&logoColor=white)](https://nextjs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white)](https://www.docker.com/)

## 📋 Özellikler

- **Hasta Yönetimi** - Kayıt, takip ve tıbbi geçmiş
- **Randevu Sistemi** - Takvim entegrasyonlu randevu yönetimi
- **İş Akışları** - Özelleştirilebilir workflow şablonları
- **Görev Takibi** - Personel görev atama ve izleme
- **Çalışan Yönetimi** - Departman bazlı personel yönetimi
- **Yolcu Hizmetleri** - Hasta transferi koordinasyonu
- **Admin Paneli** - Kullanıcı yönetimi ve sistem ayarları
- **Bildirim Sistemi** - Gerçek zamanlı bildirimler
- **Rol Tabanlı Erişim** - Admin, Doktor, Hemşire, Sekreter rolleri
- **Tema Desteği** - Açık/Koyu mod

## 🛠️ Teknolojiler

### Backend
- **NestJS 11** - Node.js framework
- **MongoDB 7** - Veritabanı
- **Mongoose** - ODM
- **Passport.js + JWT** - Kimlik doğrulama
- **Swagger** - API dokümantasyonu

### Frontend
- **Next.js 16** - React framework
- **React 19** - UI
- **Tailwind CSS 4** - Stil
- **Zustand** - State yönetimi
- **React Hook Form + Zod** - Form validasyonu

### Altyapı
- **Docker & Docker Compose** - Konteynerizasyon
- **Nginx** - Reverse proxy (production)

## 🚀 Kurulum

### Docker ile (Önerilen)

```bash
# Klonla
git clone https://github.com/yourusername/clinicflow-manager.git
cd clinicflow-manager

# Başlat
docker-compose up -d

# Seed data (ilk kurulum)
docker exec clinicflow-backend npm run seed
```

### Geliştirme Modu

```bash
# Backend
cd server
npm install
npm run start:dev

# Frontend (ayrı terminal)
cd client
npm install
npm run dev
```

## 🌐 Erişim

| Servis | URL |
|--------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:4000 |
| Swagger Docs | http://localhost:4000/api/docs |

## 👤 Test Kullanıcıları

| Rol | Email | Şifre |
|-----|-------|-------|
| Admin | admin@clinicflow.com | Admin123! |
| Doktor | doctor@clinicflow.com | Doctor123! |
| Sekreter | secretary@clinicflow.com | Secretary123! |

## 📁 Proje Yapısı

```
clinicflow-manager/
├── client/          # Next.js frontend
│   ├── src/
│   │   ├── app/           # App router sayfaları
│   │   ├── components/    # React bileşenleri
│   │   ├── services/      # API servisleri
│   │   ├── stores/        # Zustand store'ları
│   │   └── types/         # TypeScript tipleri
│   └── package.json
├── server/          # NestJS backend
│   ├── src/
│   │   ├── modules/       # Feature modülleri
│   │   ├── common/        # Paylaşılan kodlar
│   │   └── main.ts
│   └── package.json
├── docker-compose.yml
└── README.md
```

## 📄 Lisans

MIT License





