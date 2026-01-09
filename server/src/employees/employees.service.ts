import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Employee, EmployeeDocument } from './schemas/employee.schema';
import { CreateEmployeeDto, UpdateEmployeeDto } from './dto/employee.dto';
import { PaginationDto } from '../common/dto';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectModel(Employee.name) private employeeModel: Model<EmployeeDocument>,
  ) {}

  /**
   * Yeni çalışan oluşturur
   */
  async create(createEmployeeDto: CreateEmployeeDto): Promise<Employee> {
    // TC ve çalışan numarası benzersizliği kontrolü
    const existing = await this.employeeModel.findOne({
      $or: [
        { identityNumber: createEmployeeDto.identityNumber },
        { employeeNumber: createEmployeeDto.employeeNumber },
      ],
    });

    if (existing) {
      throw new ConflictException('Bu TC veya çalışan numarası ile kayıt zaten mevcut');
    }

    const employee = new this.employeeModel(createEmployeeDto);
    return employee.save();
  }

  /**
   * Tüm çalışanları listeler
   */
  async findAll(
    paginationDto?: PaginationDto,
    filters?: {
      departmentId?: string;
      position?: string;
      status?: string;
      search?: string;
    },
  ) {
    const { page = 1, limit = 20 } = paginationDto || {};
    const skip = (page - 1) * limit;

    const filter: any = {};

    if (filters?.departmentId) {
      filter.departmentId = filters.departmentId;
    }

    if (filters?.position) {
      filter.position = filters.position;
    }

    if (filters?.status) {
      filter.status = filters.status;
    } else {
      filter.status = { $ne: 'terminated' };
    }

    if (filters?.search) {
      filter.$or = [
        { firstName: { $regex: filters.search, $options: 'i' } },
        { lastName: { $regex: filters.search, $options: 'i' } },
        { employeeNumber: { $regex: filters.search, $options: 'i' } },
        { email: { $regex: filters.search, $options: 'i' } },
      ];
    }

    const [items, totalItems] = await Promise.all([
      this.employeeModel
        .find(filter)
        .populate('departmentId', 'name code color icon')
        .populate('managerId', 'firstName lastName')
        .populate('userId', 'email role')
        .sort({ lastName: 1, firstName: 1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.employeeModel.countDocuments(filter),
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
   * Departman bazında çalışanları getirir
   */
  async findByDepartment(departmentId: string) {
    return this.employeeModel
      .find({ departmentId, status: { $ne: 'terminated' } })
      .populate('managerId', 'firstName lastName')
      .sort({ lastName: 1, firstName: 1 })
      .exec();
  }

  /**
   * Pozisyon bazında çalışanları getirir
   */
  async findByPosition(position: string) {
    return this.employeeModel
      .find({ position, status: 'active' })
      .populate('departmentId', 'name code')
      .sort({ lastName: 1, firstName: 1 })
      .exec();
  }

  /**
   * Yöneticiye bağlı çalışanları getirir
   */
  async findByManager(managerId: string) {
    return this.employeeModel
      .find({ managerId, status: { $ne: 'terminated' } })
      .populate('departmentId', 'name code')
      .sort({ lastName: 1, firstName: 1 })
      .exec();
  }

  /**
   * ID ile çalışan getirir
   */
  async findById(id: string): Promise<Employee> {
    const employee = await this.employeeModel
      .findById(id)
      .populate('departmentId', 'name code color icon category')
      .populate('managerId', 'firstName lastName title')
      .populate('userId', 'email role avatar')
      .exec();

    if (!employee) {
      throw new NotFoundException('Çalışan bulunamadı');
    }

    return employee;
  }

  /**
   * Çalışan numarası ile getirir
   */
  async findByEmployeeNumber(employeeNumber: string): Promise<Employee> {
    const employee = await this.employeeModel
      .findOne({ employeeNumber })
      .populate('departmentId', 'name code')
      .exec();

    if (!employee) {
      throw new NotFoundException('Çalışan bulunamadı');
    }

    return employee;
  }

  /**
   * Çalışan günceller
   */
  async update(id: string, updateEmployeeDto: UpdateEmployeeDto): Promise<Employee> {
    const employee = await this.employeeModel
      .findByIdAndUpdate(id, updateEmployeeDto, { new: true })
      .populate('departmentId', 'name code')
      .exec();

    if (!employee) {
      throw new NotFoundException('Çalışan bulunamadı');
    }

    return employee;
  }

  /**
   * Çalışan siler (işten çıkarma)
   */
  async terminate(id: string, terminationDate: Date): Promise<Employee> {
    const employee = await this.employeeModel
      .findByIdAndUpdate(
        id,
        { status: 'terminated', terminationDate },
        { new: true },
      )
      .exec();

    if (!employee) {
      throw new NotFoundException('Çalışan bulunamadı');
    }

    return employee;
  }

  /**
   * İstatistikleri getirir
   */
  async getStats() {
    const [total, active, onLeave, byDepartment, byPosition] = await Promise.all([
      this.employeeModel.countDocuments({ status: { $ne: 'terminated' } }),
      this.employeeModel.countDocuments({ status: 'active' }),
      this.employeeModel.countDocuments({ status: 'on_leave' }),
      this.employeeModel.aggregate([
        { $match: { status: { $ne: 'terminated' } } },
        { $group: { _id: '$departmentId', count: { $sum: 1 } } },
        {
          $lookup: {
            from: 'departments',
            localField: '_id',
            foreignField: '_id',
            as: 'department',
          },
        },
        { $unwind: '$department' },
        {
          $project: {
            departmentName: '$department.name',
            departmentCode: '$department.code',
            count: 1,
          },
        },
        { $sort: { count: -1 } },
      ]),
      this.employeeModel.aggregate([
        { $match: { status: { $ne: 'terminated' } } },
        { $group: { _id: '$position', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    return {
      total,
      active,
      onLeave,
      terminated: total - active - onLeave,
      byDepartment,
      byPosition,
    };
  }
}
