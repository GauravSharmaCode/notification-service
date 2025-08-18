# 📋 Notification Service

A scalable, reliable notification service built with Node.js, supporting multiple delivery channels (Email, SMS, Push, In-App) with asynchronous processing, scheduling, and comprehensive observability.

## 🚀 Features

- **Multi-Channel Delivery**: Email, SMS, Push Notifications, and In-App messaging
- **Asynchronous Processing**: BullMQ-powered job queues with priority-based processing
- **Template Management**: Dynamic content with Handlebars templating engine
- **Hybrid Database**: PostgreSQL for structured data, MongoDB for event data
- **Idempotency**: Safe retry handling with Redis-backed idempotency keys
- **Observability**: Structured logging, metrics, and distributed tracing
- **Rate Limiting**: Per-user/IP rate limiting to prevent abuse
- **Scalability**: Horizontal scaling support with Redis clustering
- **Security**: JWT authentication, RBAC, and secure secrets management

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   API Gateway   │────│ Notification    │────│   BullMQ        │
│   (Express)     │    │   Service       │    │   Queues        │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │                       │                       │
    ┌─────────┐          ┌─────────────┐         ┌─────────────┐
    │ Redis   │          │ PostgreSQL  │         │  MongoDB    │
    │ Cache   │          │ Templates   │         │  Events     │
    └─────────┘          └─────────────┘         └─────────────┘
```

## 🛠️ Technology Stack

- **Runtime**: Node.js 18+ with TypeScript
- **Framework**: Express.js
- **Databases**: PostgreSQL (templates, audit logs) + MongoDB (events)
- **ORM**: Prisma (multi-database support)
- **Queue**: BullMQ with Redis
- **Cache**: Redis
- **Logging**: Pino (structured JSON logging)
- **Observability**: Prometheus metrics, OpenTelemetry tracing
- **Testing**: Jest
- **Deployment**: Docker + Docker Compose

## 📁 Project Structure

```
notification-service/
├── src/
│   ├── config/          # Configuration (database, Redis, etc.)
│   ├── controllers/     # HTTP request handlers
│   ├── middlewares/     # Auth, validation, error handling
│   ├── models/          # TypeScript interfaces and types
│   ├── queues/          # BullMQ job producers and workers
│   ├── repositories/    # Data access layer
│   ├── routes/          # API route definitions
│   ├── services/        # Business logic
│   ├── utils/           # Utility functions (logging, etc.)
│   └── index.ts         # Application entry point
├── tests/               # Unit and integration tests
├── prisma/              # Database schema and migrations
├── docker-compose.yml   # Development environment
├── Dockerfile           # Production container
└── package.json
```

## 🚦 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- PostgreSQL 15+
- MongoDB 6+
- Redis 7+

### 1. Clone and Install

```bash
git clone <repository-url>
cd notification-service
npm install
```

### 2. Environment Setup

```bash
cp .env.example .env
# Edit .env with your configuration
```

### 3. Start Services (Docker)

```bash
# Start all services (databases, Redis, app)
docker-compose up -d

# View logs
docker-compose logs -f notification-service
```

### 4. Manual Setup (Development)

```bash
# Start databases
docker-compose up -d postgres mongo redis

# Generate Prisma client
npm run prisma:generate

# Deploy database schema
npm run prisma:deploy

# Start development server
npm run dev
```

## 📡 API Endpoints

### Templates

```bash
# Create template
POST /api/v1/templates
Content-Type: application/json
Authorization: Bearer <token>

{
  "name": "welcome-email",
  "subject": "Welcome {{username}}!",
  "body": "Hello {{username}}, welcome to our platform!",
  "channel": "EMAIL",
  "variables": { "username": "string" }
}

# Get template
GET /api/v1/templates/:id

# Update template
PUT /api/v1/templates/:id

# Delete template
DELETE /api/v1/templates/:id

# List templates
GET /api/v1/templates
```

### Notifications

```bash
# Send notification
POST /api/v1/notifications
Content-Type: application/json
Authorization: Bearer <token>
Idempotency-Key: <uuid-v4>

{
  "templateId": "template-123",
  "channel": "EMAIL",
  "recipient": "user@example.com",
  "userId": "user-123",
  "priority": "HIGH",
  "metadata": { "campaignId": "campaign-456" }
}

# Get notification status
GET /api/v1/notifications/:id

# Get user notifications
GET /api/v1/notifications?userId=user-123
```

### Reports

```bash
# Get summary statistics
GET /api/v1/reports/summary

# Get channel-specific stats
GET /api/v1/reports/channel/EMAIL
```

### Health & Metrics

```bash
# Health check
GET /health

# Readiness check
GET /health/ready

# Liveness check
GET /health/live

# Prometheus metrics
GET /metrics
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `development` |
| `PORT` | Server port | `3000` |
| `POSTGRESQL_URL` | PostgreSQL connection | Required |
| `MONGODB_URL` | MongoDB connection | Required |
| `REDIS_URL` | Redis connection | Required |
| `JWT_SECRET` | JWT signing secret | Required |
| `LOG_LEVEL` | Logging level | `info` |

### Queue Configuration

```bash
QUEUE_CONCURRENCY=10        # Workers per queue
QUEUE_RETRY_ATTEMPTS=3      # Max retry attempts
QUEUE_RETRY_DELAY=5000      # Base retry delay (ms)
```

### Provider Configuration

```bash
# Email (choose one)
SENDGRID_API_KEY=your-key
MAILGUN_API_KEY=your-key
SMTP_HOST=smtp.gmail.com

# SMS
TWILIO_ACCOUNT_SID=your-sid
TWILIO_AUTH_TOKEN=your-token

# Push Notifications
FIREBASE_PROJECT_ID=your-project
FIREBASE_PRIVATE_KEY=your-key
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run integration tests
npm run test:integration

# Watch mode
npm run test:watch
```

## 📊 Monitoring

### Logs

Structured JSON logs with configurable levels:

```bash
# View logs in development
npm run dev

# Production logs
docker-compose logs -f notification-service
```

### Metrics

Prometheus metrics available at `/metrics`:

- `notification_requests_total` - Total API requests
- `notification_queue_size` - Current queue sizes
- `notification_processing_duration` - Processing time
- `notification_delivery_status` - Delivery success/failure rates

### Tracing

OpenTelemetry tracing for request lifecycle tracking:

```bash
# Start Jaeger (optional)
docker run -d -p 16686:16686 -p 14268:14268 jaegertracing/all-in-one:latest
```

## 🚀 Deployment

### Docker Production

```bash
# Build production image
docker build -t notification-service:latest .

# Run production container
docker run -d \
  -p 3000:3000 \
  -e NODE_ENV=production \
  -e POSTGRESQL_URL=your-url \
  -e MONGODB_URL=your-url \
  -e REDIS_URL=your-url \
  notification-service:latest
```

### Kubernetes

```bash
# Apply Kubernetes manifests
kubectl apply -f k8s/

# Check deployment
kubectl get pods -l app=notification-service
```

## 🔒 Security

- **Authentication**: JWT-based with configurable expiration
- **Authorization**: Role-based access control (RBAC)
- **Rate Limiting**: Configurable per-IP/user limits
- **Input Validation**: Request validation with Joi schemas
- **Security Headers**: Helmet.js for security headers
- **Secrets**: Environment-based secret management

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit changes: `git commit -am 'Add new feature'`
4. Push to branch: `git push origin feature/new-feature`
5. Submit a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [Link to docs]
- **Issues**: [GitHub Issues]
- **Discussions**: [GitHub Discussions]

---

Built with ❤️ for reliable, scalable notifications.
