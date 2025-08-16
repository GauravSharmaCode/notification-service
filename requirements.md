# 📋 Finalized Notification Service Requirements (v2.0)

## 1\. Overview

The **Notification Service** is a standalone microservice responsible for managing and delivering notifications across multiple channels (Email, SMS, Push, In-App). It is designed to be highly reliable, scalable, and resilient, featuring asynchronous processing, multi-channel delivery, scheduling, and robust error handling using a hybrid database approach.

-----

## 2\. Objectives

  * Provide a reliable, fault-tolerant system for sending notifications.
  * Ensure **asynchronous processing** via a message queue to handle high throughput without blocking API clients.
  * Support **horizontal scalability** to meet growing demand.
  * Maintain comprehensive **audit logs** and **observability metrics** for compliance and operational insight.
  * Offer a clear, secure, and easy-to-use API for other services.

-----

## 3\. Technology Stack

  * **Runtime**: Node.js (Express.js or Fastify)
  * **Database**:
      * **SQL (PostgreSQL)**: Manages relational data like templates, audit logs, and aggregated reporting data.
      * **NoSQL (MongoDB)**: Stores high-volume, transactional data like raw notification events and their delivery states.
  * **ORM**: Prisma (for its multi-database support)
  * **Queue System**: BullMQ (backed by Redis) for job queuing, scheduling, and delayed retries.
  * **Cache**: Redis (for idempotency key tracking, rate limiting, and caching).
  * **Secrets Management**: HashiCorp Vault / AWS Secrets Manager / Doppler (for securely storing third-party API keys).
  * **Observability**:
      * **Logging**: A structured logger like Pino.
      * **Metrics**: Prometheus-compatible endpoint.
      * **Tracing**: OpenTelemetry.

-----

## 4\. Core Features

### 4.1. Notification Template Management

  * Create, update, and delete notification templates via API.
  * Support a powerful templating engine like **Handlebars** for dynamic content, including placeholders (`{{username}}`), conditionals, and loops.
  * Store templates in the SQL database.

### 4.2. Delivery Channels

  * **Email**: SMTP or external providers (e.g., SendGrid, Mailgun).
  * **SMS**: SMS gateways (e.g., Twilio).
  * **Push Notifications**: Mobile push services (e.g., Firebase Cloud Messaging).
  * **In-App**: Decoupled delivery via a Redis Pub/Sub mechanism to which a dedicated WebSocket service can subscribe.

### 4.3. Queuing, Scheduling & Retries

  * All notification jobs are processed asynchronously via BullMQ.
  * Utilize **dedicated queues per channel and priority** (e.g., `email-high-priority`, `sms-transactional`, `push-marketing`) to prevent low-priority bulk jobs from delaying critical notifications.
  * Support automatic retries for failed jobs with **exponential backoff**.
  * Allow scheduling notifications for future delivery.

### 4.4. Persistence

  * **SQL (PostgreSQL)**:
      * Notification templates.
      * Audit logs for sent/failed notifications (for compliance).
      * Aggregated data for reporting dashboards.
  * **NoSQL (MongoDB)**:
      * Raw notification events and their payloads.
      * Real-time status tracking for each notification (`pending`, `processing`, `sent`, `failed`, `delivered`).

### 4.5. Observability

  * **Structured Logging**: All logs are in JSON format for easy parsing and analysis.
  * **Metrics**: Expose a `/metrics` endpoint with key performance indicators (KPIs) for Prometheus, including queue lengths, job completion/failure rates per channel, and processing latency.
  * **Distributed Tracing**: Implement OpenTelemetry to trace a request's lifecycle from the initial API call to final delivery, enabling easier debugging of distributed workflows.

### 4.6. Security & Reliability

  * **Authentication**: Secure internal APIs using JWT-based authentication.
  * **Authorization**: Implement Role-Based Access Control (RBAC) to distinguish between admin users and system services.
  * **Secrets Management**: Securely fetch third-party API keys and credentials from a dedicated secrets manager at runtime.
  * **Idempotency**: The `POST /notifications` endpoint supports an `Idempotency-Key` header to safely prevent duplicate notification processing on client retries.
  * **Rate Limiting**: Implement rate limiting per user, IP, or API key to prevent abuse and control costs.

-----

## 5\. Folder Structure

```
notification-service/
│── src/
│ ├── config/       # Config files (DB, Redis, etc.)
│ ├── models/       # Prisma models (SQL + Mongo schemas)
│ ├── repositories/ # Data access layer
│ ├── services/     # Business logic
│ ├── queues/       # BullMQ job producers and consumers (workers)
│ ├── controllers/  # API route handlers
│ ├── routes/       # API route definitions
│ ├── middlewares/  # Auth, validation, error handling, idempotency
│ ├── utils/        # Helpers (logging, formatters)
│ └── index.ts      # App entry point
│
├── tests/          # Unit and integration tests
├── prisma/         # Prisma schema files
├── package.json
└── README.md
```

-----

## 6\. APIs

### 6.1. Template APIs (SQL)

  * `POST /templates` → Create a new template.
  * `GET /templates/:id` → Get template details.
  * `PUT /templates/:id` → Update a template.
  * `DELETE /templates/:id` → Delete a template.

### 6.2. Notification APIs (Mongo + Queue)

  * `POST /notifications` → Send a notification. Adds the job to the appropriate queue.
      * **Header**: `Idempotency-Key: <unique-uuid-v4>` (Required for safety).
  * `GET /notifications/:id` → Get a notification's status from MongoDB.
  * `GET /notifications?userId=xyz` → Get all notifications for a specific user.

### 6.3. Reporting & Observability APIs (SQL)

  * `GET /reports/summary` → Get an aggregate summary (total sent, failed, etc.).
  * `GET /reports/channel/:channel` → Get stats for a specific channel.
  * `GET /metrics` → Expose metrics in Prometheus format.

-----

## 7\. High-Level Workflow

1.  An upstream service sends a `POST /notifications` request with an `Idempotency-Key` header.
2.  The API middleware checks Redis for the `Idempotency-Key`. If found, it returns the cached response.
3.  The service stores the raw notification event in **MongoDB** with a `pending` status.
4.  A job is added to the appropriate **BullMQ priority queue** (e.g., `sms-high-priority`).
5.  A dedicated worker picks up the job from the queue. The MongoDB status is updated to `processing`.
6.  The worker fetches the template from the SQL DB, renders the content, and sends the notification via the external provider (e.g., Twilio).
7.  The final delivery status (`sent` or `failed`) is updated in **MongoDB**.
8.  An audit log entry is created in the **PostgreSQL** database for long-term reporting.
9.  If the delivery failed, the job is automatically re-queued according to the exponential backoff strategy.

-----

## 8\. Testing Strategy

  * **Unit Tests**: Use a framework like Jest to test individual functions and services in isolation.
  * **Integration Tests**: Test the flow between the API, services, and queues. External provider APIs (SendGrid, Twilio) will be mocked to avoid actual deliveries and costs during testing.
  * **End-to-End (E2E) Tests**: A small suite of tests to verify the entire workflow in a staging-like environment.