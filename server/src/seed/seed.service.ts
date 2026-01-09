import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';

// Schemas
import { User } from '../users/schemas/user.schema';
import { Patient } from '../patients/schemas/patient.schema';
import { Department } from '../departments/schemas/department.schema';
import { Employee, EmployeePosition, EmploymentType, EmployeeStatus } from '../employees/schemas/employee.schema';
import { Workflow } from '../workflows/schemas/workflow.schema';
import { PatientWorkflow } from '../workflows/schemas/patient-workflow.schema';
import { Task } from '../tasks/schemas/task.schema';
import { Appointment } from '../appointments/schemas/appointment.schema';
import { ActivityLog } from '../modules/activity-logs/schemas/activity-log.schema';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    @InjectModel(Patient.name) private patientModel: Model<Patient>,
    @InjectModel(Department.name) private departmentModel: Model<Department>,
    @InjectModel(Employee.name) private employeeModel: Model<Employee>,
    @InjectModel(Workflow.name) private workflowModel: Model<Workflow>,
    @InjectModel(PatientWorkflow.name) private patientWorkflowModel: Model<PatientWorkflow>,
    @InjectModel(Task.name) private taskModel: Model<Task>,
    @InjectModel(Appointment.name) private appointmentModel: Model<Appointment>,
    @InjectModel(ActivityLog.name) private activityLogModel: Model<ActivityLog>,
  ) {}

  async onModuleInit() {
    const userCount = await this.userModel.countDocuments();
    if (userCount > 1) {
      this.logger.log('Database already has data, skipping seed...');
      return;
    }
  }

  async seed() {
    this.logger.log('🌱 Starting database seeding...');

    try {
      // Clear existing data first (except admin user)
      this.logger.log('🧹 Clearing existing data...');
      await this.clearExistingData();
      
      // 1. Create Departments
      const departments = await this.seedDepartments();
      this.logger.log(`✅ Created ${departments.length} departments`);

      // 2. Create Users
      const users = await this.seedUsers(departments);
      this.logger.log(`✅ Created ${users.length} users`);

      // 3. Create Employees
      const employees = await this.seedEmployees(departments, users);
      this.logger.log(`✅ Created ${employees.length} employees`);

      // 4. Create Workflow Templates
      const workflows = await this.seedWorkflows(departments);
      this.logger.log(`✅ Created ${workflows.length} workflow templates`);

      // 5. Create Patients
      const patients = await this.seedPatients(workflows, users);
      this.logger.log(`✅ Created ${patients.length} patients`);

      // 6. Create Tasks
      const tasks = await this.seedTasks(patients, users);
      this.logger.log(`✅ Created ${tasks.length} tasks`);

      // 7. Create Appointments
      const appointments = await this.seedAppointments(patients, users);
      this.logger.log(`✅ Created ${appointments.length} appointments`);

      // 8. Create Activity Logs
      const activityLogs = await this.seedActivityLogs(users, patients);
      this.logger.log(`✅ Created ${activityLogs.length} activity logs`);

      this.logger.log('🎉 Database seeding completed successfully!');
    } catch (error) {
      this.logger.error('Seeding failed:', error);
      throw error;
    }
  }

  private async clearExistingData() {
    // Keep admin user, delete everything else
    await this.activityLogModel.deleteMany({});
    await this.appointmentModel.deleteMany({});
    await this.taskModel.deleteMany({});
    await this.patientWorkflowModel.deleteMany({});
    await this.patientModel.deleteMany({});
    await this.workflowModel.deleteMany({});
    await this.employeeModel.deleteMany({});
    await this.userModel.deleteMany({ role: { $ne: 'admin' } });
    await this.departmentModel.deleteMany({});
    this.logger.log('✅ Existing data cleared');
  }

  private async seedDepartments() {
    const departmentsData = [
      { name: 'Yönetim', code: 'YON', color: '#8B5CF6', description: 'Yönetim ve idari işler', category: 'administrative' },
      { name: 'Resepsiyon', code: 'RES', color: '#3B82F6', description: 'Hasta kabul ve karşılama', category: 'administrative' },
      { name: 'Plastik Cerrahi', code: 'PLST', color: '#EC4899', description: 'Plastik ve rekonstrüktif cerrahi', category: 'medical' },
      { name: 'Saç Ekimi', code: 'SAC', color: '#10B981', description: 'Saç ekimi operasyonları', category: 'medical' },
      { name: 'Diş Kliniği', code: 'DIS', color: '#F59E0B', description: 'Diş tedavileri ve estetik', category: 'medical' },
      { name: 'Göz Kliniği', code: 'GOZ', color: '#06B6D4', description: 'Göz cerrahisi ve lazer', category: 'medical' },
      { name: 'Transfer Hizmetleri', code: 'TRN', color: '#6366F1', description: 'Hasta transferleri', category: 'support' },
      { name: 'Konaklama', code: 'KON', color: '#EF4444', description: 'Otel ve konaklama hizmetleri', category: 'support' },
      { name: 'Muhasebe', code: 'MUH', color: '#84CC16', description: 'Mali işler ve faturalama', category: 'administrative' },
      { name: 'Anestezi', code: 'ANS', color: '#F97316', description: 'Anestezi ve yoğun bakım', category: 'medical' },
      { name: 'Hemşirelik', code: 'HMS', color: '#DB2777', description: 'Hemşirelik hizmetleri', category: 'medical' },
      { name: 'Laboratuvar', code: 'LAB', color: '#14B8A6', description: 'Laboratuvar ve tahlil', category: 'medical' },
    ];

    return this.departmentModel.insertMany(departmentsData);
  }

  private async seedUsers(departments: any[]) {
    const hashedPassword = await bcrypt.hash('123456', 10);
    
    // Get existing admin user
    const existingAdmin = await this.userModel.findOne({ role: 'admin' });
    
    const usersData = [
      // Doctors
      { fullName: 'Dr. Ahmet Yılmaz', email: 'ahmet@clinicflow.com', password: hashedPassword, role: 'doctor', isActive: true },
      { fullName: 'Dr. Mehmet Kaya', email: 'mehmet@clinicflow.com', password: hashedPassword, role: 'doctor', isActive: true },
      { fullName: 'Dr. Ayşe Demir', email: 'ayse@clinicflow.com', password: hashedPassword, role: 'doctor', isActive: true },
      { fullName: 'Dr. Can Özkan', email: 'can@clinicflow.com', password: hashedPassword, role: 'doctor', isActive: true },
      { fullName: 'Dr. Zehra Aksoy', email: 'zehra@clinicflow.com', password: hashedPassword, role: 'doctor', isActive: true },
      // Secretaries
      { fullName: 'Fatma Şahin', email: 'fatma@clinicflow.com', password: hashedPassword, role: 'secretary', isActive: true },
      { fullName: 'Gülşen Yıldız', email: 'gulsen@clinicflow.com', password: hashedPassword, role: 'secretary', isActive: true },
      // Nurses
      { fullName: 'Hasan Çelik', email: 'hasan@clinicflow.com', password: hashedPassword, role: 'nurse', isActive: true },
      { fullName: 'Selin Korkmaz', email: 'selin@clinicflow.com', password: hashedPassword, role: 'nurse', isActive: true },
      { fullName: 'Derya Aydın', email: 'derya@clinicflow.com', password: hashedPassword, role: 'nurse', isActive: true },
      // Transport Service
      { fullName: 'Ali Öztürk', email: 'ali@clinicflow.com', password: hashedPassword, role: 'transport_service', isActive: true },
      { fullName: 'Burak Demir', email: 'burak@clinicflow.com', password: hashedPassword, role: 'transport_service', isActive: true },
      // Patient Service
      { fullName: 'Zeynep Arslan', email: 'zeynep@clinicflow.com', password: hashedPassword, role: 'patient_service', isActive: true },
      { fullName: 'Merve Kılıç', email: 'merve@clinicflow.com', password: hashedPassword, role: 'patient_service', isActive: true },
      // Accounting
      { fullName: 'Elif Koç', email: 'elif@clinicflow.com', password: hashedPassword, role: 'accounting', isActive: true },
    ];

    const insertedUsers = await this.userModel.insertMany(usersData);
    
    // Return all users including admin
    if (existingAdmin) {
      return [existingAdmin, ...insertedUsers];
    }
    return insertedUsers;
  }

  private async seedEmployees(departments: any[], users: any[]) {
    // Department to position mapping
    const departmentPositions: Record<string, { positions: EmployeePosition[], titles: string[] }> = {
      'YON': { positions: [EmployeePosition.MANAGER, EmployeePosition.COORDINATOR], titles: ['Genel Müdür', 'Yönetim Koordinatörü'] },
      'RES': { positions: [EmployeePosition.RECEPTIONIST, EmployeePosition.SECRETARY], titles: ['Baş Resepsiyonist', 'Resepsiyonist'] },
      'PLST': { positions: [EmployeePosition.SURGEON, EmployeePosition.SPECIALIST, EmployeePosition.NURSE], titles: ['Plastik Cerrah', 'Uzman Doktor', 'Cerrahi Hemşire'] },
      'SAC': { positions: [EmployeePosition.SPECIALIST, EmployeePosition.TECHNICIAN, EmployeePosition.NURSE], titles: ['Saç Ekimi Uzmanı', 'Saç Ekimi Teknisyeni', 'Klinik Hemşire'] },
      'DIS': { positions: [EmployeePosition.DENTIST, EmployeePosition.SPECIALIST, EmployeePosition.TECHNICIAN], titles: ['Diş Hekimi', 'Ortodonti Uzmanı', 'Dental Teknisyen'] },
      'GOZ': { positions: [EmployeePosition.SURGEON, EmployeePosition.SPECIALIST, EmployeePosition.TECHNICIAN], titles: ['Göz Cerrahı', 'Lazer Uzmanı', 'Optometrist'] },
      'TRN': { positions: [EmployeePosition.DRIVER, EmployeePosition.COORDINATOR], titles: ['Şoför', 'Transfer Koordinatörü'] },
      'KON': { positions: [EmployeePosition.COORDINATOR, EmployeePosition.SECRETARY], titles: ['Konaklama Koordinatörü', 'Rezervasyon Uzmanı'] },
      'MUH': { positions: [EmployeePosition.MANAGER, EmployeePosition.SECRETARY], titles: ['Muhasebe Müdürü', 'Muhasebe Uzmanı'] },
      'ANS': { positions: [EmployeePosition.SPECIALIST, EmployeePosition.NURSE], titles: ['Anestezi Uzmanı', 'Anestezi Hemşiresi'] },
      'HMS': { positions: [EmployeePosition.NURSE, EmployeePosition.SUPERVISOR], titles: ['Sorumlu Hemşire', 'Klinik Hemşire'] },
      'LAB': { positions: [EmployeePosition.TECHNICIAN, EmployeePosition.SPECIALIST], titles: ['Lab Teknisyeni', 'Biyokimya Uzmanı'] },
    };

    const employeesData: any[] = [];
    
    // Create employees from users (excluding admin)
    const employeeUsers = users.filter((u: any) => u.role !== 'admin');
    
    for (let i = 0; i < employeeUsers.length; i++) {
      const user = employeeUsers[i];
      let department: any;
      let position: EmployeePosition;
      let title: string;

      // Assign department based on role
      if (user.role === 'doctor') {
        const medicalDepts = departments.filter((d: any) => ['PLST', 'SAC', 'DIS', 'GOZ', 'ANS'].includes(d.code));
        department = medicalDepts[i % medicalDepts.length];
        position = EmployeePosition.SURGEON;
        title = 'Uzman Doktor';
      } else if (user.role === 'nurse') {
        const nurseDepts = departments.filter((d: any) => ['HMS', 'PLST', 'SAC'].includes(d.code));
        department = nurseDepts[i % nurseDepts.length];
        position = EmployeePosition.NURSE;
        title = 'Klinik Hemşire';
      } else if (user.role === 'secretary') {
        department = departments.find((d: any) => d.code === 'RES');
        position = EmployeePosition.RECEPTIONIST;
        title = 'Resepsiyonist';
      } else if (user.role === 'transport_service') {
        department = departments.find((d: any) => d.code === 'TRN');
        position = EmployeePosition.DRIVER;
        title = 'Transfer Şoförü';
      } else if (user.role === 'patient_service') {
        department = departments.find((d: any) => d.code === 'KON');
        position = EmployeePosition.COORDINATOR;
        title = 'Hasta Hizmetleri Koordinatörü';
      } else if (user.role === 'accounting') {
        department = departments.find((d: any) => d.code === 'MUH');
        position = EmployeePosition.SECRETARY;
        title = 'Muhasebe Uzmanı';
      } else {
        department = departments[0];
        position = EmployeePosition.OTHER;
        title = 'Personel';
      }

      const nameParts = user.fullName.split(' ');
      const firstName = nameParts[0] === 'Dr.' ? nameParts[1] : nameParts[0];
      const lastName = nameParts[nameParts.length - 1];

      employeesData.push({
        employeeNumber: `EMP${String(1001 + i).padStart(4, '0')}`,
        userId: user._id,
        firstName,
        lastName,
        identityNumber: `${10000000000 + Math.floor(Math.random() * 90000000000)}`,
        email: user.email,
        phone: `+90 5${30 + (i % 10)}${String(1000000 + Math.floor(Math.random() * 9000000)).slice(0, 7)}`,
        dateOfBirth: new Date(1975 + Math.floor(Math.random() * 25), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        gender: Math.random() > 0.5 ? 'male' : 'female',
        address: `${['Kadıköy', 'Beşiktaş', 'Şişli', 'Bakırköy', 'Üsküdar'][i % 5]}, İstanbul`,
        departmentId: department._id,
        position,
        title,
        employmentType: EmploymentType.FULL_TIME,
        status: EmployeeStatus.ACTIVE,
        hireDate: new Date(2020 + Math.floor(Math.random() * 5), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        salary: 25000 + Math.floor(Math.random() * 75000),
        specializations: user.role === 'doctor' ? ['Estetik Cerrahi', 'Rekonstrüktif Cerrahi'] : [],
      });
    }

    return this.employeeModel.insertMany(employeesData);
  }

  private async seedWorkflows(departments: any[]) {
    const workflowsData = [
      {
        name: 'Saç Ekimi İş Akışı',
        code: 'HAIR_TRANSPLANT',
        description: 'Saç ekimi operasyonu için standart iş akışı',
        color: '#10B981',
        isActive: true,
        isDefault: true,
        steps: [
          { order: 1, name: 'Hasta Karşılama', departmentId: departments.find((d: any) => d.code === 'RES')?._id, estimatedDuration: 30, isRequired: true },
          { order: 2, name: 'Kan Tahlili', departmentId: departments.find((d: any) => d.code === 'LAB')?._id, estimatedDuration: 45, isRequired: true },
          { order: 3, name: 'Doktor Konsültasyonu', departmentId: departments.find((d: any) => d.code === 'SAC')?._id, estimatedDuration: 60, isRequired: true },
          { order: 4, name: 'Operasyon', departmentId: departments.find((d: any) => d.code === 'SAC')?._id, estimatedDuration: 360, isRequired: true },
          { order: 5, name: 'Post-Op Bakım', departmentId: departments.find((d: any) => d.code === 'HMS')?._id, estimatedDuration: 120, isRequired: true },
          { order: 6, name: 'Otele Transfer', departmentId: departments.find((d: any) => d.code === 'TRN')?._id, estimatedDuration: 60, isRequired: true },
        ],
      },
      {
        name: 'Rinoplasti İş Akışı',
        code: 'RHINOPLASTY',
        description: 'Burun estetiği operasyonu için iş akışı',
        color: '#EC4899',
        isActive: true,
        steps: [
          { order: 1, name: 'Hasta Karşılama', departmentId: departments.find((d: any) => d.code === 'RES')?._id, estimatedDuration: 30, isRequired: true },
          { order: 2, name: 'Kan Tahlili', departmentId: departments.find((d: any) => d.code === 'LAB')?._id, estimatedDuration: 45, isRequired: true },
          { order: 3, name: 'Anestezi Konsültasyonu', departmentId: departments.find((d: any) => d.code === 'ANS')?._id, estimatedDuration: 30, isRequired: true },
          { order: 4, name: 'Plastik Cerrah Konsültasyonu', departmentId: departments.find((d: any) => d.code === 'PLST')?._id, estimatedDuration: 60, isRequired: true },
          { order: 5, name: 'Operasyon', departmentId: departments.find((d: any) => d.code === 'PLST')?._id, estimatedDuration: 180, isRequired: true },
          { order: 6, name: 'Yoğun Bakım Takip', departmentId: departments.find((d: any) => d.code === 'HMS')?._id, estimatedDuration: 120, isRequired: true },
          { order: 7, name: 'Otele Transfer', departmentId: departments.find((d: any) => d.code === 'TRN')?._id, estimatedDuration: 60, isRequired: true },
        ],
      },
      {
        name: 'Diş Implant İş Akışı',
        code: 'DENTAL_IMPLANT',
        description: 'Diş implant tedavisi için iş akışı',
        color: '#F59E0B',
        isActive: true,
        steps: [
          { order: 1, name: 'Hasta Karşılama', departmentId: departments.find((d: any) => d.code === 'RES')?._id, estimatedDuration: 20, isRequired: true },
          { order: 2, name: 'Panoramik Röntgen', departmentId: departments.find((d: any) => d.code === 'DIS')?._id, estimatedDuration: 15, isRequired: true },
          { order: 3, name: 'Diş Hekimi Muayene', departmentId: departments.find((d: any) => d.code === 'DIS')?._id, estimatedDuration: 45, isRequired: true },
          { order: 4, name: 'İmplant Yerleştirme', departmentId: departments.find((d: any) => d.code === 'DIS')?._id, estimatedDuration: 120, isRequired: true },
          { order: 5, name: 'Kontrol', departmentId: departments.find((d: any) => d.code === 'DIS')?._id, estimatedDuration: 30, isRequired: true },
        ],
      },
      {
        name: 'Göz Lazer İş Akışı',
        code: 'EYE_LASER',
        description: 'Göz lazer operasyonu için iş akışı',
        color: '#06B6D4',
        isActive: true,
        steps: [
          { order: 1, name: 'Hasta Karşılama', departmentId: departments.find((d: any) => d.code === 'RES')?._id, estimatedDuration: 20, isRequired: true },
          { order: 2, name: 'Göz Muayenesi', departmentId: departments.find((d: any) => d.code === 'GOZ')?._id, estimatedDuration: 60, isRequired: true },
          { order: 3, name: 'Lazer Operasyonu', departmentId: departments.find((d: any) => d.code === 'GOZ')?._id, estimatedDuration: 30, isRequired: true },
          { order: 4, name: 'Kontrol', departmentId: departments.find((d: any) => d.code === 'GOZ')?._id, estimatedDuration: 30, isRequired: true },
        ],
      },
    ];

    return this.workflowModel.insertMany(workflowsData);
  }

  private async seedPatients(workflows: any[], users: any[]) {
    const countries = ['Germany', 'UK', 'France', 'Netherlands', 'Belgium', 'USA', 'Canada', 'Australia', 'UAE', 'Saudi Arabia'];
    const airlines = ['Turkish Airlines', 'Lufthansa', 'British Airways', 'Emirates', 'Qatar Airways', 'Air France', 'KLM'];
    const hotels = ['Hilton Istanbul Bosphorus', 'Marriott Şişli', 'Radisson Blu', 'Swissotel The Bosphorus', 'Four Seasons', 'Ritz Carlton Istanbul'];
    
    const firstNames = ['John', 'Michael', 'David', 'James', 'Robert', 'Emma', 'Sophia', 'Maria', 'Sarah', 'Lisa', 'Hans', 'Pierre', 'Mohammed', 'Ahmed', 'Kim', 'Anna', 'Thomas', 'Oliver', 'Isabella', 'Charlotte'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Miller', 'Davis', 'Garcia', 'Rodriguez', 'Wilson', 'Mueller', 'Bernard', 'Al-Rashid', 'Kim', 'Anderson', 'Taylor', 'Moore', 'Martin'];

    const patientsData: any[] = [];
    const now = new Date();
    
    for (let i = 0; i < 25; i++) {
      const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const country = countries[Math.floor(Math.random() * countries.length)];
      const workflow = workflows[Math.floor(Math.random() * workflows.length)];
      const assignedUser = users[1 + Math.floor(Math.random() * (users.length - 1))];
      
      const arrivalOffset = Math.floor(Math.random() * 14) - 5;
      const arrivalDate = new Date(now);
      arrivalDate.setDate(arrivalDate.getDate() + arrivalOffset);
      
      const departureDate = new Date(arrivalDate);
      departureDate.setDate(departureDate.getDate() + 3 + Math.floor(Math.random() * 10));
      
      const statuses = ['at_airport', 'in_transit', 'at_hospital', 'in_examination', 'in_operation', 'in_recovery', 'discharged', 'at_hotel', 'departed'];
      const status = arrivalOffset < -2 ? 'departed' : (arrivalOffset < 0 ? statuses[4 + Math.floor(Math.random() * 3)] : statuses[Math.floor(Math.random() * 3)]);
      
      patientsData.push({
        firstName,
        lastName,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@email.com`,
        phone: `+${Math.floor(Math.random() * 90) + 1} ${Math.floor(Math.random() * 900000000) + 100000000}`,
        dateOfBirth: new Date(1960 + Math.floor(Math.random() * 45), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
        gender: Math.random() > 0.4 ? 'male' : 'female',
        nationality: country,
        passportNumber: `${country.slice(0, 2).toUpperCase()}${String(Math.floor(Math.random() * 90000000) + 10000000)}`,
        identityNumber: `${country.slice(0, 2).toUpperCase()}${String(Math.floor(Math.random() * 90000000) + 10000000)}`,
        address: `${Math.floor(Math.random() * 999) + 1} ${['Main St', 'Oak Ave', 'Park Rd', 'High St'][Math.floor(Math.random() * 4)]}, ${['Berlin', 'London', 'Paris', 'Amsterdam', 'Brussels', 'New York', 'Dubai'][Math.floor(Math.random() * 7)]}, ${country}`,
        status,
        assignedTo: assignedUser._id,
        flightInfo: {
          arrivalFlight: `${airlines[Math.floor(Math.random() * airlines.length)].slice(0, 2).toUpperCase()}${Math.floor(Math.random() * 9000) + 1000}`,
          arrivalDate,
          arrivalTime: `${String(Math.floor(Math.random() * 24)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
          arrivalAirport: Math.random() > 0.3 ? 'IST' : 'SAW',
          departureFlight: `${airlines[Math.floor(Math.random() * airlines.length)].slice(0, 2).toUpperCase()}${Math.floor(Math.random() * 9000) + 1000}`,
          departureDate,
          departureTime: `${String(Math.floor(Math.random() * 24)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
          departureAirport: Math.random() > 0.3 ? 'IST' : 'SAW',
        },
        hotelInfo: {
          name: hotels[Math.floor(Math.random() * hotels.length)],
          checkIn: arrivalDate,
          checkOut: departureDate,
          roomNumber: `${Math.floor(Math.random() * 20) + 1}${String(Math.floor(Math.random() * 30) + 1).padStart(2, '0')}`,
        },
        workflowId: workflow._id,
        treatmentType: workflow.code,
        notes: `${workflow.name} için gelen hasta. ${country} vatandaşı.`,
      });
    }

    return this.patientModel.insertMany(patientsData);
  }

  private async seedTasks(patients: any[], users: any[]) {
    const taskTypes = [
      { title: 'Havaalanı Karşılama', priority: 'high' },
      { title: 'Otel Check-in', priority: 'medium' },
      { title: 'Kan Tahlili Al', priority: 'high' },
      { title: 'Doktor Randevusu Ayarla', priority: 'medium' },
      { title: 'Operasyon Hazırlığı', priority: 'high' },
      { title: 'Post-Op Kontrol', priority: 'medium' },
      { title: 'Fatura Hazırla', priority: 'low' },
      { title: 'Otele Transfer', priority: 'medium' },
      { title: 'Havaalanı Transferi', priority: 'high' },
      { title: 'İlaç Temin Et', priority: 'medium' },
      { title: 'Tercüman Ayarla', priority: 'medium' },
      { title: 'Kontrol Randevusu', priority: 'low' },
    ];

    const tasksData: any[] = [];
    const now = new Date();

    for (let i = 0; i < 40; i++) {
      const patient = patients[Math.floor(Math.random() * patients.length)];
      const taskType = taskTypes[Math.floor(Math.random() * taskTypes.length)];
      const assignedUser = users[1 + Math.floor(Math.random() * (users.length - 1))];
      
      const dueOffset = Math.floor(Math.random() * 14) - 5;
      const dueDate = new Date(now);
      dueDate.setDate(dueDate.getDate() + dueOffset);

      const statuses = ['todo', 'in_progress', 'completed', 'cancelled'];
      const status = dueOffset < -2 ? (Math.random() > 0.1 ? 'completed' : 'cancelled') : (dueOffset < 0 ? (Math.random() > 0.3 ? 'completed' : 'in_progress') : statuses[Math.floor(Math.random() * 2)]);

      tasksData.push({
        title: taskType.title,
        description: `${patient.firstName} ${patient.lastName} için ${taskType.title.toLowerCase()}`,
        patientId: patient._id,
        assignedTo: assignedUser._id,
        priority: taskType.priority,
        status,
        dueDate,
        completedAt: status === 'completed' ? new Date(dueDate.getTime() - Math.random() * 86400000) : undefined,
      });
    }

    return this.taskModel.insertMany(tasksData);
  }

  private async seedAppointments(patients: any[], users: any[]) {
    const appointmentTypes = [
      'Konsültasyon',
      'Kan Tahlili',
      'Operasyon',
      'Kontrol',
      'Pansuman',
      'Son Kontrol',
      'Röntgen',
      'Muayene',
    ];

    const appointmentsData: any[] = [];
    const now = new Date();

    for (let i = 0; i < 35; i++) {
      const patient = patients[Math.floor(Math.random() * patients.length)];
      const doctors = users.filter((u: any) => u.role === 'doctor');
      const doctor = doctors[Math.floor(Math.random() * doctors.length)];
      
      const dateOffset = Math.floor(Math.random() * 14) - 5;
      const appointmentDate = new Date(now);
      appointmentDate.setDate(appointmentDate.getDate() + dateOffset);
      appointmentDate.setHours(0, 0, 0, 0);

      const hour = 9 + Math.floor(Math.random() * 8);
      const minute = Math.floor(Math.random() * 4) * 15;
      const endHour = minute + 30 >= 60 ? hour + 1 : hour;
      const endMinute = (minute + 30) % 60;
      const timeSlot = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}-${String(endHour).padStart(2, '0')}:${String(endMinute).padStart(2, '0')}`;

      const statuses = ['pending', 'confirmed', 'completed', 'cancelled'];
      const status = dateOffset < -1 ? 'completed' : (dateOffset < 0 ? 'completed' : (Math.random() > 0.2 ? 'confirmed' : 'pending'));

      appointmentsData.push({
        patientId: patient._id,
        doctorId: doctor._id,
        date: appointmentDate,
        timeSlot,
        status,
        notes: `${patient.firstName} ${patient.lastName} için randevu`,
      });
    }

    return this.appointmentModel.insertMany(appointmentsData);
  }

  private async seedActivityLogs(users: any[], patients: any[]) {
    const actions = [
      { action: 'login', entity: 'auth', description: 'Sisteme giriş yaptı' },
      { action: 'logout', entity: 'auth', description: 'Sistemden çıkış yaptı' },
      { action: 'create', entity: 'patient', description: 'Yeni hasta kaydı oluşturdu' },
      { action: 'update', entity: 'patient', description: 'Hasta bilgilerini güncelledi' },
      { action: 'create', entity: 'task', description: 'Yeni görev oluşturdu' },
      { action: 'update', entity: 'task', description: 'Görev durumunu güncelledi' },
      { action: 'complete', entity: 'task', description: 'Görevi tamamladı' },
      { action: 'create', entity: 'appointment', description: 'Yeni randevu oluşturdu' },
      { action: 'update', entity: 'appointment', description: 'Randevu bilgilerini güncelledi' },
      { action: 'cancel', entity: 'appointment', description: 'Randevuyu iptal etti' },
      { action: 'view', entity: 'dashboard', description: 'Dashboard görüntüledi' },
      { action: 'export', entity: 'report', description: 'Rapor dışa aktardı' },
      { action: 'update', entity: 'workflow', description: 'İş akışı adımını güncelledi' },
    ];

    const activityLogsData: any[] = [];
    const now = new Date();

    // Generate 100 activity logs over the past 30 days
    for (let i = 0; i < 100; i++) {
      const user = users[Math.floor(Math.random() * users.length)];
      const actionType = actions[Math.floor(Math.random() * actions.length)];
      const patient = patients[Math.floor(Math.random() * patients.length)];
      
      const daysAgo = Math.floor(Math.random() * 30);
      const createdAt = new Date(now);
      createdAt.setDate(createdAt.getDate() - daysAgo);
      createdAt.setHours(8 + Math.floor(Math.random() * 10), Math.floor(Math.random() * 60), Math.floor(Math.random() * 60));

      activityLogsData.push({
        action: actionType.action,
        entity: actionType.entity,
        entityId: actionType.entity === 'patient' ? patient._id.toString() : undefined,
        userId: user._id,
        userFullName: user.fullName,
        userEmail: user.email,
        userRole: user.role,
        description: actionType.description,
        metadata: {},
        ipAddress: `192.168.1.${Math.floor(Math.random() * 255)}`,
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        isSystemAction: false,
        createdAt,
      });
    }

    return this.activityLogModel.insertMany(activityLogsData);
  }

  async clear() {
    this.logger.log('🧹 Clearing database...');
    
    await Promise.all([
      this.activityLogModel.deleteMany({}),
      this.appointmentModel.deleteMany({}),
      this.taskModel.deleteMany({}),
      this.patientWorkflowModel.deleteMany({}),
      this.patientModel.deleteMany({}),
      this.employeeModel.deleteMany({}),
      this.workflowModel.deleteMany({}),
      this.departmentModel.deleteMany({}),
      this.userModel.deleteMany({ email: { $ne: 'admin@clinicflow.com' } }),
    ]);

    this.logger.log('✅ Database cleared');
  }
}
