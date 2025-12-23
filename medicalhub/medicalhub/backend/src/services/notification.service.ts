import { Notification } from '../models/Notification';
import { logger } from '../config/logger';

export interface CreateNotificationDto {
  userId: string;
  clinicId?: string;
  type: string;
  title: string;
  body: string;
  metadata?: Record<string, unknown>;
  channels?: Array<'inApp' | 'email' | 'sms' | 'whatsapp'>;
}

export const notificationService = {
  async create(dto: CreateNotificationDto) {
    const channels = dto.channels || ['inApp'];

    const notification = await Notification.create({
      ...dto,
      channels,
      sentVia: ['inApp'],
    });

    // TODO: send via email/SMS/WhatsApp based on channels
    // await emailService.send(...) if channels.includes('email')
    // await smsService.send(...) if channels.includes('sms')

    logger.debug(`Notification created for user ${dto.userId}: ${dto.type}`);
    return notification;
  },

  async markRead(notificationId: string, userId: string) {
    const notification = await Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { isRead: true, readAt: new Date() },
      { new: true }
    );
    return notification;
  },

  async markAllRead(userId: string) {
    await Notification.updateMany(
      { userId, isRead: false },
      { isRead: true, readAt: new Date() }
    );
  },

  async getForUser(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [notifications, unreadCount] = await Promise.all([
      Notification.find({ userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Notification.countDocuments({ userId, isRead: false }),
    ]);

    return { notifications, unreadCount, page, limit };
  },
};
