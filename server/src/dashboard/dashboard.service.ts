import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Patient, PatientDocument } from '../patients/schemas/patient.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { Role } from '../common/decorators/roles.decorator';
import {
  Appointment,
  AppointmentDocument,
  AppointmentStatus,
} from '../appointments/schemas/appointment.schema';
import { Task, TaskDocument, TaskStatus } from '../tasks/schemas/task.schema';

export interface DashboardStats {
  totalPatients: number;
  activePatients: number;
  totalAppointments: number;
  todayAppointments: number;
  pendingAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  totalTasks: number;
  pendingTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  totalUsers: number;
  totalDoctors: number;
  totalSecretaries: number;
}

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Patient.name) private patientModel: Model<PatientDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Appointment.name) private appointmentModel: Model<AppointmentDocument>,
    @InjectModel(Task.name) private taskModel: Model<TaskDocument>,
  ) {}

  async getStats(): Promise<DashboardStats> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Paralel olarak tüm count'ları al
    const [
      totalPatients,
      activePatients,
      totalAppointments,
      todayAppointments,
      pendingAppointments,
      completedAppointments,
      cancelledAppointments,
      totalTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks,
      totalUsers,
      totalDoctors,
      totalSecretaries,
    ] = await Promise.all([
      this.patientModel.countDocuments(),
      this.patientModel.countDocuments({ isActive: true }),
      this.appointmentModel.countDocuments(),
      this.appointmentModel.countDocuments({
        date: { $gte: today, $lt: tomorrow },
      }),
      this.appointmentModel.countDocuments({
        status: AppointmentStatus.Pending,
      }),
      this.appointmentModel.countDocuments({
        status: AppointmentStatus.Completed,
      }),
      this.appointmentModel.countDocuments({
        status: AppointmentStatus.Cancelled,
      }),
      this.taskModel.countDocuments(),
      this.taskModel.countDocuments({ status: TaskStatus.Todo }),
      this.taskModel.countDocuments({ status: TaskStatus.InProgress }),
      this.taskModel.countDocuments({ status: TaskStatus.Completed }),
      this.userModel.countDocuments({ isActive: true }),
      this.userModel.countDocuments({ role: Role.Doctor, isActive: true }),
      this.userModel.countDocuments({ role: Role.Secretary, isActive: true }),
    ]);

    return {
      totalPatients,
      activePatients,
      totalAppointments,
      todayAppointments,
      pendingAppointments,
      completedAppointments,
      cancelledAppointments,
      totalTasks,
      pendingTasks,
      inProgressTasks,
      completedTasks,
      totalUsers,
      totalDoctors,
      totalSecretaries,
    };
  }

  async getRecentPatients(limit: number = 5): Promise<PatientDocument[]> {
    return this.patientModel
      .find({ isActive: true })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean()
      .exec() as unknown as PatientDocument[];
  }

  async getUpcomingAppointments(limit: number = 5): Promise<AppointmentDocument[]> {
    const now = new Date();
    return this.appointmentModel
      .find({
        date: { $gte: now },
        status: { $in: [AppointmentStatus.Pending, AppointmentStatus.Confirmed] },
      })
      .sort({ date: 1 })
      .limit(limit)
      .populate('patientId', 'firstName lastName')
      .populate('doctorId', 'fullName')
      .lean()
      .exec() as unknown as AppointmentDocument[];
  }

  async getPendingTasks(limit: number = 5): Promise<TaskDocument[]> {
    return this.taskModel
      .find({
        status: { $in: [TaskStatus.Todo, TaskStatus.InProgress] },
      })
      .sort({ dueDate: 1, priority: -1 })
      .limit(limit)
      .populate('assignedTo', 'fullName')
      .lean()
      .exec() as unknown as TaskDocument[];
  }
}
