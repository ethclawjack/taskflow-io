# TaskFlow

A modern project management platform and canonical demo for [Ziggie](https://github.com/ethclawjack/ziggie) — the AI agent SDK.

TaskFlow is a production-quality Next.js 15 application with a complete REST API, PostgreSQL database, full-text search, and Ziggie integration bindings for every operation.

## Quick Start

```bash
# 1. Clone and install
git clone https://github.com/ethclawjack/taskflow-io
cd taskflow-io
npm install

# 2. Set up database (requires PostgreSQL 14+)
createdb taskflow_io
cp .env.example .env.local
# Edit DATABASE_URL if needed (default: postgresql://localhost:5432/taskflow_io)

# 3. Migrate and seed
npm run migrate
npm run seed

# 4. Start the app
npm run dev

# 5. Bootstrap Ziggie
npx @ziggie/analyzer init .

# 6. Open http://localhost:3000
```

## What Ziggie Can Do

Once bootstrapped, Ziggie can:

- **Projects** — List, create, update, archive, and delete projects
- **Tasks** — Create tasks, update status/priority/assignee, filter by project/user/status
- **Team** — Invite users, update roles, view workload, suspend members
- **Search** — Full-text search across projects, tasks, and people
- **Docs** — Query the documentation center with full-text search
- **Stats** — Pull completion rate, task distribution, team size

### Example Prompts

- *"Show me all active projects"*
- *"What tasks are assigned to Jordan and still in progress?"*
- *"Create a task called 'Update CI pipeline' in the API Infrastructure project, high priority"*
- *"Who has the most tasks right now?"*
- *"Mark task task_014 as done"*
- *"Invite sarah@company.com as a member"*
- *"What's our overall completion rate?"*
- *"Search the docs for rate limiting"*

## API Reference

| Endpoint | Methods | Description |
|----------|---------|-------------|
| `/api/projects` | GET, POST | List / create projects |
| `/api/projects/:id` | GET, PATCH, DELETE | Manage a project |
| `/api/tasks` | GET, POST | List / create tasks |
| `/api/tasks/:id` | GET, PATCH, DELETE | Manage a task |
| `/api/users` | GET, POST | List / invite users |
| `/api/users/:id` | GET, PATCH, DELETE | Manage a user |
| `/api/team` | GET | Team workload overview |
| `/api/stats` | GET | Dashboard statistics |
| `/api/search` | GET | Search projects, tasks, users |
| `/api/docs` | GET | List / search documentation |
| `/api/docs/:slug` | GET | Single doc article |

## Stack

- **Next.js 15** (App Router, TypeScript)
- **PostgreSQL 17** + Drizzle ORM
- **Tailwind CSS v4** + Typography plugin
- **Zod** — runtime validation
- **Vitest** — test suite
- **Remark** — Markdown rendering

## Commands

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run migrate      # Run DB migrations
npm run seed         # Seed with realistic data
npm test             # Run full test suite
npm run test:watch   # Test in watch mode
```

## Seeded Data

The seed script creates:

- **6 users**: Alex Chen (admin), Maya Rodriguez, Jordan Kim, Sam Patel, Riley Thompson, Casey Williams (invited)
- **3 projects**: Website Redesign, Mobile App v2, API Infrastructure
- **21 tasks**: across all statuses and priorities with realistic descriptions
- **12 comments**: realistic discussion threads on tasks
- **12 docs**: covering getting started, user guide, API reference, Ziggie, and FAQ

## Ziggie Config

The `ziggie.config.js` at the project root registers **17 tools**:

- `list_projects`, `get_project`, `create_project`, `update_project`, `delete_project`
- `list_tasks`, `create_task`, `update_task`, `delete_task`
- `list_users`, `invite_user`, `update_user`, `delete_user`
- `get_stats`, `search`, `search_docs`, `get_team`

Destructive tools (`delete_*`) have `confirmRequired: true`.

## Documentation Center

Browse `/docs` in the running app for:
- Getting Started guides
- User Guide
- API Reference
- Ziggie integration docs
- FAQ

Full-text search is powered by PostgreSQL `tsvector`.

## License

MIT
