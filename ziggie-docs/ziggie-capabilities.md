---
title: Ziggie Capabilities Overview
slug: ziggie-capabilities
category: ziggie
excerpt: Everything Ziggie can do in this application.
generated_by: ziggie-v2
---

# What Ziggie Can Do for You

TaskFlow is a modern project management platform built with Next.js 15, PostgreSQL, and Drizzle ORM. It provides a complete REST API for managing projects, tasks, team members, and documentation, with full-text search capabilities powered by PostgreSQL tsvector. The application supports the full lifecycle of project management including creating and organizing projects, assigning and tracking tasks across multiple statuses and priorities, managing team members with role-based access, and maintaining a searchable documentation center.

TaskFlow also serves as the canonical demo application for Ziggie, an AI agent SDK. Through its Ziggie integration, the platform exposes 17 tools that allow an AI agent to perform any operation available through the API — from listing projects and creating tasks to searching documentation and pulling team workload statistics. The application ships with realistic seed data including 6 users, 3 projects, 21 tasks, 12 comments, and 12 documentation articles, making it immediately usable for demonstration and development purposes.

## Your Capabilities

- List all projects with task counts, completion counts, and member counts
- Create a new project with a name, description, color, and optional owner
- View a single project with its members and tasks
- Update a project's name, description, status, color, or owner
- Change a project's status to active, archived, or on_hold
- Delete a project
- List all tasks with optional filtering by project, assignee, status, or priority
- Create a new task with a title, project assignment, description, status, priority, assignee, due date, and tags
- View a single task with its project details, assignee info, and comments
- Update a task's title, description, status, priority, assignee, due date, or tags
- Change a task's status to todo, in_progress, in_review, done, or blocked
- Change a task's priority to low, medium, high, or urgent
- Assign a task to a team member
- Unassign a task by setting assigneeId to null
- Set or clear a task's due date
- Add or update tags on a task
- Delete a task
- List all users
- Invite a new user by providing name and email with an optional role
- View a single user with their assigned tasks and project memberships
- Update a user's name, email, role, status, or avatar URL
- Change a user's role to admin, member, or viewer
- Change a user's status to active, invited, or suspended
- Delete a user
- View the team workload overview showing each user's task count, in-progress count, done count, and project memberships
- View dashboard statistics including total projects, tasks, users, active users, tasks by status, tasks by priority, projects by status, and completion rate
- Search across projects, tasks, and users using a text query with ILIKE pattern matching
- List all documentation articles ordered by category and order
- Filter documentation articles by category
- Search documentation articles using PostgreSQL full-text search
- View a single documentation article by its slug

## Common Workflows

- To create and staff a new project: 1. POST /api/users to invite any new team members needed 2. POST /api/projects with a name, description, and color 3. POST /api/tasks to create initial tasks within the project, assigning them to users by setting assigneeId
- To complete a task: 1. GET /api/tasks with optional filters (projectId, assigneeId, status) to find the task 2. PATCH /api/tasks/:id with status='done' to mark it complete
- To track a task through its full lifecycle: 1. POST /api/tasks to create it with status='todo' 2. PATCH /api/tasks/:id with status='in_progress' when work begins 3. PATCH /api/tasks/:id with status='in_review' when ready for review 4. PATCH /api/tasks/:id with status='done' when approved, or status='blocked' if impediments arise
- To reassign a task: 1. GET /api/tasks/:id to view current assignment 2. GET /api/team to check team workload and find the best candidate 3. PATCH /api/tasks/:id with the new assigneeId
- To onboard a new team member: 1. POST /api/users with name, email, and role to invite them (status will be 'invited') 2. PATCH /api/users/:id with status='active' once they accept 3. Assign tasks to them via PATCH /api/tasks/:id with their assigneeId
- To archive a project: 1. GET /api/projects/:id to review the project's tasks and members 2. Optionally PATCH /api/tasks/:id to mark remaining tasks as done or reassign them 3. PATCH /api/projects/:id with status='archived'
- To check team workload and rebalance: 1. GET /api/team to see each user's task count, in-progress count, and done count 2. GET /api/tasks with assigneeId filter to see overloaded member's tasks 3. PATCH /api/tasks/:id to reassign tasks from overloaded members to those with fewer tasks
- To review project health: 1. GET /api/stats for overall completion rate, task distribution by status and priority, and project counts 2. GET /api/projects/:id for a specific project's tasks and member list 3. GET /api/tasks?projectId=X&status=blocked to identify blocked work
- To find information across the platform: 1. GET /api/search?q=keyword to search across projects, tasks, and users simultaneously 2. Use the results to navigate to the specific resource via GET /api/projects/:id, GET /api/tasks/:id, or GET /api/users/:id
- To find and read documentation: 1. GET /api/docs to list all articles, optionally filtering by category 2. GET /api/docs?q=keyword for full-text search across documentation 3. GET /api/docs/:slug to read a specific article's full content
- To suspend a team member: 1. GET /api/users/:id to review their assigned tasks 2. PATCH /api/tasks/:id to reassign their tasks to other team members 3. PATCH /api/users/:id with status='suspended' to suspend their account
- To delete a project safely: 1. GET /api/projects/:id to review all tasks and members 2. Reassign or complete important tasks as needed 3. DELETE /api/projects/:id which will cascade-delete all tasks and memberships

## Data You Can Work With

### users
Team members with a unique ID, name, unique email, role (admin/member/viewer), status (active/invited/suspended), optional avatar URL, optional invited timestamp, and creation timestamp. Users can own projects, be assigned to tasks, author comments, and belong to projects as members.

### projects
Top-level organizational units with a unique ID, name, optional description, status (active/archived/on_hold), display color, optional owner reference to a user, and created/updated timestamps. Projects contain tasks and have members through the projectMembers join table. Deleting a project cascades to its tasks and memberships.

### tasks
Individual work items belonging to a project, with a unique ID, title, optional description, status (todo/in_progress/in_review/done/blocked), priority (low/medium/high/urgent), required project reference, optional assignee reference to a user, optional due date string, optional tags array, and created/updated timestamps. Tasks can have comments. Deleting a task cascades to its comments.

### projectMembers
A join table linking users to projects with a role (defaulting to member) and a joined timestamp. Both project and user references cascade on delete, so removing a project or user automatically cleans up memberships.

### comments
Discussion entries on tasks with a unique ID, required task reference, required user reference, text content, and creation timestamp. Comments cascade on task deletion but reference users without cascade.

### docs
Documentation articles with a unique ID, title, unique slug for URL-friendly lookup, category (getting-started/api-reference/ziggie/user-guide/faq), full markdown content, optional excerpt, integer sort order, and created/updated timestamps. A PostgreSQL search_vector column (maintained outside the Drizzle schema) enables full-text search.


---
*Generated by Ziggie using anthropic/claude*
