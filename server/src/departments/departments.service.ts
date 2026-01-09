import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Department, DepartmentDocument } from './schemas/department.schema';
import { CreateDepartmentDto, UpdateDepartmentDto } from './dto/department.dto';
import { PaginationDto } from '../common/dto';

@Injectable()
export class DepartmentsService {
  constructor(
    @InjectModel(Department.name) private departmentModel: Model<DepartmentDocument>,
  ) {}

  /**
   * Yeni departman oluşturur
   */
  async create(createDepartmentDto: CreateDepartmentDto): Promise<Department> {
    // İsim ve kod benzersizliği kontrolü
    const existing = await this.departmentModel.findOne({
      $or: [
        { name: createDepartmentDto.name },
        { code: createDepartmentDto.code },
      ],
    });

    if (existing) {
      throw new ConflictException('Bu isim veya kod ile departman zaten mevcut');
    }

    const department = new this.departmentModel(createDepartmentDto);
    return department.save();
  }

  /**
   * Tüm departmanları listeler
   */
  async findAll(paginationDto?: PaginationDto, category?: string, search?: string) {
    const { page = 1, limit = 20 } = paginationDto || {};
    const skip = (page - 1) * limit;

    const filter: any = { isActive: true };

    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.$text = { $search: search };
    }

    const [items, totalItems] = await Promise.all([
      this.departmentModel
        .find(filter)
        .populate('parentDepartment', 'name code')
        .populate('manager', 'firstName lastName')
        .sort({ order: 1, name: 1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.departmentModel.countDocuments(filter),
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
   * Kategori bazında departmanları getirir
   */
  async findByCategory(category: string) {
    return this.departmentModel
      .find({ category, isActive: true })
      .populate('parentDepartment', 'name code')
      .sort({ order: 1, name: 1 })
      .exec();
  }

  /**
   * Alt departmanları getirir
   */
  async findChildren(parentId: string) {
    return this.departmentModel
      .find({ parentDepartment: parentId, isActive: true })
      .populate('manager', 'firstName lastName')
      .sort({ order: 1, name: 1 })
      .exec();
  }

  /**
   * Departman ağacını getirir (hiyerarşik)
   */
  async getDepartmentTree() {
    const departments = await this.departmentModel
      .find({ isActive: true })
      .populate('manager', 'firstName lastName')
      .sort({ order: 1, name: 1 })
      .lean()
      .exec();

    // Root departmanları bul
    const roots = departments.filter(d => !d.parentDepartment);
    
    // Recursive olarak child'ları ekle
    const buildTree = (parent: any) => {
      const children = departments.filter(
        d => d.parentDepartment && d.parentDepartment.toString() === parent._id.toString()
      );
      return {
        ...parent,
        children: children.map(buildTree),
      };
    };

    return roots.map(buildTree);
  }

  /**
   * ID ile departman getirir
   */
  async findById(id: string): Promise<Department> {
    const department = await this.departmentModel
      .findById(id)
      .populate('parentDepartment', 'name code')
      .populate('manager', 'firstName lastName')
      .exec();

    if (!department) {
      throw new NotFoundException('Departman bulunamadı');
    }

    return department;
  }

  /**
   * Departman günceller
   */
  async update(id: string, updateDepartmentDto: UpdateDepartmentDto): Promise<Department> {
    const department = await this.departmentModel
      .findByIdAndUpdate(id, updateDepartmentDto, { new: true })
      .exec();

    if (!department) {
      throw new NotFoundException('Departman bulunamadı');
    }

    return department;
  }

  /**
   * Departman siler (soft delete)
   */
  async remove(id: string): Promise<void> {
    const result = await this.departmentModel
      .findByIdAndUpdate(id, { isActive: false })
      .exec();

    if (!result) {
      throw new NotFoundException('Departman bulunamadı');
    }
  }

  /**
   * Varsayılan departmanları oluşturur
   */
  async seedDefaultDepartments(): Promise<void> {
    const defaults = [
      // Tıbbi Departmanlar
      { name: 'Dahiliye', code: 'DAH', category: 'medical', icon: 'heart-pulse', color: '#EF4444' },
      { name: 'Cerrahi', code: 'CER', category: 'medical', icon: 'scissors', color: '#F97316' },
      { name: 'Diş Polikliniği', code: 'DIS', category: 'medical', icon: 'smile', color: '#84CC16' },
      { name: 'Estetik ve Plastik Cerrahi', code: 'EST', category: 'medical', icon: 'sparkles', color: '#EC4899' },
      { name: 'Göz Hastalıkları', code: 'GOZ', category: 'medical', icon: 'eye', color: '#3B82F6' },
      { name: 'Kadın Doğum', code: 'KAD', category: 'medical', icon: 'baby', color: '#F472B6' },
      { name: 'Ortopedi', code: 'ORT', category: 'medical', icon: 'bone', color: '#6366F1' },
      { name: 'Nöroloji', code: 'NOR', category: 'medical', icon: 'brain', color: '#8B5CF6' },
      { name: 'Kardiyoloji', code: 'KAR', category: 'medical', icon: 'heart', color: '#DC2626' },
      { name: 'Acil Servis', code: 'ACL', category: 'medical', icon: 'siren', color: '#EF4444' },
      { name: 'Laboratuvar', code: 'LAB', category: 'medical', icon: 'flask-conical', color: '#0EA5E9' },
      { name: 'Radyoloji', code: 'RAD', category: 'medical', icon: 'scan', color: '#64748B' },
      
      // Destek Hizmetleri
      { name: 'Hasta Hizmetleri', code: 'HAS', category: 'support', icon: 'user-heart', color: '#10B981' },
      { name: 'Temizlik Hizmetleri', code: 'TEM', category: 'support', icon: 'sparkles', color: '#06B6D4' },
      { name: 'Kafeterya', code: 'KAF', category: 'support', icon: 'coffee', color: '#A16207' },
      { name: 'Güvenlik', code: 'GUV', category: 'support', icon: 'shield', color: '#475569' },
      { name: 'Ulaşım Hizmetleri', code: 'ULA', category: 'support', icon: 'car', color: '#0891B2' },
      
      // İdari Departmanlar
      { name: 'İnsan Kaynakları', code: 'IK', category: 'administrative', icon: 'users', color: '#7C3AED' },
      { name: 'Muhasebe', code: 'MUH', category: 'administrative', icon: 'calculator', color: '#059669' },
      { name: 'Satın Alma', code: 'SAT', category: 'administrative', icon: 'shopping-cart', color: '#D97706' },
      { name: 'Yönetim', code: 'YON', category: 'administrative', icon: 'building-2', color: '#1E293B' },
      
      // Teknik Departmanlar
      { name: 'Bilgi Teknolojileri (IT)', code: 'IT', category: 'technical', icon: 'monitor', color: '#2563EB' },
      { name: 'Biyomedikal', code: 'BIO', category: 'technical', icon: 'cpu', color: '#7C3AED' },
      { name: 'Teknik Bakım', code: 'TEK', category: 'technical', icon: 'wrench', color: '#64748B' },
    ];

    for (const dept of defaults) {
      const exists = await this.departmentModel.findOne({ code: dept.code });
      if (!exists) {
        await this.departmentModel.create(dept);
      }
    }
  }
}
