// This file contains TypeScript interfaces and types for the notification service

export enum Channel {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  PUSH = 'PUSH',
  IN_APP = 'IN_APP',
}

export enum DeliveryStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  SENT = 'SENT',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface Template {
  id: string;
  name: string;
  subject?: string;
  body: string;
  channel: Channel;
  variables?: Record<string, any>;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
}

export interface NotificationEvent {
  id: string;
  userId?: string;
  templateId?: string;
  channel: Channel;
  recipient: string;
  subject?: string;
  content: string;
  metadata?: Record<string, any>;
  priority: Priority;
  scheduledAt?: Date;
  status: DeliveryStatus;
  attempts: number;
  maxAttempts: number;
  errorMessage?: string;
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditLog {
  id: string;
  notificationId: string;
  templateId?: string;
  userId?: string;
  channel: Channel;
  status: DeliveryStatus;
  errorMessage?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export interface ReportSummary {
  id: string;
  date: Date;
  channel: Channel;
  totalSent: number;
  totalFailed: number;
  totalDelivered: number;
  totalPending: number;
  createdAt: Date;
  updatedAt: Date;
}

// Request/Response DTOs
export interface CreateTemplateRequest {
  name: string;
  subject?: string;
  body: string;
  channel: Channel;
  variables?: Record<string, any>;
}

export interface UpdateTemplateRequest {
  name?: string;
  subject?: string;
  body?: string;
  variables?: Record<string, any>;
  isActive?: boolean;
}

export interface SendNotificationRequest {
  userId?: string;
  templateId?: string;
  channel: Channel;
  recipient: string;
  subject?: string;
  content: string;
  metadata?: Record<string, any>;
  priority?: Priority;
  scheduledAt?: string; // ISO date string
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code?: string;
    details?: any;
  };
  timestamp?: string;
  path?: string;
  method?: string;
}
