import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ActivityLog, ActivityLogDocument } from './schemas/activity-log.schema';

export interface CreateActivityLogDto {
  action: string;
  entity: string;
  entityId?: string;
  userId?: string;
  userFullName?: string;
  userEmail?: string;
  userRole?: string;
  description?: string;
  metadata?: Record<string, any>;
  previousData?: Record<string, any>;
  newData?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  isSystemAction?: boolean;
}

export interface ActivityLogQueryDto {
  page?: number;
  limit?: number;
  action?: string;
  entity?: string;
  entityId?: string;
  userId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

@Injectable()
export class ActivityLogsService {
  constructor(
    @InjectModel(ActivityLog.name) private activityLogModel: Model<ActivityLogDocument>,
  ) {}

  async create(createDto: CreateActivityLogDto): Promise<ActivityLog> {
    const log = new this.activityLogModel(createDto);
    return log.save();
  }

  async log(
    action: string,
    entity: string,
    options: {
      entityId?: string;
      user?: { _id: string; fullName: string; email: string; role: string };
      description?: string;
      metadata?: Record<string, any>;
      previousData?: Record<string, any>;
      newData?: Record<string, any>;
      request?: { ip?: string; headers?: { 'user-agent'?: string } };
      isSystemAction?: boolean;
    } = {},
  ): Promise<ActivityLog> {
    const logEntry: CreateActivityLogDto = {
      action,
      entity,
      entityId: options.entityId,
      description: options.description || this.generateDescription(action, entity),
      metadata: options.metadata,
      previousData: options.previousData,
      newData: options.newData,
      isSystemAction: options.isSystemAction || false,
    };

    if (options.user) {
      logEntry.userId = options.user._id;
      logEntry.userFullName = options.user.fullName;
      logEntry.userEmail = options.user.email;
      logEntry.userRole = options.user.role;
    }

    if (options.request) {
      logEntry.ipAddress = options.request.ip;
      logEntry.userAgent = options.request.headers?.['user-agent'];
    }

    return this.create(logEntry);
  }

  private generateDescription(action: string, entity: string): string {
    const actionMap: Record<string, string> = {
      create: 'oluşturuldu',
      update: 'güncellendi',
      delete: 'silindi',
      login: 'giriş yaptı',
      logout: 'çıkış yaptı',
      impersonate_start: 'taklit oturumu başlatıldı',
      impersonate_end: 'taklit oturumu sonlandırıldı',
      status_change: 'durumu değiştirildi',
      assign: 'atandı',
      complete: 'tamamlandı',
    };

    const entityMap: Record<string, string> = {
      patient: 'Hasta',
      user: 'Kullanıcı',
      task: 'Görev',
      workflow: 'İş Akışı',
      appointment: 'Randevu',
      department: 'Departman',
      workflow_template: 'İş Akışı Şablonu',
      transport: 'Transfer',
    };

    const actionText = actionMap[action] || action;
    const entityText = entityMap[entity] || entity;

    return `${entityText} ${actionText}`;
  }

  async findAll(query: ActivityLogQueryDto = {}): Promise<{
    items: ActivityLog[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> {
    const { page = 1, limit = 50, action, entity, entityId, userId, startDate, endDate, search } = query;
    const skip = (page - 1) * limit;

    const filter: Record<string, any> = {};

    if (action) filter.action = action;
    if (entity) filter.entity = entity;
    if (entityId) filter.entityId = entityId;
    if (userId) filter.userId = userId;

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    if (search) {
      filter.$or = [
        { description: { $regex: search, $options: 'i' } },
        { userFullName: { $regex: search, $options: 'i' } },
        { userEmail: { $regex: search, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.activityLogModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.activityLogModel.countDocuments(filter).exec(),
    ]);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findByEntity(entity: string, entityId: string): Promise<ActivityLog[]> {
    return this.activityLogModel
      .find({ entity, entityId })
      .sort({ createdAt: -1 })
      .limit(100)
      .exec();
  }

  async findByUser(userId: string, limit = 50): Promise<ActivityLog[]> {
    return this.activityLogModel
      .find({ userId: userId as any })
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }

  async getStats(): Promise<{
    totalLogs: number;
    todayLogs: number;
    actionCounts: { action: string; count: number }[];
    entityCounts: { entity: string; count: number }[];
    recentLogins: ActivityLog[];
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [totalLogs, todayLogs, actionCounts, entityCounts, recentLogins] = await Promise.all([
      this.activityLogModel.countDocuments().exec(),
      this.activityLogModel.countDocuments({ createdAt: { $gte: today } }).exec(),
      this.activityLogModel.aggregate([
        { $group: { _id: '$action', count: { $sum: 1 } } },
        { $project: { action: '$_id', count: 1, _id: 0 } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      this.activityLogModel.aggregate([
        { $group: { _id: '$entity', count: { $sum: 1 } } },
        { $project: { entity: '$_id', count: 1, _id: 0 } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      this.activityLogModel
        .find({ action: 'login' })
        .sort({ createdAt: -1 })
        .limit(10)
        .exec(),
    ]);

    return {
      totalLogs,
      todayLogs,
      actionCounts,
      entityCounts,
      recentLogins,
    };
  }

  async deleteOldLogs(daysToKeep = 90): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const result = await this.activityLogModel.deleteMany({
      createdAt: { $lt: cutoffDate },
    });

    return result.deletedCount || 0;
  }
}
