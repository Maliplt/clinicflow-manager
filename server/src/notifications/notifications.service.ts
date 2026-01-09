import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Notification,
  NotificationDocument,
} from './schemas/notification.schema';
import { CreateNotificationDto } from './dto/notification.dto';
import { PaginationDto, PaginationMeta } from '../common/dto/pagination.dto';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name)
    private notificationModel: Model<NotificationDocument>,
  ) {}

  /**
   * Yeni bildirim oluşturur
   */
  async create(
    createNotificationDto: CreateNotificationDto,
  ): Promise<NotificationDocument> {
    const notification = new this.notificationModel(createNotificationDto);
    return notification.save();
  }

  /**
   * Kullanıcının bildirimlerini getirir
   */
  async findByUser(
    userId: string,
    paginationDto: PaginationDto,
    unreadOnly: boolean = false,
  ): Promise<{
    items: NotificationDocument[];
    meta: PaginationMeta;
    unreadCount: number;
  }> {
    const { page = 1, limit = 10 } = paginationDto;
    const skip = (page - 1) * limit;

    const userObjectId = new Types.ObjectId(userId);
    const filter: any = { userId: userObjectId };
    if (unreadOnly) {
      filter.isRead = false;
    }

    const [items, totalItems, unreadCount] = await Promise.all([
      this.notificationModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.notificationModel.countDocuments(filter),
      this.notificationModel.countDocuments({ userId: userId, isRead: false } as any),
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
      unreadCount,
    };
  }

  /**
   * Bildirimi okundu olarak işaretler
   */
  async markAsRead(id: string, userId: string): Promise<NotificationDocument> {
    const notification = await this.notificationModel
      .findOneAndUpdate(
        { _id: id, userId: userId } as any,
        { isRead: true },
        { new: true },
      )
      .exec();

    if (!notification) {
      throw new NotFoundException('Bildirim bulunamadı');
    }

    return notification as NotificationDocument;
  }

  /**
   * Tüm bildirimleri okundu olarak işaretler
   */
  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationModel.updateMany(
      { userId: userId, isRead: false } as any,
      { isRead: true },
    );
  }

  /**
   * Bildirimi siler
   */
  async remove(id: string, userId: string): Promise<void> {
    const result = await this.notificationModel
      .findOneAndDelete({ _id: id, userId: userId } as any)
      .exec();

    if (!result) {
      throw new NotFoundException('Bildirim bulunamadı');
    }
  }

  /**
   * Okunmamış bildirim sayısını döner
   */
  async getUnreadCount(userId: string): Promise<number> {
    return this.notificationModel.countDocuments({ userId: userId, isRead: false } as any);
  }
}
