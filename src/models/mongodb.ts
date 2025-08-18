import mongoose, { Schema, Document, Model } from 'mongoose';

// Define the interface for NotificationEvent document
export interface INotificationEvent extends Document {
  id: string;
  userId?: string;
  channel: 'EMAIL' | 'SMS' | 'PUSH' | 'IN_APP';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  status: 'PENDING' | 'PROCESSING' | 'SENT' | 'FAILED' | 'DELIVERED';
  templateId?: string;
  recipient: {
    email?: string;
    phone?: string;
    deviceToken?: string;
    userId?: string;
  };
  payload: Record<string, any>;
  scheduledAt?: Date;
  sentAt?: Date;
  deliveredAt?: Date;
  failedAt?: Date;
  errorMessage?: string;
  retryCount: number;
  maxRetries: number;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

// Define the schema
const NotificationEventSchema: Schema = new Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: String,
      index: true,
    },
    channel: {
      type: String,
      enum: ['EMAIL', 'SMS', 'PUSH', 'IN_APP'],
      required: true,
      index: true,
    },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
      default: 'MEDIUM',
    },
    status: {
      type: String,
      enum: ['PENDING', 'PROCESSING', 'SENT', 'FAILED', 'DELIVERED'],
      default: 'PENDING',
      index: true,
    },
    templateId: {
      type: String,
      index: true,
    },
    recipient: {
      email: {
        type: String,
        lowercase: true,
        index: true,
      },
      phone: {
        type: String,
        index: true,
      },
      deviceToken: String,
      userId: {
        type: String,
        index: true,
      },
    },
    payload: {
      type: Schema.Types.Mixed,
      required: true,
    },
    scheduledAt: {
      type: Date,
      index: true,
    },
    sentAt: Date,
    deliveredAt: Date,
    failedAt: Date,
    errorMessage: String,
    retryCount: {
      type: Number,
      default: 0,
    },
    maxRetries: {
      type: Number,
      default: 3,
    },
    metadata: Schema.Types.Mixed,
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
    collection: 'notification_events',
  }
);

// Create indexes for better query performance
NotificationEventSchema.index({ createdAt: -1 });
NotificationEventSchema.index({ userId: 1, createdAt: -1 });
NotificationEventSchema.index({ status: 1, scheduledAt: 1 });
NotificationEventSchema.index({ channel: 1, status: 1 });

// Export the model
export const NotificationEvent: Model<INotificationEvent> =
  mongoose.model<INotificationEvent>(
    'NotificationEvent',
    NotificationEventSchema
  );

// MongoDB connection function
export const connectMongoDB = async (url: string): Promise<void> => {
  try {
    await mongoose.connect(url);
    console.log('✅ Connected to MongoDB successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    throw error;
  }
};

// MongoDB disconnection function
export const disconnectMongoDB = async (): Promise<void> => {
  try {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  } catch (error) {
    console.error('❌ MongoDB disconnection error:', error);
    throw error;
  }
};
