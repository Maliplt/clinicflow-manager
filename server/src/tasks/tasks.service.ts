import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task, TaskDocument, TaskStatus, TaskType } from './schemas/task.schema';
import { CreateTaskDto, UpdateTaskDto, AddTimeEntryDto, TransferTaskDto } from './dto/task.dto';
import { PaginationDto, PaginationMeta } from '../common/dto/pagination.dto';

interface TaskFilter {
  status?: TaskStatus;
  type?: TaskType;
  assignedTo?: string;
  department?: string;
  priority?: string;
}

@Injectable()
export class TasksService {
  constructor(@InjectModel(Task.name) private taskModel: Model<TaskDocument>) {}

  /**
   * Yeni görev oluşturur
   */
  async create(
    createTaskDto: CreateTaskDto,
    createdById: string,
  ): Promise<TaskDocument> {
    const taskData: any = {
      ...createTaskDto,
      createdBy: createdById,
      dueDate: createTaskDto.dueDate ? new Date(createTaskDto.dueDate) : undefined,
      scheduledStart: createTaskDto.scheduledStart ? new Date(createTaskDto.scheduledStart) : undefined,
      scheduledEnd: createTaskDto.scheduledEnd ? new Date(createTaskDto.scheduledEnd) : undefined,
    };

    const task = new this.taskModel(taskData);

    return (await task.save()).populate([
      { path: 'assignedTo', select: 'fullName email avatar' },
      { path: 'createdBy', select: 'fullName email' },
      { path: 'patients', select: 'firstName lastName identityNumber phone' },
      { path: 'department', select: 'name code' },
    ]);
  }

  /**
   * Tüm görevleri sayfalanmış olarak getirir
   */
  async findAll(
    paginationDto: PaginationDto,
    filters: TaskFilter = {},
  ): Promise<{
    items: TaskDocument[];
    meta: PaginationMeta;
  }> {
    const { page = 1, limit = 10 } = paginationDto;
    const skip = (page - 1) * limit;

    const query: any = {};
    if (filters.status) query.status = filters.status;
    if (filters.type) query.type = filters.type;
    if (filters.assignedTo) query.assignedTo = filters.assignedTo;
    if (filters.department) query.department = filters.department;
    if (filters.priority) query.priority = filters.priority;

    const [items, totalItems] = await Promise.all([
      this.taskModel
        .find(query)
        .populate('assignedTo', 'fullName email avatar')
        .populate('createdBy', 'fullName email')
        .populate('patients', 'firstName lastName identityNumber phone')
        .populate('department', 'name code')
        .sort({ priority: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.taskModel.countDocuments(query),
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
   * Kullanıcıya atanmış görevleri getirir
   */
  async findByUser(
    userId: string,
    paginationDto: PaginationDto,
    filters: TaskFilter = {},
  ): Promise<{
    items: TaskDocument[];
    meta: PaginationMeta;
  }> {
    const { page = 1, limit = 10 } = paginationDto;
    const skip = (page - 1) * limit;

    const query: any = { assignedTo: userId };
    if (filters.status) query.status = filters.status;
    if (filters.type) query.type = filters.type;

    const [items, totalItems] = await Promise.all([
      this.taskModel
        .find(query)
        .populate('assignedTo', 'fullName email avatar')
        .populate('createdBy', 'fullName email')
        .populate('patients', 'firstName lastName identityNumber phone')
        .populate('department', 'name code')
        .sort({ priority: -1, dueDate: 1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.taskModel.countDocuments(query),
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
   * Departmana ait görevleri getirir
   */
  async findByDepartment(
    departmentId: string,
    paginationDto: PaginationDto,
    filters: TaskFilter = {},
  ): Promise<{
    items: TaskDocument[];
    meta: PaginationMeta;
  }> {
    const { page = 1, limit = 10 } = paginationDto;
    const skip = (page - 1) * limit;

    const query: any = { department: departmentId };
    if (filters.status) query.status = filters.status;
    if (filters.type) query.type = filters.type;

    const [items, totalItems] = await Promise.all([
      this.taskModel
        .find(query)
        .populate('assignedTo', 'fullName email avatar')
        .populate('createdBy', 'fullName email')
        .populate('patients', 'firstName lastName identityNumber phone')
        .populate('department', 'name code')
        .sort({ priority: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.taskModel.countDocuments(query),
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
   * ID ile görev getirir
   */
  async findById(id: string): Promise<TaskDocument> {
    const task = await this.taskModel
      .findById(id)
      .populate('assignedTo', 'fullName email avatar')
      .populate('createdBy', 'fullName email')
      .populate('patients', 'firstName lastName identityNumber phone')
      .populate('department', 'name code')
      .populate('targetDepartment', 'name code')
      .populate('timeEntries.user', 'fullName email')
      .exec();

    if (!task) {
      throw new NotFoundException('Görev bulunamadı');
    }

    return task;
  }

  /**
   * Görev bilgilerini günceller
   */
  async update(
    id: string,
    updateTaskDto: UpdateTaskDto,
  ): Promise<TaskDocument> {
    const updateData: any = { ...updateTaskDto };
    if (updateTaskDto.dueDate) {
      updateData.dueDate = new Date(updateTaskDto.dueDate);
    }
    if (updateTaskDto.scheduledStart) {
      updateData.scheduledStart = new Date(updateTaskDto.scheduledStart);
    }
    if (updateTaskDto.scheduledEnd) {
      updateData.scheduledEnd = new Date(updateTaskDto.scheduledEnd);
    }

    const task = await this.taskModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .populate('assignedTo', 'fullName email avatar')
      .populate('createdBy', 'fullName email')
      .populate('patients', 'firstName lastName identityNumber phone')
      .populate('department', 'name code')
      .exec();

    if (!task) {
      throw new NotFoundException('Görev bulunamadı');
    }

    return task;
  }

  /**
   * Göreve zaman girişi ekler
   */
  async addTimeEntry(
    taskId: string,
    userId: string,
    timeEntryDto: AddTimeEntryDto,
  ): Promise<TaskDocument> {
    const task = await this.taskModel.findById(taskId);
    if (!task) {
      throw new NotFoundException('Görev bulunamadı');
    }

    const timeEntry: any = {
      user: new Types.ObjectId(userId),
      note: timeEntryDto.note,
    };

    if (timeEntryDto.startTime) {
      timeEntry.startTime = new Date(timeEntryDto.startTime);
    } else {
      timeEntry.startTime = new Date();
    }

    if (timeEntryDto.endTime) {
      timeEntry.endTime = new Date(timeEntryDto.endTime);
      timeEntry.duration = Math.round(
        (timeEntry.endTime.getTime() - timeEntry.startTime.getTime()) / (1000 * 60)
      );
    }

    task.timeEntries.push(timeEntry);
    await task.save();

    return this.findById(taskId);
  }

  /**
   * Zaman girişini bitirir
   */
  async endTimeEntry(
    taskId: string,
    entryIndex: number,
    endTime?: string,
  ): Promise<TaskDocument> {
    const task = await this.taskModel.findById(taskId);
    if (!task) {
      throw new NotFoundException('Görev bulunamadı');
    }

    if (entryIndex < 0 || entryIndex >= task.timeEntries.length) {
      throw new BadRequestException('Geçersiz zaman girişi indexi');
    }

    const entry = task.timeEntries[entryIndex];
    entry.endTime = endTime ? new Date(endTime) : new Date();
    entry.duration = Math.round(
      (entry.endTime.getTime() - entry.startTime.getTime()) / (1000 * 60)
    );

    await task.save();
    return this.findById(taskId);
  }

  /**
   * Görevi başlatır
   */
  async startTask(taskId: string, userId: string): Promise<TaskDocument> {
    const task = await this.taskModel.findById(taskId);
    if (!task) {
      throw new NotFoundException('Görev bulunamadı');
    }

    if (task.status !== TaskStatus.Todo) {
      throw new BadRequestException('Sadece bekleyen görevler başlatılabilir');
    }

    task.status = TaskStatus.InProgress;
    (task as any).actualStart = new Date();
    
    // Otomatik zaman girişi başlat
    task.timeEntries.push({
      startTime: new Date(),
      userId: new Types.ObjectId(userId) as any,
    } as any);

    await task.save();
    return this.findById(taskId);
  }

  /**
   * Görevi tamamlar
   */
  async completeTask(taskId: string, userId: string): Promise<TaskDocument> {
    const task = await this.taskModel.findById(taskId);
    if (!task) {
      throw new NotFoundException('Görev bulunamadı');
    }

    if (task.status !== TaskStatus.InProgress) {
      throw new BadRequestException('Sadece devam eden görevler tamamlanabilir');
    }

    task.status = TaskStatus.Completed;
    (task as any).actualEnd = new Date();

    // Açık zaman girişlerini kapat
    task.timeEntries.forEach((entry) => {
      if (!entry.endTime) {
        entry.endTime = new Date();
        entry.duration = Math.round(
          (entry.endTime.getTime() - entry.startTime.getTime()) / (1000 * 60)
        );
      }
    });

    // Toplam süreyi hesapla
    (task as any).totalDuration = task.timeEntries.reduce(
      (sum: number, entry: any) => sum + (entry.duration || 0),
      0
    );

    await task.save();
    return this.findById(taskId);
  }

  /**
   * Görevi başka departmana transfer eder
   */
  async transferTask(
    taskId: string,
    userId: string,
    transferDto: TransferTaskDto,
  ): Promise<TaskDocument> {
    const task = await this.taskModel.findById(taskId);
    if (!task) {
      throw new NotFoundException('Görev bulunamadı');
    }

    const fromDepartment = task.department;
    
    // Transfer kaydı ekle
    task.transferHistory.push({
      transferredAt: new Date(),
      fromDepartment: fromDepartment as any,
      toDepartment: new Types.ObjectId(transferDto.toDepartmentId) as any,
      transferredBy: new Types.ObjectId(userId) as any,
      reason: transferDto.reason,
    });

    // Görev bilgilerini güncelle
    task.department = new Types.ObjectId(transferDto.toDepartmentId) as any;
    task.status = TaskStatus.Transferred;

    if (transferDto.newAssigneeId) {
      task.assignedTo = new Types.ObjectId(transferDto.newAssigneeId) as any;
    }

    await task.save();
    return this.findById(taskId);
  }

  /**
   * Görevi iptal eder
   */
  async cancelTask(taskId: string): Promise<TaskDocument> {
    const task = await this.taskModel.findById(taskId);
    if (!task) {
      throw new NotFoundException('Görev bulunamadı');
    }

    task.status = TaskStatus.Cancelled;
    await task.save();
    return this.findById(taskId);
  }

  /**
   * Görevi siler
   */
  async delete(id: string): Promise<void> {
    const result = await this.taskModel.findByIdAndDelete(id);
    if (!result) {
      throw new NotFoundException('Görev bulunamadı');
    }
  }

  /**
   * Görev istatistiklerini getirir
   */
  async getStats(userId?: string): Promise<{
    total: number;
    todo: number;
    inProgress: number;
    completed: number;
    cancelled: number;
    byType: { type: TaskType; count: number }[];
    avgDuration: number;
  }> {
    const matchStage = userId ? { assignedTo: new Types.ObjectId(userId) } : {};

    const [stats, byType, durationStats] = await Promise.all([
      this.taskModel.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]),
      this.taskModel.aggregate([
        { $match: matchStage },
        {
          $group: {
            _id: '$type',
            count: { $sum: 1 },
          },
        },
      ]),
      this.taskModel.aggregate([
        { $match: { ...matchStage, status: TaskStatus.Completed, totalDuration: { $gt: 0 } } },
        {
          $group: {
            _id: null,
            avgDuration: { $avg: '$totalDuration' },
          },
        },
      ]),
    ]);

    const statusCounts = stats.reduce((acc: Record<string, number>, { _id, count }: { _id: string; count: number }) => {
      acc[_id] = count;
      return acc;
    }, {} as Record<string, number>);

    const total = (Object.values(statusCounts) as number[]).reduce((a, b) => a + b, 0);

    return {
      total,
      todo: statusCounts[TaskStatus.Todo] || 0,
      inProgress: statusCounts[TaskStatus.InProgress] || 0,
      completed: statusCounts[TaskStatus.Completed] || 0,
      cancelled: statusCounts[TaskStatus.Cancelled] || 0,
      byType: byType.map(({ _id, count }: { _id: string; count: number }) => ({ type: _id as TaskType, count })),
      avgDuration: durationStats[0]?.avgDuration || 0,
    };
  }

  /**
   * Hasta ile ilişkili görevleri getirir
   */
  async findByPatient(patientId: string): Promise<TaskDocument[]> {
    return this.taskModel
      .find({ patients: new Types.ObjectId(patientId) } as any)
      .populate('assignedTo', 'fullName email avatar')
      .populate('createdBy', 'fullName email')
      .populate('department', 'name code')
      .sort({ createdAt: -1 })
      .exec();
  }
}
