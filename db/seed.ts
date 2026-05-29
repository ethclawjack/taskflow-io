import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL || 'postgresql://localhost:5432/taskflow_io';
const client = postgres(connectionString);
const db = drizzle(client, { schema });

async function seed() {
  console.log('🌱 Seeding database...');

  // Clear existing data in order
  await client`DELETE FROM comments`;
  await client`DELETE FROM project_members`;
  await client`DELETE FROM tasks`;
  await client`DELETE FROM projects`;
  await client`DELETE FROM users`;
  await client`DELETE FROM docs`;

  // ---- USERS ----
  const usersData = [
    { id: 'user_alex', name: 'Alex Chen', email: 'alex@taskflow.io', role: 'admin', status: 'active', avatarUrl: null, invitedAt: null },
    { id: 'user_maya', name: 'Maya Rodriguez', email: 'maya@taskflow.io', role: 'member', status: 'active', avatarUrl: null, invitedAt: null },
    { id: 'user_jordan', name: 'Jordan Kim', email: 'jordan@taskflow.io', role: 'member', status: 'active', avatarUrl: null, invitedAt: null },
    { id: 'user_sam', name: 'Sam Patel', email: 'sam@taskflow.io', role: 'member', status: 'active', avatarUrl: null, invitedAt: null },
    { id: 'user_riley', name: 'Riley Thompson', email: 'riley@taskflow.io', role: 'viewer', status: 'active', avatarUrl: null, invitedAt: null },
    { id: 'user_casey', name: 'Casey Williams', email: 'casey@taskflow.io', role: 'member', status: 'invited', avatarUrl: null, invitedAt: new Date() },
  ];

  await db.insert(schema.users).values(usersData);
  console.log(`  ✓ ${usersData.length} users`);

  // ---- PROJECTS ----
  const now = new Date();
  const projectsData = [
    {
      id: 'proj_website',
      name: 'Website Redesign',
      description: 'Complete overhaul of the marketing site with new brand identity, improved performance, and modern design system.',
      status: 'active',
      color: '#7C3AED',
      ownerId: 'user_alex',
    },
    {
      id: 'proj_mobile',
      name: 'Mobile App v2',
      description: 'Next-generation mobile application with offline support, push notifications, and redesigned UX.',
      status: 'active',
      color: '#0EA5E9',
      ownerId: 'user_maya',
    },
    {
      id: 'proj_api',
      name: 'API Infrastructure',
      description: 'Modernize the backend API with improved rate limiting, caching layer, and GraphQL support.',
      status: 'on_hold',
      color: '#10B981',
      ownerId: 'user_jordan',
    },
  ];

  await db.insert(schema.projects).values(projectsData);
  console.log(`  ✓ ${projectsData.length} projects`);

  // ---- PROJECT MEMBERS ----
  const membersData = [
    { projectId: 'proj_website', userId: 'user_alex', role: 'owner' },
    { projectId: 'proj_website', userId: 'user_maya', role: 'member' },
    { projectId: 'proj_website', userId: 'user_riley', role: 'viewer' },
    { projectId: 'proj_mobile', userId: 'user_maya', role: 'owner' },
    { projectId: 'proj_mobile', userId: 'user_jordan', role: 'member' },
    { projectId: 'proj_mobile', userId: 'user_sam', role: 'member' },
    { projectId: 'proj_api', userId: 'user_jordan', role: 'owner' },
    { projectId: 'proj_api', userId: 'user_sam', role: 'member' },
    { projectId: 'proj_api', userId: 'user_alex', role: 'member' },
  ];

  await db.insert(schema.projectMembers).values(membersData);
  console.log(`  ✓ ${membersData.length} project members`);

  // ---- TASKS ----
  const tasksData = [
    // Website Redesign tasks
    {
      id: 'task_001',
      title: 'Design new homepage hero section',
      description: 'Create mockups for the hero with animated gradient background and clear value proposition.',
      status: 'done',
      priority: 'high',
      projectId: 'proj_website',
      assigneeId: 'user_maya',
      dueDate: '2026-05-15',
      tags: ['design', 'hero'],
    },
    {
      id: 'task_002',
      title: 'Implement responsive navigation',
      description: 'Build mobile-first navigation with hamburger menu and smooth transitions.',
      status: 'done',
      priority: 'high',
      projectId: 'proj_website',
      assigneeId: 'user_alex',
      dueDate: '2026-05-20',
      tags: ['frontend', 'responsive'],
    },
    {
      id: 'task_003',
      title: 'Set up design system tokens',
      description: 'Define color palette, typography scale, spacing system, and component variants in Tailwind config.',
      status: 'in_progress',
      priority: 'high',
      projectId: 'proj_website',
      assigneeId: 'user_maya',
      dueDate: '2026-06-01',
      tags: ['design-system', 'tailwind'],
    },
    {
      id: 'task_004',
      title: 'Write SEO meta tags and sitemap',
      description: 'Add proper Open Graph tags, Twitter cards, canonical URLs, and generate XML sitemap.',
      status: 'todo',
      priority: 'medium',
      projectId: 'proj_website',
      assigneeId: 'user_alex',
      dueDate: '2026-06-10',
      tags: ['seo'],
    },
    {
      id: 'task_005',
      title: 'Performance audit and optimization',
      description: 'Run Lighthouse audit, fix Core Web Vitals issues, optimize images, and implement lazy loading.',
      status: 'todo',
      priority: 'medium',
      projectId: 'proj_website',
      assigneeId: null,
      dueDate: '2026-06-15',
      tags: ['performance'],
    },
    {
      id: 'task_006',
      title: 'Build pricing page component',
      description: 'Create interactive pricing table with toggle for monthly/annual billing.',
      status: 'in_review',
      priority: 'medium',
      projectId: 'proj_website',
      assigneeId: 'user_maya',
      dueDate: '2026-05-28',
      tags: ['frontend', 'pricing'],
    },
    {
      id: 'task_007',
      title: 'Migrate blog to new CMS',
      description: 'Move existing blog posts from WordPress to headless CMS. Update all image references.',
      status: 'blocked',
      priority: 'low',
      projectId: 'proj_website',
      assigneeId: 'user_riley',
      dueDate: '2026-06-20',
      tags: ['content', 'cms'],
    },
    // Mobile App v2 tasks
    {
      id: 'task_008',
      title: 'Implement offline data sync',
      description: 'Use SQLite + background sync to allow full app functionality without internet connection.',
      status: 'in_progress',
      priority: 'urgent',
      projectId: 'proj_mobile',
      assigneeId: 'user_jordan',
      dueDate: '2026-06-05',
      tags: ['offline', 'sync', 'sqlite'],
    },
    {
      id: 'task_009',
      title: 'Push notification integration',
      description: 'Integrate Firebase Cloud Messaging for iOS and Android push notifications.',
      status: 'todo',
      priority: 'high',
      projectId: 'proj_mobile',
      assigneeId: 'user_sam',
      dueDate: '2026-06-12',
      tags: ['notifications', 'firebase'],
    },
    {
      id: 'task_010',
      title: 'Redesign task detail screen',
      description: 'New layout with collapsible sections, inline editing, and swipe actions.',
      status: 'in_review',
      priority: 'high',
      projectId: 'proj_mobile',
      assigneeId: 'user_maya',
      dueDate: '2026-05-30',
      tags: ['ui', 'tasks'],
    },
    {
      id: 'task_011',
      title: 'App store screenshot generation',
      description: 'Create 6.7", 6.1", and 5.5" screenshots for App Store and Google Play.',
      status: 'todo',
      priority: 'low',
      projectId: 'proj_mobile',
      assigneeId: 'user_maya',
      dueDate: '2026-07-01',
      tags: ['marketing', 'app-store'],
    },
    {
      id: 'task_012',
      title: 'Implement biometric authentication',
      description: 'Face ID / fingerprint login using device biometrics as fallback to PIN.',
      status: 'done',
      priority: 'high',
      projectId: 'proj_mobile',
      assigneeId: 'user_jordan',
      dueDate: '2026-05-10',
      tags: ['auth', 'security'],
    },
    {
      id: 'task_013',
      title: 'Dark mode support',
      description: 'Implement system-aware dark mode with manual override in settings.',
      status: 'in_progress',
      priority: 'medium',
      projectId: 'proj_mobile',
      assigneeId: 'user_sam',
      dueDate: '2026-06-08',
      tags: ['ui', 'dark-mode'],
    },
    {
      id: 'task_014',
      title: 'Fix crash on Android 13 rotation',
      description: 'Activity recreates on rotation and loses state. Needs ViewModel fix.',
      status: 'blocked',
      priority: 'urgent',
      projectId: 'proj_mobile',
      assigneeId: 'user_jordan',
      dueDate: '2026-05-29',
      tags: ['bug', 'android'],
    },
    // API Infrastructure tasks
    {
      id: 'task_015',
      title: 'Implement Redis caching layer',
      description: 'Add Redis for caching frequently accessed endpoints. Target 90% cache hit rate.',
      status: 'todo',
      priority: 'high',
      projectId: 'proj_api',
      assigneeId: 'user_jordan',
      dueDate: '2026-07-15',
      tags: ['redis', 'caching', 'performance'],
    },
    {
      id: 'task_016',
      title: 'GraphQL schema design',
      description: 'Design unified GraphQL schema covering projects, tasks, users, and comments.',
      status: 'todo',
      priority: 'medium',
      projectId: 'proj_api',
      assigneeId: 'user_sam',
      dueDate: '2026-07-20',
      tags: ['graphql', 'schema'],
    },
    {
      id: 'task_017',
      title: 'Rate limiting middleware',
      description: 'Implement per-user and per-IP rate limiting with configurable windows.',
      status: 'in_progress',
      priority: 'high',
      projectId: 'proj_api',
      assigneeId: 'user_alex',
      dueDate: '2026-06-30',
      tags: ['security', 'middleware'],
    },
    {
      id: 'task_018',
      title: 'API versioning strategy',
      description: 'Define v2 API path structure and deprecation policy for v1.',
      status: 'todo',
      priority: 'medium',
      projectId: 'proj_api',
      assigneeId: null,
      dueDate: '2026-07-25',
      tags: ['architecture', 'versioning'],
    },
    {
      id: 'task_019',
      title: 'Webhook delivery system',
      description: 'Build reliable webhook delivery with retries, dead letter queue, and delivery logs.',
      status: 'todo',
      priority: 'medium',
      projectId: 'proj_api',
      assigneeId: 'user_jordan',
      dueDate: '2026-08-01',
      tags: ['webhooks', 'async'],
    },
    {
      id: 'task_020',
      title: 'OpenAPI spec documentation',
      description: 'Auto-generate OpenAPI 3.1 spec from route definitions and publish to docs site.',
      status: 'done',
      priority: 'low',
      projectId: 'proj_api',
      assigneeId: 'user_sam',
      dueDate: '2026-05-25',
      tags: ['docs', 'openapi'],
    },
    {
      id: 'task_021',
      title: 'Database query optimization',
      description: 'Add missing indexes, rewrite N+1 queries, and implement query result caching.',
      status: 'in_review',
      priority: 'urgent',
      projectId: 'proj_api',
      assigneeId: 'user_alex',
      dueDate: '2026-06-15',
      tags: ['database', 'performance'],
    },
  ];

  await db.insert(schema.tasks).values(tasksData);
  console.log(`  ✓ ${tasksData.length} tasks`);

  // ---- COMMENTS ----
  const commentsData = [
    {
      id: 'cmt_001',
      taskId: 'task_001',
      userId: 'user_alex',
      content: 'The hero looks great! Just need to adjust the CTA button contrast ratio for accessibility.',
    },
    {
      id: 'cmt_002',
      taskId: 'task_001',
      userId: 'user_maya',
      content: 'Updated the contrast. WCAG AA compliant now. Ready for final review.',
    },
    {
      id: 'cmt_003',
      taskId: 'task_003',
      userId: 'user_alex',
      content: 'Let\'s make sure we align with the brand guidelines doc from marketing before finalizing tokens.',
    },
    {
      id: 'cmt_004',
      taskId: 'task_006',
      userId: 'user_riley',
      content: 'The annual toggle animation feels a bit slow. Can we speed it up to 150ms?',
    },
    {
      id: 'cmt_005',
      taskId: 'task_006',
      userId: 'user_maya',
      content: 'Done — reduced to 150ms with ease-out curve. Feels much snappier.',
    },
    {
      id: 'cmt_006',
      taskId: 'task_007',
      userId: 'user_alex',
      content: 'Blocked on CMS API credentials from the vendor. Following up with them today.',
    },
    {
      id: 'cmt_007',
      taskId: 'task_008',
      userId: 'user_maya',
      content: 'Have you looked at WatermelonDB? It handles conflict resolution really well.',
    },
    {
      id: 'cmt_008',
      taskId: 'task_008',
      userId: 'user_jordan',
      content: 'Yes, we\'re going with WatermelonDB. The sync protocol is solid. ETA end of week.',
    },
    {
      id: 'cmt_009',
      taskId: 'task_014',
      userId: 'user_sam',
      content: 'Reproduced on Pixel 7 with Android 13. Happens every time on landscape rotation.',
    },
    {
      id: 'cmt_010',
      taskId: 'task_014',
      userId: 'user_jordan',
      content: 'Root cause found: we\'re not saving state in onSaveInstanceState. Fix in progress.',
    },
    {
      id: 'cmt_011',
      taskId: 'task_017',
      userId: 'user_jordan',
      content: 'Recommend using a sliding window algorithm rather than fixed window to avoid burst abuse.',
    },
    {
      id: 'cmt_012',
      taskId: 'task_021',
      userId: 'user_jordan',
      content: 'Found 3 critical N+1 queries in the projects endpoint. This is causing the slow response times.',
    },
  ];

  await db.insert(schema.comments).values(commentsData);
  console.log(`  ✓ ${commentsData.length} comments`);

  // ---- DOCS ----
  const docsData = [
    // Getting Started
    {
      id: 'doc_welcome',
      title: 'Welcome to TaskFlow',
      slug: 'welcome',
      category: 'getting-started',
      order: 1,
      excerpt: 'TaskFlow is a modern project management platform designed for engineering teams.',
      content: `# Welcome to TaskFlow

TaskFlow is a modern project management platform built for engineering teams who want clarity, speed, and simplicity. Whether you're tracking a product launch, coordinating a sprint, or managing long-running infrastructure work, TaskFlow keeps everyone aligned.

## What you can do with TaskFlow

- **Projects** — Organize work into projects with custom colors, descriptions, and team members
- **Tasks** — Create tasks with priorities, due dates, assignees, and tags. Track status from todo through done.
- **Team** — Invite colleagues, assign roles (admin, member, viewer), and see who's working on what
- **Docs** — Browse this documentation center for guides, API references, and tips
- **Search** — Find anything across projects, tasks, and people instantly

## Ziggie Integration

TaskFlow is the canonical demo application for **Ziggie** — an AI agent SDK that lets you control your app through natural language. Once bootstrapped, Ziggie can:

- Create and update projects and tasks
- Manage team members
- Pull dashboard stats
- Search documentation

See the [Ziggie Integration Guide](/docs/ziggie-integration-guide) to get started.

## Getting Help

- Browse the docs below
- Check the [FAQ](/docs/common-questions)
- Visit the [API Reference](/docs/rest-api-overview) for programmatic access`,
    },
    {
      id: 'doc_quickstart',
      title: 'Quick Start Guide',
      slug: 'quick-start',
      category: 'getting-started',
      order: 2,
      excerpt: 'Get up and running with TaskFlow in under 5 minutes.',
      content: `# Quick Start Guide

Get TaskFlow running locally in under 5 minutes.

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

## Installation

\`\`\`bash
# Clone the repository
git clone https://github.com/ethclawjack/taskflow-io
cd taskflow-io

# Install dependencies
npm install

# Copy environment file
cp .env.example .env.local
\`\`\`

## Database Setup

\`\`\`bash
# Create the database
createdb taskflow_io

# Run migrations
npm run migrate

# Seed with sample data
npm run seed
\`\`\`

## Start the App

\`\`\`bash
npm run dev
\`\`\`

Open [http://localhost:3000](http://localhost:3000). You should see the dashboard with seeded projects and tasks.

## Bootstrap Ziggie

\`\`\`bash
npx @ziggie/analyzer init .
\`\`\`

Ziggie will discover all API endpoints from \`ziggie.config.js\` and be ready to assist.

## Next Steps

- [Key Concepts](/docs/key-concepts) — understand the data model
- [Managing Projects](/docs/managing-projects) — create your first project
- [Ziggie Integration Guide](/docs/ziggie-integration-guide) — connect the AI agent`,
    },
    {
      id: 'doc_concepts',
      title: 'Key Concepts',
      slug: 'key-concepts',
      category: 'getting-started',
      order: 3,
      excerpt: 'Understand the TaskFlow data model: projects, tasks, users, and roles.',
      content: `# Key Concepts

Understanding TaskFlow's data model helps you use it effectively.

## Projects

A **project** is the top-level container for related work. Projects have:
- A name and optional description
- A status: \`active\`, \`archived\`, or \`on_hold\`
- A color (used in the UI for quick identification)
- An owner (a user with admin rights over the project)
- Members with roles

## Tasks

**Tasks** live inside projects and represent individual units of work.

### Task Status

| Status | Meaning |
|--------|---------|
| \`todo\` | Not started |
| \`in_progress\` | Actively being worked on |
| \`in_review\` | Awaiting code review or approval |
| \`done\` | Completed |
| \`blocked\` | Cannot proceed due to a dependency |

### Task Priority

| Priority | Urgency |
|----------|---------|
| \`low\` | Nice to have |
| \`medium\` | Standard priority |
| \`high\` | Important, needs attention soon |
| \`urgent\` | Drop everything |

## Users and Roles

Users have a platform-wide **role**:

- **admin** — Full access to all projects and settings
- **member** — Can create and edit tasks in their assigned projects
- **viewer** — Read-only access

Users also have a **status**:
- \`active\` — Normal access
- \`invited\` — Invitation sent, not yet accepted
- \`suspended\` — Access revoked

## Comments

Comments belong to tasks. Any active user can comment on tasks they have access to.

## Relationships

\`\`\`
User
 ├── owns Projects
 ├── is member of Projects (via ProjectMembers)
 ├── is assigned Tasks
 └── writes Comments

Project
 ├── has many Tasks
 └── has many Members

Task
 └── has many Comments
\`\`\``,
    },
    // User Guide
    {
      id: 'doc_projects',
      title: 'Managing Projects',
      slug: 'managing-projects',
      category: 'user-guide',
      order: 1,
      excerpt: 'Create, organize, and archive projects to keep your team focused.',
      content: `# Managing Projects

Projects are the foundation of TaskFlow. Here's everything you need to know.

## Creating a Project

Via the API:

\`\`\`bash
curl -X POST http://localhost:3000/api/projects \\
  -H "Content-Type: application/json" \\
  -d '{"name": "Q3 Launch", "description": "Summer product launch campaign", "color": "#F59E0B"}'
\`\`\`

Required fields: \`name\`
Optional: \`description\`, \`color\`, \`ownerId\`

## Project Statuses

- **active** — The project is currently in progress
- **on_hold** — Temporarily paused (tasks preserved)
- **archived** — Completed or abandoned. Hidden from main views but not deleted.

## Adding Members

Project membership is managed through the \`project_members\` table. Each member has a role within the project (owner, member, or viewer) that can differ from their platform-wide role.

## Viewing Projects

\`\`\`bash
# All projects with stats
GET /api/projects

# Single project with members and task summary
GET /api/projects/:id
\`\`\`

## Deleting Projects

Deleting a project cascades and permanently removes all tasks and comments. This cannot be undone.

\`\`\`bash
DELETE /api/projects/:id
\`\`\`

## Tips

- Use colors to visually distinguish projects at a glance
- Archive completed projects instead of deleting them to preserve history
- Set a clear owner for accountability`,
    },
    {
      id: 'doc_tasks',
      title: 'Working with Tasks',
      slug: 'working-with-tasks',
      category: 'user-guide',
      order: 2,
      excerpt: 'Create tasks, set priorities, track status, and collaborate with comments.',
      content: `# Working with Tasks

Tasks are where the actual work gets tracked. Here's a complete guide.

## Creating Tasks

\`\`\`bash
curl -X POST http://localhost:3000/api/tasks \\
  -H "Content-Type: application/json" \\
  -d '{
    "title": "Fix login bug on mobile",
    "projectId": "proj_mobile",
    "priority": "urgent",
    "assigneeId": "user_jordan",
    "dueDate": "2026-06-01",
    "tags": ["bug", "mobile", "auth"]
  }'
\`\`\`

## Filtering Tasks

The \`GET /api/tasks\` endpoint supports powerful filters:

\`\`\`bash
# All tasks in a project
GET /api/tasks?projectId=proj_mobile

# All in-progress tasks assigned to a user
GET /api/tasks?assigneeId=user_jordan&status=in_progress

# All urgent tasks
GET /api/tasks?priority=urgent
\`\`\`

## Updating Task Status

Move tasks through the workflow:

\`\`\`bash
curl -X PATCH http://localhost:3000/api/tasks/task_008 \\
  -H "Content-Type: application/json" \\
  -d '{"status": "in_review"}'
\`\`\`

## Using Tags

Tags are free-form strings for cross-cutting concerns:

\`\`\`json
{"tags": ["bug", "regression", "p0"]}
\`\`\`

Tags can be used with the search endpoint to find related work.

## Task Lifecycle

\`\`\`
todo → in_progress → in_review → done
              ↓
           blocked
\`\`\`

Tasks can move freely between any states — there's no enforced workflow.

## Comments

Add context and updates via comments:

\`\`\`bash
POST /api/tasks/:id/comments
{"content": "Found root cause — null pointer in auth middleware"}
\`\`\``,
    },
    {
      id: 'doc_team',
      title: 'Team Collaboration',
      slug: 'team-collaboration',
      category: 'user-guide',
      order: 3,
      excerpt: 'Invite team members, assign roles, and manage access.',
      content: `# Team Collaboration

TaskFlow is built for teams. Here's how to manage people and access.

## Inviting Users

\`\`\`bash
curl -X POST http://localhost:3000/api/users \\
  -H "Content-Type: application/json" \\
  -d '{"name": "Jamie Lee", "email": "jamie@company.com", "role": "member"}'
\`\`\`

Invited users get status \`invited\` until they accept. You can track pending invitations via the users list.

## User Roles

| Role | Capabilities |
|------|-------------|
| admin | Create/delete projects, manage all users, access all data |
| member | Create/edit tasks in assigned projects, comment |
| viewer | Read-only access, no edits |

## Changing Roles

\`\`\`bash
PATCH /api/users/:id
{"role": "admin"}
\`\`\`

## Suspending Users

When someone leaves the team:

\`\`\`bash
PATCH /api/users/:id
{"status": "suspended"}
\`\`\`

Suspended users cannot log in but their historical data is preserved.

## Team Overview

The \`/api/team\` endpoint gives a high-level view:
- Task counts per person (total, in_progress, done)
- Project memberships
- Role and status

## Best Practices

- Assign tasks to specific people for clear accountability
- Use the viewer role for stakeholders who need read access
- Review the team endpoint regularly to spot workload imbalances`,
    },
    // API Reference
    {
      id: 'doc_api_overview',
      title: 'REST API Overview',
      slug: 'rest-api-overview',
      category: 'api-reference',
      order: 1,
      excerpt: 'TaskFlow exposes a complete REST API for all operations.',
      content: `# REST API Overview

TaskFlow exposes a complete REST API under \`/api/\`. All endpoints return JSON.

## Base URL

\`\`\`
http://localhost:3000/api
\`\`\`

## Response Format

Successful responses return data directly:

\`\`\`json
[{"id": "proj_001", "name": "Website Redesign", ...}]
\`\`\`

Errors return a JSON object with an \`error\` field:

\`\`\`json
{"error": "Project not found"}
\`\`\`

## HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad request (validation error) |
| 404 | Resource not found |
| 500 | Internal server error |

## Endpoints Summary

| Resource | Methods | Path |
|----------|---------|------|
| Projects | GET, POST | /api/projects |
| Project | GET, PATCH, DELETE | /api/projects/:id |
| Tasks | GET, POST | /api/tasks |
| Task | GET, PATCH, DELETE | /api/tasks/:id |
| Users | GET, POST | /api/users |
| User | GET, PATCH, DELETE | /api/users/:id |
| Team | GET | /api/team |
| Stats | GET | /api/stats |
| Search | GET | /api/search?q= |
| Docs | GET | /api/docs |
| Doc | GET | /api/docs/:slug |

## Content Type

All POST/PATCH requests should send \`Content-Type: application/json\`.

## Pagination

Currently all list endpoints return all records. Pagination will be added in a future release.`,
    },
    {
      id: 'doc_auth',
      title: 'Authentication',
      slug: 'authentication',
      category: 'api-reference',
      order: 2,
      excerpt: 'TaskFlow demo runs without authentication. Production deployments should add auth.',
      content: `# Authentication

## Demo Mode

This demo application runs **without authentication** to make exploration easy. All API endpoints are publicly accessible.

## Production Recommendations

For production deployments, add authentication using one of these approaches:

### JWT Bearer Tokens

\`\`\`
Authorization: Bearer <token>
\`\`\`

Add middleware to verify tokens before route handlers run.

### NextAuth.js

NextAuth integrates directly with Next.js App Router and supports:
- OAuth providers (GitHub, Google, etc.)
- Email magic links
- Credential-based login

### API Keys

For machine-to-machine access (e.g., Ziggie):

\`\`\`bash
curl -H "X-API-Key: your-key-here" http://your-app.com/api/projects
\`\`\`

## Ziggie Auth Config

In \`ziggie.config.js\`:

\`\`\`javascript
auth: {
  type: 'api-key',
  header: 'X-API-Key',
  value: process.env.TASKFLOW_API_KEY,
}
\`\`\`

Or for JWT:

\`\`\`javascript
auth: {
  type: 'bearer',
  token: process.env.TASKFLOW_JWT,
}
\`\`\``,
    },
    {
      id: 'doc_endpoints',
      title: 'Endpoints Reference',
      slug: 'endpoints-reference',
      category: 'api-reference',
      order: 3,
      excerpt: 'Complete reference for all TaskFlow API endpoints with request/response examples.',
      content: `# Endpoints Reference

## Projects

### GET /api/projects
Returns all projects with computed stats.

**Response:**
\`\`\`json
[
  {
    "id": "proj_website",
    "name": "Website Redesign",
    "status": "active",
    "color": "#7C3AED",
    "taskCount": 7,
    "completedCount": 2,
    "memberCount": 3
  }
]
\`\`\`

### POST /api/projects
\`\`\`json
{"name": "New Project", "description": "...", "color": "#0EA5E9", "ownerId": "user_alex"}
\`\`\`

### GET /api/projects/:id
Returns project with members array and tasks summary.

### PATCH /api/projects/:id
\`\`\`json
{"status": "archived"}
\`\`\`

### DELETE /api/projects/:id
Cascades to all tasks and comments.

---

## Tasks

### GET /api/tasks
Query params: \`projectId\`, \`assigneeId\`, \`status\`, \`priority\`

### POST /api/tasks
\`\`\`json
{
  "title": "Fix login bug",
  "projectId": "proj_mobile",
  "priority": "urgent",
  "status": "todo",
  "assigneeId": "user_jordan",
  "dueDate": "2026-06-01",
  "tags": ["bug"]
}
\`\`\`

### GET /api/tasks/:id
Returns task with project info, assignee, and comments.

### PATCH /api/tasks/:id
Update any task field.

### DELETE /api/tasks/:id

---

## Users

### GET /api/users
Returns all users.

### POST /api/users
Creates invited user (status: invited).
\`\`\`json
{"name": "Jamie Lee", "email": "jamie@co.com", "role": "member"}
\`\`\`

### GET /api/users/:id
Returns user with their tasks and project memberships.

### PATCH /api/users/:id
### DELETE /api/users/:id

---

## Other Endpoints

### GET /api/stats
Returns dashboard statistics.

### GET /api/team
Returns team members with workload data.

### GET /api/search?q=query
Returns categorized results from projects, tasks, and users.

### GET /api/docs?q=query&category=
Full-text search or category filter on documentation.

### GET /api/docs/:slug
Single documentation article.`,
    },
    // Ziggie
    {
      id: 'doc_ziggie_guide',
      title: 'Ziggie Integration Guide',
      slug: 'ziggie-integration-guide',
      category: 'ziggie',
      order: 1,
      excerpt: 'Connect Ziggie AI agent to TaskFlow for natural language project management.',
      content: `# Ziggie Integration Guide

Ziggie is an AI agent SDK that lets you control TaskFlow through natural language. This guide walks through the integration.

## What is Ziggie?

Ziggie sits between your AI assistant and your application's API. It:

1. Reads your \`ziggie.config.js\` to discover available tools
2. Maps natural language requests to the right API calls
3. Handles parameter extraction and validation
4. Returns structured results to your AI

## Prerequisites

- TaskFlow running at \`http://localhost:3000\`
- Node.js 18+

## Bootstrap

\`\`\`bash
# In your TaskFlow directory
npx @ziggie/analyzer init .
\`\`\`

Ziggie will:
1. Read \`ziggie.config.js\`
2. Discover all 17 registered tools
3. Create a local SQLite database (\`ziggie.db\`)
4. Index the API endpoints

## Using Ziggie

Once initialized, you can invoke tools directly:

\`\`\`bash
# Get all projects
ziggie call list_projects

# Create a task
ziggie call create_task --title "Review PR #42" --projectId proj_mobile --priority high

# Search
ziggie call search --q "authentication"
\`\`\`

Or integrate with an AI assistant that uses Ziggie as a tool provider.

## Config File

The \`ziggie.config.js\` at the project root defines all tools. Each tool maps to an API endpoint with typed parameters.

See the [Available Commands](/docs/ziggie-commands) reference for the full list.

## Permissions

Tools that modify or delete data have \`confirmRequired: true\`. The AI will ask for confirmation before executing.

Read-only tools (\`list_projects\`, \`get_stats\`, etc.) run without confirmation.`,
    },
    {
      id: 'doc_ziggie_commands',
      title: 'Available Commands',
      slug: 'ziggie-commands',
      category: 'ziggie',
      order: 2,
      excerpt: 'Complete reference of all Ziggie tools available in TaskFlow.',
      content: `# Available Ziggie Commands

TaskFlow registers 17 tools with Ziggie. Here's the complete reference.

## Project Tools

| Tool ID | Method | Description |
|---------|--------|-------------|
| list_projects | GET /api/projects | All projects with stats |
| get_project | GET /api/projects/:id | Single project details |
| create_project | POST /api/projects | Create a project |
| update_project | PATCH /api/projects/:id | Update project |
| delete_project | DELETE /api/projects/:id | Delete (confirm required) |

## Task Tools

| Tool ID | Method | Description |
|---------|--------|-------------|
| list_tasks | GET /api/tasks | List tasks (filterable) |
| create_task | POST /api/tasks | Create a task |
| update_task | PATCH /api/tasks/:id | Update task fields |
| delete_task | DELETE /api/tasks/:id | Delete (confirm required) |

## User Tools

| Tool ID | Method | Description |
|---------|--------|-------------|
| list_users | GET /api/users | All users |
| invite_user | POST /api/users | Invite a new user |
| update_user | PATCH /api/users/:id | Update user |
| delete_user | DELETE /api/users/:id | Remove user (confirm required) |
| get_team | GET /api/team | Team with workload stats |

## Utility Tools

| Tool ID | Method | Description |
|---------|--------|-------------|
| get_stats | GET /api/stats | Dashboard statistics |
| search | GET /api/search | Cross-entity search |
| search_docs | GET /api/docs | Documentation search |

## Example Prompts

- "Show me all high priority tasks"
- "Create a task called 'Update dependencies' in the API Infrastructure project"
- "Who has the most tasks assigned?"
- "Mark task task_014 as done"
- "Invite sam.new@company.com as a member"
- "What's our completion rate?"`,
    },
    // FAQ
    {
      id: 'doc_faq',
      title: 'Common Questions',
      slug: 'common-questions',
      category: 'faq',
      order: 1,
      excerpt: 'Answers to frequently asked questions about TaskFlow.',
      content: `# Common Questions

## General

**Q: Is TaskFlow production-ready?**
A: TaskFlow is primarily a demo application showcasing Ziggie integration patterns. It's built with production-quality code and can be extended for real use, but you'll want to add authentication, proper error handling, and deployment infrastructure.

**Q: Can I use this as a starting point for my own app?**
A: Absolutely. The codebase is MIT licensed. Fork it, extend it, make it yours.

## Database

**Q: Which databases are supported?**
A: PostgreSQL only (via Drizzle ORM). The full-text search feature requires PostgreSQL's \`tsvector\` type.

**Q: How do I reset the database?**
A: \`\`\`bash
dropdb taskflow_io && createdb taskflow_io
npm run migrate
npm run seed
\`\`\`

**Q: Can I use a hosted database?**
A: Yes. Set \`DATABASE_URL\` in \`.env.local\` to your connection string (Supabase, Neon, Railway, etc.).

## API

**Q: Is there authentication?**
A: The demo runs without auth. See the [Authentication](/docs/authentication) guide for adding it.

**Q: Are there rate limits?**
A: No rate limits in the demo. Add them before deploying publicly.

**Q: Does the API support pagination?**
A: Not yet. All list endpoints return all records. Pagination is planned.

## Ziggie

**Q: What version of Ziggie is required?**
A: Use the latest version: \`npx @ziggie/analyzer@latest init .\`

**Q: Can I add custom tools?**
A: Yes. Add entries to the \`tools\` array in \`ziggie.config.js\` pointing to your new API routes.

**Q: Does Ziggie work with ChatGPT / Claude / other models?**
A: Ziggie is model-agnostic. It provides tool definitions that work with any model that supports function calling.

## Development

**Q: How do I run tests?**
A: \`npm test\` — runs the full vitest suite against the live database.

**Q: The tests fail with connection errors.**
A: Make sure PostgreSQL is running and the \`taskflow_io\` database exists. Run \`npm run migrate && npm run seed\` first.`,
    },
  ];

  await db.insert(schema.docs).values(docsData);
  console.log(`  ✓ ${docsData.length} docs`);

  // Add full-text search support
  await client`
    ALTER TABLE docs ADD COLUMN IF NOT EXISTS search_vector tsvector
      GENERATED ALWAYS AS (
        to_tsvector('english', title || ' ' || content)
      ) STORED
  `;
  await client`
    CREATE INDEX IF NOT EXISTS docs_search_idx ON docs USING gin(search_vector)
  `;
  console.log('  ✓ Full-text search index created');

  await client.end();

  console.log('\n✅ Seed complete!');
  console.log(`   Users: ${usersData.length}`);
  console.log(`   Projects: ${projectsData.length}`);
  console.log(`   Project Members: ${membersData.length}`);
  console.log(`   Tasks: ${tasksData.length}`);
  console.log(`   Comments: ${commentsData.length}`);
  console.log(`   Docs: ${docsData.length}`);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
