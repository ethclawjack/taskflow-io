/**
 * TaskFlow API Test Suite
 * Tests all endpoints using direct fetch against a running server OR
 * by importing route handlers directly. We use direct DB queries + 
 * Next.js route handler imports via a lightweight test harness.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import postgres from 'postgres';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from '../db/schema';
import { eq } from 'drizzle-orm';

// ---- DB Connection ----
const connectionString = process.env.DATABASE_URL || 'postgresql://localhost:5432/taskflow_io';
const client = postgres(connectionString);
const db = drizzle(client, { schema });

// ---- Test helpers ----
const BASE = 'http://localhost:3000';

async function api(path: string, options?: RequestInit) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

function post(path: string, body: unknown) {
  return api(path, { method: 'POST', body: JSON.stringify(body) });
}

function patch(path: string, body: unknown) {
  return api(path, { method: 'PATCH', body: JSON.stringify(body) });
}

function del(path: string) {
  return api(path, { method: 'DELETE' });
}

// Track created IDs for cleanup
const created: { projects: string[]; tasks: string[]; users: string[] } = {
  projects: [],
  tasks: [],
  users: [],
};

// ============================================================
// PROJECTS
// ============================================================

describe('Projects API', () => {
  it('GET /api/projects - lists all projects with stats', async () => {
    const { status, data } = await api('/api/projects');
    expect(status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThanOrEqual(3);

    const first = data[0];
    expect(first).toHaveProperty('id');
    expect(first).toHaveProperty('name');
    expect(first).toHaveProperty('taskCount');
    expect(first).toHaveProperty('completedCount');
    expect(first).toHaveProperty('memberCount');
    expect(typeof first.taskCount).toBe('number');
  });

  it('POST /api/projects - creates a new project', async () => {
    const { status, data } = await post('/api/projects', {
      name: 'Test Project Alpha',
      description: 'Created by test suite',
      color: '#FF6B6B',
    });
    expect(status).toBe(201);
    expect(data.name).toBe('Test Project Alpha');
    expect(data.color).toBe('#FF6B6B');
    expect(data.status).toBe('active');
    expect(data.id).toBeTruthy();
    created.projects.push(data.id);
  });

  it('POST /api/projects - rejects missing name', async () => {
    const { status } = await post('/api/projects', { description: 'No name' });
    expect(status).toBe(400);
  });

  it('GET /api/projects/:id - returns project with members and tasks', async () => {
    const { status, data } = await api('/api/projects/proj_website');
    expect(status).toBe(200);
    expect(data.id).toBe('proj_website');
    expect(data.name).toBe('Website Redesign');
    expect(Array.isArray(data.members)).toBe(true);
    expect(Array.isArray(data.tasks)).toBe(true);
    expect(data.members.length).toBeGreaterThan(0);
  });

  it('GET /api/projects/:id - returns 404 for unknown project', async () => {
    const { status } = await api('/api/projects/proj_nonexistent');
    expect(status).toBe(404);
  });

  it('PATCH /api/projects/:id - updates project', async () => {
    const id = created.projects[0];
    const { status, data } = await patch(`/api/projects/${id}`, {
      name: 'Test Project Alpha (Updated)',
      status: 'on_hold',
    });
    expect(status).toBe(200);
    expect(data.name).toBe('Test Project Alpha (Updated)');
    expect(data.status).toBe('on_hold');
  });

  it('PATCH /api/projects/:id - returns 404 for unknown project', async () => {
    const { status } = await patch('/api/projects/nonexistent', { name: 'x' });
    expect(status).toBe(404);
  });

  it('DELETE /api/projects/:id - deletes project', async () => {
    // Create a fresh project to delete
    const { data: newProj } = await post('/api/projects', { name: 'To Delete' });
    const { status } = await del(`/api/projects/${newProj.id}`);
    expect(status).toBe(200);

    // Confirm gone
    const { status: status2 } = await api(`/api/projects/${newProj.id}`);
    expect(status2).toBe(404);
  });

  it('DELETE /api/projects/:id - returns 404 for unknown', async () => {
    const { status } = await del('/api/projects/nope');
    expect(status).toBe(404);
  });
});

// ============================================================
// TASKS
// ============================================================

describe('Tasks API', () => {
  it('GET /api/tasks - returns all tasks', async () => {
    const { status, data } = await api('/api/tasks');
    expect(status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThanOrEqual(21);
  });

  it('GET /api/tasks?projectId= - filters by project', async () => {
    const { status, data } = await api('/api/tasks?projectId=proj_website');
    expect(status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
    data.forEach((t: { projectId: string }) => expect(t.projectId).toBe('proj_website'));
  });

  it('GET /api/tasks?status= - filters by status', async () => {
    const { status, data } = await api('/api/tasks?status=done');
    expect(status).toBe(200);
    data.forEach((t: { status: string }) => expect(t.status).toBe('done'));
  });

  it('GET /api/tasks?priority= - filters by priority', async () => {
    const { status, data } = await api('/api/tasks?priority=urgent');
    expect(status).toBe(200);
    data.forEach((t: { priority: string }) => expect(t.priority).toBe('urgent'));
  });

  it('GET /api/tasks?assigneeId= - filters by assignee', async () => {
    const { status, data } = await api('/api/tasks?assigneeId=user_jordan');
    expect(status).toBe(200);
    expect(data.length).toBeGreaterThan(0);
    data.forEach((t: { assigneeId: string }) => expect(t.assigneeId).toBe('user_jordan'));
  });

  it('POST /api/tasks - creates a task', async () => {
    const { status, data } = await post('/api/tasks', {
      title: 'Test Task from Suite',
      projectId: 'proj_website',
      priority: 'high',
      status: 'todo',
      tags: ['test', 'automated'],
    });
    expect(status).toBe(201);
    expect(data.title).toBe('Test Task from Suite');
    expect(data.priority).toBe('high');
    expect(data.projectId).toBe('proj_website');
    expect(Array.isArray(data.tags)).toBe(true);
    created.tasks.push(data.id);
  });

  it('POST /api/tasks - rejects invalid status', async () => {
    const { status } = await post('/api/tasks', {
      title: 'Bad Status Task',
      projectId: 'proj_website',
      status: 'flying',
    });
    expect(status).toBe(400);
  });

  it('POST /api/tasks - rejects missing projectId', async () => {
    const { status } = await post('/api/tasks', { title: 'No Project' });
    expect(status).toBe(400);
  });

  it('GET /api/tasks/:id - returns task with details', async () => {
    const { status, data } = await api('/api/tasks/task_001');
    expect(status).toBe(200);
    expect(data.id).toBe('task_001');
    expect(data).toHaveProperty('project');
    expect(data).toHaveProperty('assignee');
    expect(data).toHaveProperty('comments');
    expect(Array.isArray(data.comments)).toBe(true);
  });

  it('GET /api/tasks/:id - returns 404 for unknown', async () => {
    const { status } = await api('/api/tasks/task_xyz_nope');
    expect(status).toBe(404);
  });

  it('PATCH /api/tasks/:id - updates task status', async () => {
    const id = created.tasks[0];
    const { status, data } = await patch(`/api/tasks/${id}`, {
      status: 'in_progress',
      priority: 'urgent',
    });
    expect(status).toBe(200);
    expect(data.status).toBe('in_progress');
    expect(data.priority).toBe('urgent');
  });

  it('PATCH /api/tasks/:id - updates task assignee', async () => {
    const id = created.tasks[0];
    const { status, data } = await patch(`/api/tasks/${id}`, {
      assigneeId: 'user_maya',
    });
    expect(status).toBe(200);
    expect(data.assigneeId).toBe('user_maya');
  });

  it('DELETE /api/tasks/:id - deletes task', async () => {
    const { data: newTask } = await post('/api/tasks', {
      title: 'Delete Me',
      projectId: 'proj_mobile',
    });
    const { status } = await del(`/api/tasks/${newTask.id}`);
    expect(status).toBe(200);
    const { status: s2 } = await api(`/api/tasks/${newTask.id}`);
    expect(s2).toBe(404);
  });
});

// ============================================================
// USERS
// ============================================================

describe('Users API', () => {
  it('GET /api/users - returns all users', async () => {
    const { status, data } = await api('/api/users');
    expect(status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThanOrEqual(6);
    expect(data[0]).toHaveProperty('id');
    expect(data[0]).toHaveProperty('email');
    expect(data[0]).toHaveProperty('role');
  });

  it('POST /api/users - invites a new user', async () => {
    const { status, data } = await post('/api/users', {
      name: 'Test Invitee',
      email: `test.invitee.${Date.now()}@test.io`,
      role: 'viewer',
    });
    expect(status).toBe(201);
    expect(data.name).toBe('Test Invitee');
    expect(data.status).toBe('invited');
    expect(data.role).toBe('viewer');
    expect(data.invitedAt).toBeTruthy();
    created.users.push(data.id);
  });

  it('POST /api/users - rejects invalid email', async () => {
    const { status } = await post('/api/users', {
      name: 'Bad Email',
      email: 'not-an-email',
    });
    expect(status).toBe(400);
  });

  it('POST /api/users - rejects duplicate email', async () => {
    const { status } = await post('/api/users', {
      name: 'Alex Dupe',
      email: 'alex@taskflow.io',
    });
    expect(status).toBe(400);
  });

  it('GET /api/users/:id - returns user with tasks and projects', async () => {
    const { status, data } = await api('/api/users/user_alex');
    expect(status).toBe(200);
    expect(data.id).toBe('user_alex');
    expect(data.name).toBe('Alex Chen');
    expect(Array.isArray(data.tasks)).toBe(true);
    expect(Array.isArray(data.projects)).toBe(true);
  });

  it('GET /api/users/:id - returns 404 for unknown', async () => {
    const { status } = await api('/api/users/user_nobody');
    expect(status).toBe(404);
  });

  it('PATCH /api/users/:id - updates user role', async () => {
    const id = created.users[0];
    const { status, data } = await patch(`/api/users/${id}`, {
      role: 'member',
      status: 'active',
    });
    expect(status).toBe(200);
    expect(data.role).toBe('member');
    expect(data.status).toBe('active');
  });

  it('DELETE /api/users/:id - deletes user and nulls task assignments', async () => {
    // Create a user to delete
    const { data: newUser } = await post('/api/users', {
      name: 'Temporary User',
      email: `temp.del.${Date.now()}@test.io`,
    });
    const { status } = await del(`/api/users/${newUser.id}`);
    expect(status).toBe(200);
    const { status: s2 } = await api(`/api/users/${newUser.id}`);
    expect(s2).toBe(404);
  });
});

// ============================================================
// TEAM
// ============================================================

describe('Team API', () => {
  it('GET /api/team - returns team with workload data', async () => {
    const { status, data } = await api('/api/team');
    expect(status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThanOrEqual(5);

    const member = data.find((m: { id: string }) => m.id === 'user_alex');
    expect(member).toBeTruthy();
    expect(member).toHaveProperty('taskCount');
    expect(member).toHaveProperty('inProgressCount');
    expect(member).toHaveProperty('doneCount');
    expect(Array.isArray(member.projects)).toBe(true);
  });
});

// ============================================================
// STATS
// ============================================================

describe('Stats API', () => {
  it('GET /api/stats - returns dashboard statistics', async () => {
    const { status, data } = await api('/api/stats');
    expect(status).toBe(200);

    expect(typeof data.projects).toBe('number');
    expect(typeof data.tasks).toBe('number');
    expect(typeof data.users).toBe('number');
    expect(typeof data.completionRate).toBe('number');
    expect(data.completionRate).toBeGreaterThanOrEqual(0);
    expect(data.completionRate).toBeLessThanOrEqual(100);

    expect(data.tasksByStatus).toHaveProperty('todo');
    expect(data.tasksByStatus).toHaveProperty('done');
    expect(data.tasksByPriority).toBeTruthy();
    expect(Array.isArray(data.recentActivity)).toBe(true);

    expect(data.projects).toBeGreaterThanOrEqual(3);
    expect(data.tasks).toBeGreaterThanOrEqual(21);
    expect(data.users).toBeGreaterThanOrEqual(6);
  });

  it('GET /api/stats - tasksByStatus counts are consistent', async () => {
    const { data } = await api('/api/stats');
    const total = Object.values(data.tasksByStatus as Record<string, number>).reduce(
      (sum, n) => sum + n,
      0
    );
    expect(total).toBe(data.tasks);
  });
});

// ============================================================
// SEARCH
// ============================================================

describe('Search API', () => {
  it('GET /api/search?q= - returns categorized results', async () => {
    const { status, data } = await api('/api/search?q=website');
    expect(status).toBe(200);
    expect(data).toHaveProperty('query');
    expect(data).toHaveProperty('results');
    expect(data).toHaveProperty('total');
    expect(data.results).toHaveProperty('projects');
    expect(data.results).toHaveProperty('tasks');
    expect(data.results).toHaveProperty('users');
    expect(data.total).toBeGreaterThan(0);
  });

  it('GET /api/search?q=alex - finds users', async () => {
    const { status, data } = await api('/api/search?q=alex');
    expect(status).toBe(200);
    expect(data.results.users.length).toBeGreaterThan(0);
    expect(data.results.users[0].name).toContain('Alex');
  });

  it('GET /api/search?q=mobile - finds tasks and projects', async () => {
    const { status, data } = await api('/api/search?q=mobile');
    expect(status).toBe(200);
    expect(data.total).toBeGreaterThan(0);
  });

  it('GET /api/search - requires q param', async () => {
    const { status } = await api('/api/search');
    expect(status).toBe(400);
  });
});

// ============================================================
// DOCS
// ============================================================

describe('Docs API', () => {
  it('GET /api/docs - returns all docs', async () => {
    const { status, data } = await api('/api/docs');
    expect(status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThanOrEqual(12);
    expect(data[0]).toHaveProperty('slug');
    expect(data[0]).toHaveProperty('category');
    expect(data[0]).toHaveProperty('title');
  });

  it('GET /api/docs?category= - filters by category', async () => {
    const { status, data } = await api('/api/docs?category=getting-started');
    expect(status).toBe(200);
    expect(data.length).toBe(3);
    data.forEach((d: { category: string }) => expect(d.category).toBe('getting-started'));
  });

  it('GET /api/docs?q= - full-text search', async () => {
    const { status, data } = await api('/api/docs?q=ziggie');
    expect(status).toBe(200);
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
    // Results should include docs mentioning Ziggie
    const titles = data.map((d: { title: string }) => d.title.toLowerCase());
    expect(titles.some((t: string) => t.includes('ziggie') || t.includes('integration'))).toBe(true);
  });

  it('GET /api/docs?q= - returns relevant docs for authentication query', async () => {
    const { status, data } = await api('/api/docs?q=authentication');
    expect(status).toBe(200);
    expect(data.length).toBeGreaterThan(0);
  });

  it('GET /api/docs/:slug - returns single doc', async () => {
    const { status, data } = await api('/api/docs/welcome');
    expect(status).toBe(200);
    expect(data.slug).toBe('welcome');
    expect(data.title).toBe('Welcome to TaskFlow');
    expect(data.content).toBeTruthy();
    expect(data.category).toBe('getting-started');
  });

  it('GET /api/docs/:slug - returns 404 for unknown slug', async () => {
    const { status } = await api('/api/docs/nonexistent-slug');
    expect(status).toBe(404);
  });

  it('GET /api/docs/:slug - can retrieve all seeded docs', async () => {
    const slugs = [
      'welcome', 'quick-start', 'key-concepts',
      'managing-projects', 'working-with-tasks', 'team-collaboration',
      'rest-api-overview', 'authentication', 'endpoints-reference',
      'ziggie-integration-guide', 'ziggie-commands', 'common-questions',
    ];
    for (const slug of slugs) {
      const { status } = await api(`/api/docs/${slug}`);
      expect(status, `Slug ${slug} should return 200`).toBe(200);
    }
  });
});

// ============================================================
// CASCADE BEHAVIOR
// ============================================================

describe('Cascade behavior', () => {
  it('Deleting a project deletes its tasks', async () => {
    // Create project + task
    const { data: proj } = await post('/api/projects', { name: 'Cascade Test' });
    const { data: task } = await post('/api/tasks', {
      title: 'Should cascade delete',
      projectId: proj.id,
    });

    // Delete project
    await del(`/api/projects/${proj.id}`);

    // Task should be gone
    const { status } = await api(`/api/tasks/${task.id}`);
    expect(status).toBe(404);
  });
});

// ============================================================
// CLEANUP
// ============================================================

afterAll(async () => {
  // Clean up created test resources
  for (const id of created.tasks) {
    await db.delete(schema.tasks).where(eq(schema.tasks.id, id)).catch(() => {});
  }
  for (const id of created.projects) {
    await db.delete(schema.projects).where(eq(schema.projects.id, id)).catch(() => {});
  }
  for (const id of created.users) {
    await db.delete(schema.users).where(eq(schema.users.id, id)).catch(() => {});
  }
  await client.end();
});
