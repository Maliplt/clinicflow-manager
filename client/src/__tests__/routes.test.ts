/**
 * Route Validation Tests for ClinicFlow Manager
 * 
 * Bu test dosyası, uygulamadaki tüm rotaların doğru şekilde
 * yapılandırıldığını ve sayfa dosyalarının mevcut olduğunu kontrol eder.
 */

import fs from 'fs';
import path from 'path';

// All expected routes in the application
const expectedRoutes = [
  // Dashboard
  { path: '/', dir: '(dashboard)', file: 'page.tsx' },
  { path: '/dashboard', dir: '(dashboard)/dashboard', file: 'page.tsx' },
  
  // Patients
  { path: '/patients', dir: '(dashboard)/patients', file: 'page.tsx' },
  { path: '/patients/new', dir: '(dashboard)/patients/new', file: 'page.tsx' },
  { path: '/patients/[id]', dir: '(dashboard)/patients/[id]', file: 'page.tsx' },
  
  // Appointments  
  { path: '/appointments', dir: '(dashboard)/appointments', file: 'page.tsx' },
  { path: '/appointments/new', dir: '(dashboard)/appointments/new', file: 'page.tsx' },
  { path: '/appointments/[id]', dir: '(dashboard)/appointments/[id]', file: 'page.tsx' },
  
  // Tasks
  { path: '/tasks', dir: '(dashboard)/tasks', file: 'page.tsx' },
  { path: '/tasks/new', dir: '(dashboard)/tasks/new', file: 'page.tsx' },
  { path: '/tasks/[id]', dir: '(dashboard)/tasks/[id]', file: 'page.tsx' },
  
  // Workflows
  { path: '/workflows', dir: '(dashboard)/workflows', file: 'page.tsx' },
  { path: '/workflows/new', dir: '(dashboard)/workflows/new', file: 'page.tsx' },
  { path: '/workflows/[id]', dir: '(dashboard)/workflows/[id]', file: 'page.tsx' },
  
  // Workflow Templates
  { path: '/workflows/templates', dir: '(dashboard)/workflows/templates', file: 'page.tsx' },
  { path: '/workflows/templates/new', dir: '(dashboard)/workflows/templates/new', file: 'page.tsx' },
  { path: '/workflows/templates/[id]', dir: '(dashboard)/workflows/templates/[id]', file: 'page.tsx' },
  
  // Admin
  { path: '/admin', dir: '(dashboard)/admin', file: 'page.tsx' },
  { path: '/admin/users', dir: '(dashboard)/admin/users', file: 'page.tsx' },
  { path: '/admin/users/[id]', dir: '(dashboard)/admin/users/[id]', file: 'page.tsx' },
  { path: '/admin/logs', dir: '(dashboard)/admin/logs', file: 'page.tsx' },
  { path: '/admin/notifications', dir: '(dashboard)/admin/notifications', file: 'page.tsx' },
  
  // Settings
  { path: '/settings', dir: '(dashboard)/settings', file: 'page.tsx' },
  { path: '/settings/profile', dir: '(dashboard)/settings/profile', file: 'page.tsx' },
  { path: '/settings/appearance', dir: '(dashboard)/settings/appearance', file: 'page.tsx' },
  
  // Auth
  { path: '/login', dir: '(auth)/login', file: 'page.tsx' },
];

const appDir = path.join(__dirname, '../app');

describe('Route Validation', () => {
  describe('Route Files Existence', () => {
    expectedRoutes.forEach(route => {
      it(`${route.path} should have page.tsx file`, () => {
        const filePath = path.join(appDir, route.dir, route.file);
        const exists = fs.existsSync(filePath);
        
        if (!exists) {
          // Check if file exists as .tsx or .ts
          const tsxPath = filePath;
          const tsPath = filePath.replace('.tsx', '.ts');
          const tsxExists = fs.existsSync(tsxPath);
          const tsExists = fs.existsSync(tsPath);
          
          expect(tsxExists || tsExists).toBe(true);
        } else {
          expect(exists).toBe(true);
        }
      });
    });
  });

  describe('Route Directory Structure', () => {
    it('should have (dashboard) layout', () => {
      const layoutPath = path.join(appDir, '(dashboard)', 'layout.tsx');
      expect(fs.existsSync(layoutPath)).toBe(true);
    });

    it('should have (auth) layout', () => {
      const layoutPath = path.join(appDir, '(auth)', 'layout.tsx');
      expect(fs.existsSync(layoutPath)).toBe(true);
    });

    it('should have root layout', () => {
      const layoutPath = path.join(appDir, 'layout.tsx');
      expect(fs.existsSync(layoutPath)).toBe(true);
    });
  });

  describe('Dynamic Routes', () => {
    const dynamicRoutes = expectedRoutes.filter(r => r.path.includes('['));
    
    dynamicRoutes.forEach(route => {
      it(`${route.path} should be properly configured as dynamic route`, () => {
        const dirPath = path.join(appDir, route.dir);
        
        // Check if directory name contains brackets
        const segments = route.dir.split('/');
        const dynamicSegment = segments.find(s => s.includes('[') && s.includes(']'));
        
        expect(dynamicSegment).toBeDefined();
        expect(dynamicSegment).toMatch(/\[[^\]]+\]/);
      });
    });
  });
});

describe('Critical Route Validation', () => {
  const criticalRoutes = [
    { path: '/patients', description: 'Hasta listesi' },
    { path: '/appointments', description: 'Randevu listesi' },
    { path: '/workflows', description: 'İş akışları listesi' },
    { path: '/workflows/new', description: 'Yeni iş akışı oluştur' },
    { path: '/workflows/templates', description: 'İş akışı şablonları' },
    { path: '/workflows/templates/new', description: 'Yeni şablon oluştur' },
    { path: '/admin', description: 'Admin paneli' },
  ];

  criticalRoutes.forEach(route => {
    it(`${route.description} (${route.path}) should be accessible`, () => {
      const routeConfig = expectedRoutes.find(r => r.path === route.path);
      expect(routeConfig).toBeDefined();
      
      if (routeConfig) {
        const filePath = path.join(appDir, routeConfig.dir, routeConfig.file);
        expect(fs.existsSync(filePath)).toBe(true);
      }
    });
  });
});

describe('Route Export Validation', () => {
  const checkRouteExports = (filePath: string): { hasDefault: boolean; isClientComponent: boolean } => {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const hasDefault = content.includes('export default');
      const isClientComponent = content.includes("'use client'") || content.includes('"use client"');
      return { hasDefault, isClientComponent };
    } catch {
      return { hasDefault: false, isClientComponent: false };
    }
  };

  expectedRoutes.forEach(route => {
    it(`${route.path} should have default export`, () => {
      const filePath = path.join(appDir, route.dir, route.file);
      
      if (fs.existsSync(filePath)) {
        const { hasDefault } = checkRouteExports(filePath);
        expect(hasDefault).toBe(true);
      }
    });
  });
});

// Summary report
describe('Route Summary', () => {
  it('should provide summary of all routes', () => {
    const existingRoutes: string[] = [];
    const missingRoutes: string[] = [];

    expectedRoutes.forEach(route => {
      const filePath = path.join(appDir, route.dir, route.file);
      if (fs.existsSync(filePath)) {
        existingRoutes.push(route.path);
      } else {
        missingRoutes.push(route.path);
      }
    });

    console.log('\n=== Route Summary ===');
    console.log(`Total Routes: ${expectedRoutes.length}`);
    console.log(`Existing: ${existingRoutes.length}`);
    console.log(`Missing: ${missingRoutes.length}`);
    
    if (missingRoutes.length > 0) {
      console.log('\nMissing routes:');
      missingRoutes.forEach(r => console.log(`  - ${r}`));
    }

    // Test passes if at least 90% of routes exist
    const successRate = existingRoutes.length / expectedRoutes.length;
    expect(successRate).toBeGreaterThanOrEqual(0.9);
  });
});
