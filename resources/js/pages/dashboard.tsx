import { Head, Link } from '@inertiajs/react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    ChartContainer,
    ChartTooltipContent,
    type ChartConfig,
} from '@/components/ui/chart';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { dashboard } from '@/routes';
import { show as workspaceShow } from '@/actions/App/Http/Controllers/WorkspaceController';
import { index as workspacesIndex } from '@/routes/workspaces';
import {
    FolderKanban,
    Layers,
    ListTodo,
    CheckCircle2,
    AlertCircle,
} from 'lucide-react';

type RecentTask = {
    id: number;
    title: string;
    status: string;
    priority: string | null;
    due_date: string | null;
    project: {
        name: string;
        slug: string;
        workspace: { name: string; slug: string; id: number } | null;
    } | null;
    created_at: string;
};

type DashboardProps = {
    stats: {
        workspaces_count: number;
        projects_count: number;
        tasks_count: number;
        tasks_done_count: number;
        tasks_in_progress_count: number;
    };
    tasksByStatus: Array<{ status: string; count: number; fill: string }>;
    tasksCompletedByDay: Array<{ date: string; count: number }>;
    recentTasks: RecentTask[];
};

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

const statusChartConfig = {
    count: { label: 'Tasks', color: 'var(--chart-1)' },
} satisfies ChartConfig;

const completedChartConfig = {
    count: { label: 'Completed', color: 'var(--chart-2)' },
} satisfies ChartConfig;

const statusLabels: Record<string, string> = {
    todo: 'Todo',
    in_progress: 'In Progress',
    review: 'Review',
    done: 'Done',
};

const priorityLabels: Record<string, string> = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    urgent: 'Urgent',
};

function StatusBadge({ status }: { status: string }) {
    const variants: Record<string, string> = {
        todo: 'bg-muted text-muted-foreground',
        in_progress: 'bg-primary/10 text-primary',
        review: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
        done: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    };
    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${variants[status] ?? 'bg-muted text-muted-foreground'}`}
        >
            {statusLabels[status] ?? status}
        </span>
    );
}

export default function Dashboard({
    stats,
    tasksByStatus,
    tasksCompletedByDay,
    recentTasks,
}: DashboardProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">
                                Workspaces
                            </CardTitle>
                            <Layers className="text-muted-foreground size-4" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats.workspaces_count}
                            </div>
                            <p className="text-muted-foreground text-xs">
                                Your workspaces
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">
                                Projects
                            </CardTitle>
                            <FolderKanban className="text-muted-foreground size-4" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats.projects_count}
                            </div>
                            <p className="text-muted-foreground text-xs">
                                Total projects
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">
                                Tasks
                            </CardTitle>
                            <ListTodo className="text-muted-foreground size-4" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats.tasks_count}
                            </div>
                            <p className="text-muted-foreground text-xs">
                                All tasks
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">
                                In Progress
                            </CardTitle>
                            <AlertCircle className="text-muted-foreground size-4" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats.tasks_in_progress_count}
                            </div>
                            <p className="text-muted-foreground text-xs">
                                Active tasks
                            </p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium">
                                Completed
                            </CardTitle>
                            <CheckCircle2 className="text-muted-foreground size-4" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {stats.tasks_done_count}
                            </div>
                            <p className="text-muted-foreground text-xs">
                                Done this period
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Tasks by Status</CardTitle>
                            <CardDescription>
                                Distribution across workflow stages
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ChartContainer
                                config={statusChartConfig}
                                className="h-[280px] w-full"
                            >
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={tasksByStatus}
                                        layout="vertical"
                                        margin={{ left: 20, right: 20 }}
                                    >
                                        <CartesianGrid
                                            horizontal={false}
                                            strokeDasharray="3 3"
                                        />
                                        <XAxis type="number" hide />
                                        <YAxis
                                            type="category"
                                            dataKey="status"
                                            width={80}
                                            tickLine={false}
                                            axisLine={false}
                                        />
                                        <Tooltip
                                            content={<ChartTooltipContent />}
                                            cursor={{ fill: 'var(--muted)' }}
                                        />
                                        <Bar
                                            dataKey="count"
                                            fill="var(--color-count)"
                                            radius={[0, 4, 4, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Tasks Completed</CardTitle>
                            <CardDescription>
                                Last 7 days
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ChartContainer
                                config={completedChartConfig}
                                className="h-[280px] w-full"
                            >
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={tasksCompletedByDay}
                                        margin={{ top: 10, bottom: 0 }}
                                    >
                                        <CartesianGrid
                                            vertical={false}
                                            strokeDasharray="3 3"
                                        />
                                        <XAxis
                                            dataKey="date"
                                            tickLine={false}
                                            axisLine={false}
                                        />
                                        <YAxis hide />
                                        <Tooltip
                                            content={<ChartTooltipContent />}
                                            cursor={{ fill: 'var(--muted)' }}
                                        />
                                        <Bar
                                            dataKey="count"
                                            fill="var(--color-count)"
                                            radius={[4, 4, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </ChartContainer>
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Recent Tasks</CardTitle>
                            <CardDescription>
                                Latest tasks across your workspaces
                            </CardDescription>
                        </div>
                        <Link href={workspacesIndex().url}>
                            <span className="text-primary hover:underline text-sm font-medium">
                                View all workspaces
                            </span>
                        </Link>
                    </CardHeader>
                    <CardContent>
                        {recentTasks.length === 0 ? (
                            <div className="text-muted-foreground flex flex-col items-center justify-center py-12 text-center">
                                <ListTodo className="mb-4 size-12 opacity-50" />
                                <p className="font-medium">No tasks yet</p>
                                <p className="text-sm">
                                    Create workspaces and projects to get started
                                </p>
                                <Link
                                    href={workspacesIndex().url}
                                    className="text-primary mt-4 text-sm font-medium hover:underline"
                                >
                                    Go to Workspaces
                                </Link>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Task</TableHead>
                                        <TableHead>Project</TableHead>
                                        <TableHead>Workspace</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Priority</TableHead>
                                        <TableHead className="text-right">
                                            Due Date
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {recentTasks.map((task) => (
                                        <TableRow key={task.id}>
                                            <TableCell className="font-medium">
                                                {task.title}
                                            </TableCell>
                                            <TableCell>
                                                {task.project?.name ?? '—'}
                                            </TableCell>
                                            <TableCell>
                                                {task.project?.workspace ? (
                                                    <Link
                                                        href={workspaceShow({
                                                            workspace:
                                                                task.project
                                                                    .workspace
                                                                    .id,
                                                        }).url}
                                                        className="text-primary hover:underline"
                                                    >
                                                        {
                                                            task.project
                                                                .workspace
                                                                .name
                                                        }
                                                    </Link>
                                                ) : (
                                                    '—'
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <StatusBadge
                                                    status={task.status}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                {task.priority
                                                    ? priorityLabels[
                                                          task.priority
                                                      ] ?? task.priority
                                                    : '—'}
                                            </TableCell>
                                            <TableCell className="text-right text-muted-foreground">
                                                {task.due_date
                                                    ? new Date(
                                                          task.due_date
                                                      ).toLocaleDateString()
                                                    : '—'}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
