# Credit Jambo Admin Backend

Node.js/TypeScript API server for Credit Jambo admin dashboard. This backend provides comprehensive administrative controls for managing users, savings accounts, transactions, and system operations.

## 🚀 Quick Start

### With Docker (Recommended)
```bash
cp .env.example .env
docker-compose up --build
```

### Local Development
```bash
pnpm install
pnpm exec prisma migrate dev
pnpm dev
```

## 🌐 Access Points

| Service | URL | Description |
|---------|-----|-------------|
| API Server | http://localhost:5000 | Admin API endpoints |
| API Documentation | http://localhost:5000/api-docs | Swagger UI |
| Health Check | http://localhost:5000/health | Service status |

## ⚙️ Environment Configuration

```env
# Database
DATABASE_URL="postgresql://saving_manager:Test@2025@localhost:5432/saving"

# JWT Configuration
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_REFRESH_SECRET="your-super-secret-refresh-jwt-key-change-this-in-production"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Server
PORT=5000
NODE_ENV="development"

# Admin Registration
ADMIN_REGISTRATION_SECRET="super-secret-admin-key-2025"

# Redis
REDIS_HOST="localhost"
REDIS_PORT=6379

# MinIO File Storage
MINIO_ENDPOINT="localhost"
MINIO_PORT=9000
MINIO_ACCESS_KEY="minioadmin"
MINIO_SECRET_KEY="minioadmin"
MINIO_BUCKET="credit-jambo"
```

## 📚 Admin API Endpoints

### Admin Authentication (`/api/v1/auth`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/login` | Admin login | ❌ |
| POST | `/refresh-token` | Refresh access token | ❌ |
| POST | `/forgot-password` | Request password reset | ❌ |
| POST | `/reset-password` | Reset password with token | ❌ |
| POST | `/logout` | Admin logout | ✅ |
| GET | `/profile` | Get admin profile | ✅ |
| POST | `/change-password` | Change admin password | ✅ |
| POST | `/change-email` | Change admin email | ✅ |

### User Management (`/api/v1/users`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | List all users | ✅ (Admin) |
| GET | `/:id` | Get user details | ✅ (Admin) |
| POST | `/` | Create new user | ✅ (Admin) |
| PUT | `/:id` | Update user | ✅ (Admin) |
| DELETE | `/:id` | Deactivate user | ✅ (Admin) |
| POST | `/:id/activate` | Activate user | ✅ (Admin) |
| POST | `/:id/reset-password` | Reset user password | ✅ (Admin) |

### Savings Management (`/api/v1/savings`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/transactions` | List all transactions | ✅ (Admin) |
| GET | `/transactions/:id` | Get transaction details | ✅ (Admin) |
| POST | `/deposit` | Process deposit | ✅ (Admin) |
| POST | `/withdrawal` | Process withdrawal | ✅ (Admin) |
| POST | `/transactions/:id/reverse` | Reverse transaction | ✅ (Admin) |

### Admin Management (`/api/v1/admin`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | List admin users | ✅ (Admin) |
| POST | `/register` | Register new admin | ✅ (Admin) |
| PUT | `/:id` | Update admin | ✅ (Admin) |
| DELETE | `/:id` | Remove admin | ✅ (Admin) |

### Security & Audit (`/api/v1/security`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/audit-logs` | Get audit logs | ✅ (Admin) |
| GET | `/audit-logs/:userId` | Get user audit logs | ✅ (Admin) |
| POST | `/security-alert` | Create security alert | ✅ (Admin) |

### Notifications Management (`/api/v1/notifications`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | List all notifications | ✅ (Admin) |
| GET | `/:id` | Get notification details | ✅ (Admin) |
| POST | `/` | Create notification | ✅ (Admin) |
| PUT | `/:id/read` | Mark as read | ✅ (Admin) |
| DELETE | `/:id` | Delete notification | ✅ (Admin) |

### Contact Support Management (`/api/v1/contact`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/` | List all contact requests | ✅ (Admin) |
| GET | `/:id` | Get contact details | ✅ (Admin) |
| PUT | `/:id/status` | Update contact status | ✅ (Admin) |
| POST | `/:id/reply` | Reply to contact | ✅ (Admin) |

## 🔐 Authentication & Authorization

### Admin Roles
- **ADMIN**: Administrative users with management privileges

### Security Features
- JWT authentication with refresh tokens
- Admin device verification and tracking
- Session management with Redis
- Comprehensive audit logging
- Rate limiting and security headers

### Advanced Features

#### Session Management
- **Redis-based Sessions**: All admin sessions are stored in Redis for fast access and management
- **Multi-device Support**: Admins can have multiple active sessions across different devices
- **Session Tracking**: Track session creation, last activity, and expiration
- **Remote Session Control**: Admins can view and revoke sessions from any device
- **Automatic Cleanup**: Expired sessions are automatically removed from Redis
- **Security Monitoring**: All session activities are logged for audit purposes

#### Notification Queue System
- **Background Processing**: Notifications are processed asynchronously using a queue system
- **Reliable Delivery**: Queue ensures notifications are not lost even during system restarts
- **Batch Processing**: Multiple notifications can be processed efficiently in batches
- **Retry Mechanism**: Failed notifications are automatically retried with exponential backoff
- **Priority Handling**: Critical notifications (security alerts, transaction alerts) get higher priority
- **Email Integration**: Queue handles email notifications with SMTP fallback and OTP logging


## 🗄️ Database Schema

### Core Models
- **User**: Client user accounts managed by admins
- **Account**: Client savings accounts
- **Transaction**: All deposit/withdrawal/reversal records
- **Device**: Admin and client device tracking
- **Session**: Admin login sessions with Redis storage
- **AuditLog**: Complete system audit trail
- **Contact**: Customer support requests
- **Notification**: System notifications with queue processing
- **OtpCode**: OTP codes for verification (logged when SMTP fails)

## 🛠️ Development Commands

```bash
# Development
pnpm dev                    # Start development server
pnpm build                  # Build for production
pnpm start                  # Start production server

# Database
pnpm exec prisma migrate dev      # Run migrations
pnpm exec prisma generate         # Generate Prisma client
pnpm exec prisma studio          # Open Prisma Studio

# Documentation
pnpm swagger               # Generate Swagger docs
```

## 🐳 Docker Services

| Service | Image | Ports | Purpose |
|---------|-------|-------|---------|
| postgres | postgres:15-alpine | 5432 | Primary database |
| redis | redis:7-alpine | 6379 | Session cache |
| minio | minio/minio:latest | 9000, 9001 | File storage |
| mailhog | mailhog/mailhog:latest | 1025, 8025 | Email testing |
| backend | Custom build | 5000 | API server |

## 🔧 Troubleshooting

**Database Issues**
```bash
docker-compose down -v
docker-compose up postgres --build
```

**View Logs**
```bash
docker-compose logs backend
```

**Reset Services**
```bash
docker-compose down
docker-compose up --build
```

## 🚀 Production Deployment

### Environment Variables
```env
NODE_ENV="production"
DATABASE_URL="postgresql://user:pass@prod-db:5432/saving"
REDIS_HOST="prod-redis-host"
MINIO_ENDPOINT="s3.amazonaws.com"
MINIO_USE_SSL=true
```

### Security Considerations
1. Change all default secrets and passwords
2. Use managed database and Redis services
3. Configure production SMTP and file storage
4. Enable HTTPS with proper certificates
5. Set up monitoring and logging
6. Secure admin registration process
7. Regular audit log backups

## 📝 API Documentation

Complete API documentation available at `/api-docs` with:
- Request/response schemas
- Authentication requirements
- Example requests and responses
- Error codes and messages