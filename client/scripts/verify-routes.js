/**
 * Route Verification Script for ClinicFlow Manager
 * 
 * Bu script, uygulamadaki tüm rotaların doğru şekilde
 * yapılandırıldığını ve sayfa dosyalarının mevcut olduğunu kontrol eder.
 * 
 * Kullanım: node scripts/verify-routes.js
 */

const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

// All expected routes in the application
const expectedRoutes = [
  // Dashboard
  { path: '/', dir: '(dashboard)', file: 'page.tsx', description: 'Ana Sayfa' },
  { path: '/dashboard', dir: '(dashboard)/dashboard', file: 'page.tsx', description: 'Dashboard' },
  
  // Patients
  { path: '/patients', dir: '(dashboard)/patients', file: 'page.tsx', description: 'Hasta Listesi' },
  { path: '/patients/new', dir: '(dashboard)/patients/new', file: 'page.tsx', description: 'Yeni Hasta' },
  { path: '/patients/[id]', dir: '(dashboard)/patients/[id]', file: 'page.tsx', description: 'Hasta Detay' },
  { path: '/patients/[id]/edit', dir: '(dashboard)/patients/[id]/edit', file: 'page.tsx', description: 'Hasta Düzenle' },
  
  // Appointments  
  { path: '/appointments', dir: '(dashboard)/appointments', file: 'page.tsx', description: 'Randevu Listesi' },
  { path: '/appointments/new', dir: '(dashboard)/appointments/new', file: 'page.tsx', description: 'Yeni Randevu' },
  { path: '/appointments/[id]', dir: '(dashboard)/appointments/[id]', file: 'page.tsx', description: 'Randevu Detay' },
  
  // Tasks
  { path: '/tasks', dir: '(dashboard)/tasks', file: 'page.tsx', description: 'Görev Listesi' },
  { path: '/tasks/new', dir: '(dashboard)/tasks/new', file: 'page.tsx', description: 'Yeni Görev' },
  { path: '/tasks/[id]', dir: '(dashboard)/tasks/[id]', file: 'page.tsx', description: 'Görev Detay' },
  
  // Workflows
  { path: '/workflows', dir: '(dashboard)/workflows', file: 'page.tsx', description: 'İş Akışı Listesi' },
  { path: '/workflows/new', dir: '(dashboard)/workflows/new', file: 'page.tsx', description: 'Yeni İş Akışı' },
  { path: '/workflows/[id]', dir: '(dashboard)/workflows/[id]', file: 'page.tsx', description: 'İş Akışı Detay' },
  
  // Workflow Templates
  { path: '/workflows/templates', dir: '(dashboard)/workflows/templates', file: 'page.tsx', description: 'Şablon Listesi' },
  { path: '/workflows/templates/new', dir: '(dashboard)/workflows/templates/new', file: 'page.tsx', description: 'Yeni Şablon' },
  { path: '/workflows/templates/[id]', dir: '(dashboard)/workflows/templates/[id]', file: 'page.tsx', description: 'Şablon Detay' },
  
  // Admin
  { path: '/admin', dir: '(dashboard)/admin', file: 'page.tsx', description: 'Admin Paneli' },
  { path: '/admin/users', dir: '(dashboard)/admin/users', file: 'page.tsx', description: 'Kullanıcı Yönetimi' },
  { path: '/admin/users/[id]', dir: '(dashboard)/admin/users/[id]', file: 'page.tsx', description: 'Kullanıcı Detay' },
  { path: '/admin/logs', dir: '(dashboard)/admin/logs', file: 'page.tsx', description: 'Sistem Logları' },
  { path: '/admin/notifications', dir: '(dashboard)/admin/notifications', file: 'page.tsx', description: 'Bildirim Şablonları' },
  
  // Settings
  { path: '/settings', dir: '(dashboard)/settings', file: 'page.tsx', description: 'Ayarlar' },
  { path: '/settings/profile', dir: '(dashboard)/settings/profile', file: 'page.tsx', description: 'Profil' },
  { path: '/settings/appearance', dir: '(dashboard)/settings/appearance', file: 'page.tsx', description: 'Görünüm Ayarları' },
  
  // Auth
  { path: '/login', dir: '(auth)/login', file: 'page.tsx', description: 'Giriş' },
];

const appDir = path.join(__dirname, '../src/app');

function checkFileExists(filePath) {
  return fs.existsSync(filePath);
}

function checkRouteContent(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return {
      hasDefaultExport: content.includes('export default'),
      isClientComponent: content.includes("'use client'") || content.includes('"use client"'),
    };
  } catch {
    return { hasDefaultExport: false, isClientComponent: false };
  }
}

function main() {
  console.log(`\n${colors.cyan}╔════════════════════════════════════════════════════════════╗${colors.reset}`);
  console.log(`${colors.cyan}║         ClinicFlow Manager - Route Verification            ║${colors.reset}`);
  console.log(`${colors.cyan}╚════════════════════════════════════════════════════════════╝${colors.reset}\n`);

  let passed = 0;
  let failed = 0;
  const results = [];

  expectedRoutes.forEach(route => {
    const filePath = path.join(appDir, route.dir, route.file);
    const exists = checkFileExists(filePath);
    
    let status = '';
    let details = '';

    if (exists) {
      const content = checkRouteContent(filePath);
      if (content.hasDefaultExport) {
        status = `${colors.green}✓ PASS${colors.reset}`;
        passed++;
      } else {
        status = `${colors.yellow}⚠ WARN${colors.reset}`;
        details = ' (missing default export)';
        failed++;
      }
    } else {
      status = `${colors.red}✗ FAIL${colors.reset}`;
      details = ' (file not found)';
      failed++;
    }

    results.push({
      path: route.path,
      description: route.description,
      status,
      details,
      exists,
    });
  });

  // Print results grouped by section
  const sections = {
    'Dashboard': results.filter(r => r.path === '/' || r.path.startsWith('/dashboard')),
    'Hastalar': results.filter(r => r.path.startsWith('/patients')),
    'Randevular': results.filter(r => r.path.startsWith('/appointments')),
    'Görevler': results.filter(r => r.path.startsWith('/tasks')),
    'İş Akışları': results.filter(r => r.path.startsWith('/workflows')),
    'Admin': results.filter(r => r.path.startsWith('/admin')),
    'Ayarlar': results.filter(r => r.path.startsWith('/settings')),
    'Kimlik Doğrulama': results.filter(r => r.path.startsWith('/login')),
  };

  Object.entries(sections).forEach(([section, routes]) => {
    if (routes.length === 0) return;
    
    console.log(`${colors.blue}── ${section} ──${colors.reset}`);
    routes.forEach(r => {
      console.log(`  ${r.status} ${r.path.padEnd(30)} ${r.description}${r.details}`);
    });
    console.log('');
  });

  // Summary
  console.log(`${colors.cyan}══════════════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.cyan}                         ÖZET                                 ${colors.reset}`);
  console.log(`${colors.cyan}══════════════════════════════════════════════════════════════${colors.reset}`);
  console.log(`  Toplam Rota: ${expectedRoutes.length}`);
  console.log(`  ${colors.green}Başarılı: ${passed}${colors.reset}`);
  console.log(`  ${colors.red}Başarısız: ${failed}${colors.reset}`);
  
  const successRate = ((passed / expectedRoutes.length) * 100).toFixed(1);
  const rateColor = successRate >= 90 ? colors.green : successRate >= 70 ? colors.yellow : colors.red;
  console.log(`  ${rateColor}Başarı Oranı: %${successRate}${colors.reset}`);
  console.log('');

  if (failed > 0) {
    console.log(`${colors.yellow}Eksik rotalar:${colors.reset}`);
    results.filter(r => !r.exists).forEach(r => {
      console.log(`  ${colors.red}•${colors.reset} ${r.path} (${r.description})`);
    });
    console.log('');
  }

  // Exit with error code if any routes failed
  process.exit(failed > 0 ? 1 : 0);
}

main();
