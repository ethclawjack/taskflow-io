import Link from 'next/link';
import { CheckCircle2, Clock, FolderKanban, Users, TrendingUp, AlertCircle, Zap } from 'lucide-react';

interface Stats {
  projects: number;
  tasks: number;
  users: number;
  activeUsers: number;
  completionRate: number;
  tasksByStatus: Record<string, number>;
  tasksByPriority: Record<string, number>;
  projectsByStatus: Record<string, number>;
  recentActivity: Array<{
    id: string;
    title: string;
    status: string;
    priority: string;
    updatedAt: string;
    projectId: string;
  }>;
}

interface Project {
  id: string;
  name: string;
  description: string | null;
  status: string;
  color: string;
  taskCount: number;
  completedCount: number;
  memberCount: number;
}

interface Task {
  id: string;
  title: string;
  status: string;
  priority: string;
  projectId: string;
  dueDate: string | null;
  assigneeId: string | null;
}

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  taskCount: number;
  inProgressCount: number;
}

async function getStats(): Promise<Stats | null> {
  try {
    const res = await fetch('http://localhost:3000/api/stats', { cache: 'no-store' });
    if (!res.ok) return null;
    return res.json();
  } catch { return null; }
}

async function getProjects(): Promise<Project[]> {
  try {
    const res = await fetch('http://localhost:3000/api/projects', { cache: 'no-store' });
    if (!res.ok) return [];
    return res.json();
  } catch { return []; }
}

async function getRecentTasks(): Promise<Task[]> {
  try {
    const res = await fetch('http://localhost:3000/api/tasks', { cache: 'no-store' });
    if (!res.ok) return [];
    const tasks = await res.json();
    return tasks.slice(0, 8);
  } catch { return []; }
}

async function getTeam(): Promise<TeamMember[]> {
  try {
    const res = await fetch('http://localhost:3000/api/team', { cache: 'no-store' });
    if (!res.ok) return [];
    const team = await res.json();
    return team.filter((m: TeamMember) => m.status === 'active').slice(0, 6);
  } catch { return []; }
}

const statusColors: Record<string, string> = {
  todo: 'bg-slate-100 text-slate-700',
  in_progress: 'bg-blue-100 text-blue-700',
  in_review: 'bg-amber-100 text-amber-700',
  done: 'bg-green-100 text-green-700',
  blocked: 'bg-red-100 text-red-700',
};

const priorityColors: Record<string, string> = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-orange-100 text-orange-700',
  urgent: 'bg-red-100 text-red-700',
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[status] ?? 'bg-slate-100 text-slate-600'}`}>
      {status.replace('_', ' ')}
    </span>
  );
}

function PriorityBadge({ priority }: { priority: string }) {
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${priorityColors[priority] ?? 'bg-slate-100 text-slate-600'}`}>
      {priority}
    </span>
  );
}

export default async function Dashboard() {
  const [stats, projects, tasks, team] = await Promise.all([
    getStats(),
    getProjects(),
    getRecentTasks(),
    getTeam(),
  ]);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-violet-600 flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900">TaskFlow</span>
          </div>
          <nav className="flex items-center gap-6">
            <Link href="/" className="text-sm font-medium text-violet-600">Dashboard</Link>
            <Link href="/docs" className="text-sm text-slate-600 hover:text-slate-900">Docs</Link>
            <span className="text-xs bg-violet-100 text-violet-700 px-2 py-1 rounded-full font-medium">
              Ziggie Demo
            </span>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-violet-100 flex items-center justify-center">
                <FolderKanban className="w-5 h-5 text-violet-600" />
              </div>
              <span className="text-sm text-slate-500 font-medium">Projects</span>
            </div>
            <p className="text-3xl font-bold text-slate-900">{stats?.projects ?? '–'}</p>
            <p className="text-xs text-slate-500 mt-1">
              {stats?.projectsByStatus?.active ?? 0} active
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <span className="text-sm text-slate-500 font-medium">Tasks</span>
            </div>
            <p className="text-3xl font-bold text-slate-900">{stats?.tasks ?? '–'}</p>
            <p className="text-xs text-slate-500 mt-1">
              {stats?.tasksByStatus?.in_progress ?? 0} in progress
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <span className="text-sm text-slate-500 font-medium">Completion</span>
            </div>
            <p className="text-3xl font-bold text-slate-900">{stats?.completionRate ?? 0}%</p>
            <p className="text-xs text-slate-500 mt-1">
              {stats?.tasksByStatus?.done ?? 0} tasks done
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center">
                <Users className="w-5 h-5 text-amber-600" />
              </div>
              <span className="text-sm text-slate-500 font-medium">Team</span>
            </div>
            <p className="text-3xl font-bold text-slate-900">{stats?.activeUsers ?? '–'}</p>
            <p className="text-xs text-slate-500 mt-1">{stats?.users ?? 0} total members</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Projects */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-slate-900">Projects</h2>
                <Link href="/api/projects" className="text-xs text-violet-600 hover:underline">
                  View all →
                </Link>
              </div>
              <div className="space-y-3">
                {projects.map((p) => {
                  const pct = p.taskCount > 0 ? Math.round((p.completedCount / p.taskCount) * 100) : 0;
                  return (
                    <div key={p.id} className="rounded-lg border border-slate-100 p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <span
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ backgroundColor: p.color }}
                        />
                        <span className="text-sm font-medium text-slate-800 truncate">{p.name}</span>
                        <span className={`ml-auto text-xs px-1.5 py-0.5 rounded-full ${
                          p.status === 'active' ? 'bg-green-100 text-green-700' :
                          p.status === 'on_hold' ? 'bg-amber-100 text-amber-700' :
                          'bg-slate-100 text-slate-600'
                        }`}>
                          {p.status.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                        <span>{p.taskCount} tasks</span>
                        <span>·</span>
                        <span>{p.memberCount} members</span>
                        <span className="ml-auto">{pct}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5">
                        <div
                          className="h-1.5 rounded-full transition-all"
                          style={{ width: `${pct}%`, backgroundColor: p.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Tasks */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-slate-900">Recent Tasks</h2>
                <Link href="/api/tasks" className="text-xs text-violet-600 hover:underline">
                  View all →
                </Link>
              </div>
              <div className="space-y-2">
                {tasks.map((t) => (
                  <div key={t.id} className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{t.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{t.projectId}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <PriorityBadge priority={t.priority} />
                      <StatusBadge status={t.status} />
                    </div>
                  </div>
                ))}
                {tasks.length === 0 && (
                  <p className="text-sm text-slate-400 text-center py-4">No tasks yet</p>
                )}
              </div>
            </div>

            {/* Team */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 mt-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-slate-900">Team</h2>
                <Link href="/api/team" className="text-xs text-violet-600 hover:underline">
                  View all →
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {team.map((m) => (
                  <div key={m.id} className="flex items-center gap-2 p-2 rounded-lg border border-slate-100">
                    <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-violet-600">
                        {m.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-800 truncate">{m.name}</p>
                      <p className="text-xs text-slate-400">{m.taskCount} tasks</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Ziggie Banner */}
        <div className="mt-8 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl p-6 text-white">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-5 h-5" />
                <span className="font-semibold text-lg">Ziggie is ready</span>
              </div>
              <p className="text-violet-100 text-sm max-w-lg">
                This app is the canonical demo for Ziggie — the AI agent SDK. Bootstrap it to manage 
                projects and tasks through natural language.
              </p>
              <div className="mt-3 bg-black/20 rounded-lg px-3 py-2 font-mono text-sm inline-block">
                npx @ziggie/analyzer init .
              </div>
            </div>
            <Link 
              href="/docs/ziggie-integration-guide"
              className="bg-white/10 hover:bg-white/20 transition px-4 py-2 rounded-lg text-sm font-medium flex-shrink-0"
            >
              Read docs →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
