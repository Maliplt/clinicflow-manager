import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Appointment,
  AppointmentDocument,
  AppointmentStatus,
} from './schemas/appointment.schema';
import {
  CreateAppointmentDto,
  UpdateAppointmentDto,
  FilterAppointmentsDto,
} from './dto/appointment.dto';
import { PaginationDto, PaginationMeta } from '../common/dto/pagination.dto';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectModel(Appointment.name)
    private appointmentModel: Model<AppointmentDocument>,
  ) {}

  /**
   * Yeni randevu oluşturur
   */
  async create(
    createAppointmentDto: CreateAppointmentDto,
  ): Promise<AppointmentDocument> {
    // Aynı doktor, tarih ve saat için çakışma kontrolü
    const existingAppointment = await this.appointmentModel.findOne({
      doctorId: createAppointmentDto.doctorId,
      date: new Date(createAppointmentDto.date),
      timeSlot: createAppointmentDto.timeSlot,
      status: { $ne: AppointmentStatus.Cancelled }, // İptal edilenler hariç
    } as any);

    if (existingAppointment) {
      throw new BadRequestException(
        'Bu tarih ve saatte doktorun başka bir randevusu var',
      );
    }

    const appointment = new this.appointmentModel({
      ...createAppointmentDto,
      date: new Date(createAppointmentDto.date),
    });

    return (await appointment.save()).populate(['doctorId', 'patientId']);
  }

  /**
   * Tüm randevuları sayfalanmış ve filtrelenmiş olarak getirir
   */
  async findAll(
    paginationDto: PaginationDto,
    filterDto: FilterAppointmentsDto,
  ): Promise<{
    items: AppointmentDocument[];
    meta: PaginationMeta;
  }> {
    const { page = 1, limit = 10 } = paginationDto;
    const skip = (page - 1) * limit;

    // Filtre oluştur
    const filter: any = {};

    if (filterDto.doctorId) {
      filter.doctorId = filterDto.doctorId;
    }

    if (filterDto.patientId) {
      filter.patientId = filterDto.patientId;
    }

    if (filterDto.status) {
      filter.status = filterDto.status;
    }

    // Tarih aralığı filtresi
    if (filterDto.startDate || filterDto.endDate) {
      filter.date = {};
      if (filterDto.startDate) {
        filter.date.$gte = new Date(filterDto.startDate);
      }
      if (filterDto.endDate) {
        filter.date.$lte = new Date(filterDto.endDate);
      }
    }

    const [items, totalItems] = await Promise.all([
      this.appointmentModel
        .find(filter)
        .populate('doctorId', 'fullName email avatar')
        .populate('patientId', 'firstName lastName phone')
        .sort({ date: 1, timeSlot: 1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.appointmentModel.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalItems / limit);

    return {
      items,
      meta: {
        page,
        limit,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    };
  }

  /**
   * ID ile randevu getirir
   */
  async findById(id: string): Promise<AppointmentDocument> {
    const appointment = await this.appointmentModel
      .findById(id)
      .populate('doctorId', 'fullName email avatar')
      .populate('patientId', 'firstName lastName phone email')
      .exec();

    if (!appointment) {
      throw new NotFoundException('Randevu bulunamadı');
    }

    return appointment;
  }

  /**
   * Doktora ait randevuları getirir
   */
  async findByDoctor(
    doctorId: string,
    paginationDto: PaginationDto,
    date?: string,
  ): Promise<{
    items: AppointmentDocument[];
    meta: PaginationMeta;
  }> {
    const filter: any = { doctorId };

    // Belirli bir gün için filtrele
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      filter.date = { $gte: startOfDay, $lte: endOfDay };
    }

    return this.findAll(paginationDto, filter);
  }

  /**
   * Randevu bilgilerini günceller
   */
  async update(
    id: string,
    updateAppointmentDto: UpdateAppointmentDto,
  ): Promise<AppointmentDocument> {
    // Tarih/saat değişiyorsa çakışma kontrolü
    if (updateAppointmentDto.date || updateAppointmentDto.timeSlot) {
      const currentAppointment = await this.findById(id);

      const checkDate = updateAppointmentDto.date
        ? new Date(updateAppointmentDto.date)
        : currentAppointment.date;
      const checkTimeSlot =
        updateAppointmentDto.timeSlot || currentAppointment.timeSlot;
      const checkDoctorId =
        updateAppointmentDto.doctorId ||
        (currentAppointment.doctorId as any)._id?.toString();

      const existingAppointment = await this.appointmentModel.findOne({
        _id: { $ne: id },
        doctorId: checkDoctorId,
        date: checkDate,
        timeSlot: checkTimeSlot,
        status: { $ne: AppointmentStatus.Cancelled },
      });

      if (existingAppointment) {
        throw new BadRequestException(
          'Bu tarih ve saatte doktorun başka bir randevusu var',
        );
      }
    }

    const updateData: any = { ...updateAppointmentDto };
    if (updateAppointmentDto.date) {
      updateData.date = new Date(updateAppointmentDto.date);
    }

    const appointment = await this.appointmentModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .populate('doctorId', 'fullName email avatar')
      .populate('patientId', 'firstName lastName phone')
      .exec();

    if (!appointment) {
      throw new NotFoundException('Randevu bulunamadı');
    }

    return appointment;
  }

  /**
   * Randevuyu siler
   */
  async remove(id: string): Promise<void> {
    const result = await this.appointmentModel.findByIdAndDelete(id).exec();

    if (!result) {
      throw new NotFoundException('Randevu bulunamadı');
    }
  }

  /**
   * Bugünkü randevu sayısını döner (dashboard için)
   */
  async countToday(): Promise<number> {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    return this.appointmentModel
      .countDocuments({
        date: { $gte: startOfDay, $lte: endOfDay },
        status: { $ne: AppointmentStatus.Cancelled },
      })
      .exec();
  }

  /**
   * Durum bazlı randevu sayısı (dashboard için)
   */
  async countByStatus(): Promise<Record<AppointmentStatus, number>> {
    const results = await this.appointmentModel.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const counts = {
      [AppointmentStatus.Pending]: 0,
      [AppointmentStatus.Confirmed]: 0,
      [AppointmentStatus.Completed]: 0,
      [AppointmentStatus.Cancelled]: 0,
    };

    results.forEach((r) => {
      counts[r._id as AppointmentStatus] = r.count;
    });

    return counts;
  }
}
