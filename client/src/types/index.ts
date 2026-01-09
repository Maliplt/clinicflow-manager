// =============================================
// User Types
// =============================================

export enum Role {
  Admin = 'admin',
  Doctor = 'doctor',
  Secretary = 'secretary',
  TransportService = 'transport_service',
  PatientService = 'patient_service',
  Nurse = 'nurse',
  Accounting = 'accounting',
}

export interface User {
  _id: string;
  email: string;
  fullName: string;
  role: Role;
  avatar?: string;
  phone?: string;
  departmentId?: string;
  department?: {
    _id: string;
    name: string;
    color?: string;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// =============================================
// Auth Types
// =============================================

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  role?: Role;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

// =============================================
// Patient Types
// =============================================

export enum Gender {
  Male = 'male',
  Female = 'female',
  Other = 'other',
}

export enum BloodType {
  APositive = 'A+',
  ANegative = 'A-',
  BPositive = 'B+',
  BNegative = 'B-',
  ABPositive = 'AB+',
  ABNegative = 'AB-',
  OPositive = 'O+',
  ONegative = 'O-',
}

export enum PatientStatus {
  AtAirport = 'at_airport',
  InTransit = 'in_transit',
  AtHospital = 'at_hospital',
  InExamination = 'in_examination',
  InOperation = 'in_operation',
  InRecovery = 'in_recovery',
  Discharged = 'discharged',
  AtHotel = 'at_hotel',
  Departed = 'departed',
}

export interface FlightInfo {
  flightNumber?: string;
  airline?: string;
  departureCity?: string;
  departureAirport?: string;
  arrivalCity?: string;
  arrivalAirport?: string;
  departureTime?: string;
  arrivalTime?: string;
  terminal?: string;
  gate?: string;
  status?: string;
}

export interface HotelInfo {
  name?: string;
  address?: string;
  phone?: string;
  roomNumber?: string;
  checkIn?: string;
  checkOut?: string;
}

export interface PatientFile {
  _id?: string;
  name: string;
  url: string;
  type?: string;
  category?: string;
  uploadedAt?: string;
  uploadedBy?: string;
  description?: string;
}

export interface EmergencyContact {
  name?: string;
  phone?: string;
  relationship?: string;
}

export interface Patient {
  _id: string;
  identityNumber: string;
  passportNumber?: string;
  nationality?: string;
  firstName: string;
  lastName: string;
  fullName: string;
  dateOfBirth: string;
  gender: Gender;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  country?: string;
  photo?: string;
  emergencyContact?: EmergencyContact;
  bloodType?: BloodType;
  allergies?: string[];
  chronicDiseases?: string[];
  languages?: string[];
  notes?: string;
  clinic?: Department | string;
  assignedDoctor?: User | string;
  appointmentDate?: string;
  operationDate?: string;
  arrivalFlight?: FlightInfo;
  departureFlight?: FlightInfo;
  hotel?: HotelInfo;
  status: PatientStatus;
  currentLocation?: string;
  coordinates?: { lat: number; lng: number };
  files?: PatientFile[];
  source?: string;
  agencyName?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePatientData {
  identityNumber?: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: string;
  gender?: Gender;
  phone: string;
  email?: string;
  address?: string;
  bloodType?: BloodType;
  allergies?: string[];
  chronicDiseases?: string[];
  notes?: string;
  status?: PatientStatus;
}

// =============================================
// Appointment Types
// =============================================

export enum AppointmentStatus {
  Pending = 'pending',
  Confirmed = 'confirmed',
  Completed = 'completed',
  Cancelled = 'cancelled',
}

export interface Appointment {
  _id: string;
  patient: Patient | string;
  patientId?: Patient | string;
  doctor: User | string;
  doctorId?: User | string;
  date: string;
  timeSlot: string;
  duration?: number;
  status: AppointmentStatus;
  type?: string;
  notes?: string;
  createdBy?: User | string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAppointmentData {
  patientId: string;
  doctorId: string;
  dateTime: string;
  duration?: number;
  type: string;
  notes?: string;
}

// =============================================
// Task Types
// =============================================

export enum TaskStatus {
  Todo = 'todo',
  InProgress = 'in_progress',
  WaitingApproval = 'waiting_approval',
  Completed = 'completed',
  Cancelled = 'cancelled',
  Transferred = 'transferred',
}

export enum TaskPriority {
  Low = 'low',
  Medium = 'medium',
  High = 'high',
  Urgent = 'urgent',
}

export enum TaskType {
  PatientTransfer = 'patient_transfer',
  PatientPickup = 'patient_pickup',
  PatientRegistration = 'patient_registration',
  Examination = 'examination',
  Operation = 'operation',
  Accounting = 'accounting',
  Documentation = 'documentation',
  General = 'general',
  Followup = 'followup',
}

export interface TaskLocation {
  address: string;
  latitude?: number;
  longitude?: number;
}

export interface TaskTimeEntry {
  _id?: string;
  startTime: string;
  endTime?: string;
  duration?: number; // dakika
  user: User | string;
  note?: string;
}

export interface TaskTransferRecord {
  _id?: string;
  transferredAt: string;
  fromDepartment: Department | string;
  toDepartment: Department | string;
  transferredBy: User | string;
  reason?: string;
}

export interface Task {
  _id: string;
  title: string;
  description?: string;
  type: TaskType;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  scheduledStart?: string;
  scheduledEnd?: string;
  actualStart?: string;
  actualEnd?: string;
  assignedTo: User | string;
  createdBy: User | string;
  patients?: Patient[];
  department?: Department | string;
  targetDepartment?: Department | string;
  pickupLocation?: TaskLocation;
  dropoffLocation?: TaskLocation;
  timeEntries: TaskTimeEntry[];
  transferHistory: TaskTransferRecord[];
  totalDuration?: number; // dakika
  notes?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskData {
  title: string;
  description?: string;
  type: TaskType;
  priority?: TaskPriority;
  dueDate?: string;
  scheduledStart?: string;
  scheduledEnd?: string;
  assignedTo: string;
  patients?: string[];
  department?: string;
  targetDepartment?: string;
  pickupLocation?: TaskLocation;
  dropoffLocation?: TaskLocation;
}

// =============================================
// Notification Types
// =============================================

export enum NotificationType {
  Appointment = 'appointment',
  Task = 'task',
  System = 'system',
  Reminder = 'reminder',
}

export interface Notification {
  _id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}

// =============================================
// Department Types
// =============================================

export enum DepartmentCategory {
  Medical = 'medical',
  Support = 'support',
  Administrative = 'administrative',
  Technical = 'technical',
}

export interface Department {
  _id: string;
  name: string;
  code: string;
  description?: string;
  category: DepartmentCategory;
  parentDepartment?: Department | string;
  manager?: Employee | string;
  location?: string;
  phone?: string;
  email?: string;
  workingHours?: {
    start: string;
    end: string;
    days: string[];
  };
  isActive: boolean;
  color: string;
  icon: string;
  order: number;
  children?: Department[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateDepartmentData {
  name: string;
  code: string;
  description?: string;
  category: DepartmentCategory;
  parentDepartment?: string;
  manager?: string;
  location?: string;
  phone?: string;
  email?: string;
  color?: string;
  icon?: string;
}

// =============================================
// Employee Types
// =============================================

export enum EmployeePosition {
  Doctor = 'doctor',
  Nurse = 'nurse',
  Dentist = 'dentist',
  Surgeon = 'surgeon',
  Specialist = 'specialist',
  Intern = 'intern',
  Resident = 'resident',
  Manager = 'manager',
  Supervisor = 'supervisor',
  Coordinator = 'coordinator',
  Secretary = 'secretary',
  Receptionist = 'receptionist',
  ITSpecialist = 'it_specialist',
  Technician = 'technician',
  Biomedical = 'biomedical',
  Cleaning = 'cleaning',
  Security = 'security',
  Cafeteria = 'cafeteria',
  Driver = 'driver',
  Maintenance = 'maintenance',
  Other = 'other',
}

export enum EmploymentType {
  FullTime = 'full_time',
  PartTime = 'part_time',
  Contract = 'contract',
  Intern = 'intern',
  Volunteer = 'volunteer',
}

export enum EmployeeStatus {
  Active = 'active',
  OnLeave = 'on_leave',
  Suspended = 'suspended',
  Terminated = 'terminated',
}

export interface Employee {
  _id: string;
  employeeNumber: string;
  userId?: User | string;
  firstName: string;
  lastName: string;
  fullName: string;
  identityNumber: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
  departmentId: Department | string;
  position: EmployeePosition;
  title?: string;
  employmentType: EmploymentType;
  status: EmployeeStatus;
  hireDate: string;
  terminationDate?: string;
  managerId?: Employee | string;
  salary?: number;
  specializations?: string[];
  certifications?: {
    name: string;
    issuer: string;
    issueDate: string;
    expiryDate?: string;
  }[];
  education?: {
    degree: string;
    school: string;
    field: string;
    graduationYear: number;
  }[];
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
  };
  avatar?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEmployeeData {
  employeeNumber: string;
  userId?: string;
  firstName: string;
  lastName: string;
  identityNumber: string;
  email: string;
  phone: string;
  dateOfBirth?: string;
  gender?: string;
  address?: string;
  departmentId: string;
  position: EmployeePosition;
  title?: string;
  employmentType?: EmploymentType;
  hireDate: string;
  managerId?: string;
  salary?: number;
  specializations?: string[];
}

// =============================================
// API Response Types
// =============================================

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  meta: PaginationMeta;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error: string;
}

// =============================================
// Workflow Types
// =============================================

export enum PatientWorkflowStatus {
  Pending = 'pending',
  InProgress = 'in_progress',
  Completed = 'completed',
  Cancelled = 'cancelled',
  OnHold = 'on_hold',
}

export enum StepStatus {
  Pending = 'pending',
  InProgress = 'in_progress',
  Completed = 'completed',
  Skipped = 'skipped',
}

export interface WorkflowStep {
  order: number;
  departmentId: Department | string;
  name: string;
  description?: string;
  isRequired?: boolean;
  estimatedDuration?: number;
}

export interface Workflow {
  _id: string;
  name: string;
  description?: string;
  code: string;
  steps: WorkflowStep[];
  isActive: boolean;
  isDefault: boolean;
  color?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PatientWorkflowStep {
  _id?: string;
  stepOrder: number;
  departmentId: Department | string;
  stepName: string;
  status: StepStatus;
  assignedTo?: User | string;
  assignedAt?: string;
  acceptedAt?: string;
  startedAt?: string;
  completedAt?: string;
  actualDuration?: number;
  notes?: string;
}

export interface PatientWorkflow {
  _id: string;
  patient: Patient | string;
  workflow: Workflow | string;
  status: PatientWorkflowStatus;
  steps: PatientWorkflowStep[];
  currentStepOrder: number;
  createdBy?: User | string;
  startedAt?: string;
  completedAt?: string;
  totalDuration?: number;
  totalWaitingTime?: number;
  notes?: string;
  priority?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWorkflowData {
  name: string;
  description?: string;
  code: string;
  steps?: WorkflowStep[];
  isActive?: boolean;
  isDefault?: boolean;
  color?: string;
}

export interface CreatePatientWorkflowData {
  patientId: string;
  workflowId: string;
  priority?: number;
  notes?: string;
}
