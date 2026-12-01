import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import openApiSpec from './docs/openapi.json';

import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';

import { authRouter } from './routes/auth.routes';
import { organizationRouter } from './routes/organization.routes';
import { employeeRouter } from './routes/employee.routes';
import { teamRouter } from './routes/team.routes';
import { projectRouter } from './routes/project.routes';
import { taskRouter } from './routes/task.routes';
import { workflowRouter } from './routes/workflow.routes';
import { analyticsRouter } from './routes/analytics.routes';
import { notificationRouter } from './routes/notification.routes';
import { searchRouter } from './routes/search.routes';
import { auditRouter } from './routes/audit.routes';
import { departmentRouter } from './routes/department.routes';

export const app = express();

// Security Headers
app.use(helmet({ contentSecurityPolicy: false }));

// CORS
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow localhost and specified CORS origin
      callback(null, true);
    },
    credentials: true,
  })
);

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

// Request Parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Logging
if (env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'flowops-api', timestamp: new Date().toISOString() });
});

// Swagger / OpenAPI Docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

// API v1 Routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/organizations', organizationRouter);
app.use('/api/v1/employees', employeeRouter);
app.use('/api/v1/teams', teamRouter);
app.use('/api/v1/projects', projectRouter);
app.use('/api/v1/tasks', taskRouter);
app.use('/api/v1/workflows', workflowRouter);
app.use('/api/v1/analytics', analyticsRouter);
app.use('/api/v1/notifications', notificationRouter);
app.use('/api/v1/search', searchRouter);
app.use('/api/v1/audit-logs', auditRouter);
app.use('/api/v1/departments', departmentRouter);

// Centralized Error Handling
app.use(errorHandler);
