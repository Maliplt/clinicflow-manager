import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Patient, PatientDocument } from './schemas/patient.schema';
import { CreatePatientDto, UpdatePatientDto } from './dto/patient.dto';
import { PaginationDto, PaginationMeta } from '../common/dto/pagination.dto';

@Injectable()
export class PatientsService {
  constructor(
    @InjectModel(Patient.name) private patientModel: Model<PatientDocument>,
  ) {}

  /**
   * Yeni hasta oluşturur
   */
  async create(createPatientDto: CreatePatientDto): Promise<PatientDocument> {
    // TC Kimlik No kontrolü
    const existingPatient = await this.patientModel.findOne({
      identityNumber: createPatientDto.identityNumber,
    });

    if (existingPatient) {
      throw new ConflictException('Bu TC Kimlik No ile kayıtlı hasta zaten mevcut');
    }

    const patient = new this.patientModel(createPatientDto);
    return patient.save();
  }

  /**
   * Tüm hastaları sayfalanmış olarak getirir
   * Opsiyonel arama ve status filtresi desteği ile
   */
  async findAll(
    paginationDto: PaginationDto,
    search?: string,
    status?: string,
  ): Promise<{
    items: PatientDocument[];
    meta: PaginationMeta;
  }> {
    const { page = 1, limit = 10 } = paginationDto;
    const skip = (page - 1) * limit;

    // Arama filtresi
    let filter: any = {};
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { identityNumber: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }
    
    // Status filtresi
    if (status) {
      filter.status = status;
    }

    const [items, totalItems] = await Promise.all([
      this.patientModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.patientModel.countDocuments(filter),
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
   * ID ile hasta getirir
   */
  async findById(id: string): Promise<PatientDocument> {
    const patient = await this.patientModel.findById(id).exec();

    if (!patient) {
      throw new NotFoundException('Hasta bulunamadı');
    }

    return patient;
  }

  /**
   * TC Kimlik No ile hasta getirir
   */
  async findByIdentityNumber(
    identityNumber: string,
  ): Promise<PatientDocument | null> {
    return this.patientModel.findOne({ identityNumber }).exec();
  }

  /**
   * Hasta bilgilerini günceller
   */
  async update(
    id: string,
    updatePatientDto: UpdatePatientDto,
  ): Promise<PatientDocument> {
    // TC Kimlik No değişiyorsa benzersizlik kontrolü
    if (updatePatientDto.identityNumber) {
      const existingPatient = await this.patientModel.findOne({
        identityNumber: updatePatientDto.identityNumber,
        _id: { $ne: id },
      });

      if (existingPatient) {
        throw new ConflictException(
          'Bu TC Kimlik No ile kayıtlı başka hasta mevcut',
        );
      }
    }

    const patient = await this.patientModel
      .findByIdAndUpdate(id, updatePatientDto, { new: true })
      .exec();

    if (!patient) {
      throw new NotFoundException('Hasta bulunamadı');
    }

    return patient;
  }

  /**
   * Hastayı siler
   */
  async remove(id: string): Promise<void> {
    const result = await this.patientModel.findByIdAndDelete(id).exec();

    if (!result) {
      throw new NotFoundException('Hasta bulunamadı');
    }
  }

  /**
   * Hasta sayısını döner (dashboard için)
   */
  async count(): Promise<number> {
    return this.patientModel.countDocuments().exec();
  }
}
