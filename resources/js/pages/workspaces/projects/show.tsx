import { Head, Link, router } from '@inertiajs/react';
import { ListTodo, Pencil, Plus, FolderKanban, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { index, show } from '@/routes/workspaces';
import ProjectController from '@/actions/App/Http/Controllers/ProjectController';
import TaskController from '@/actions/App/Http/Controllers/TaskController';

type Task = {
    id: number;
    title: string;
    description: string | null;
    status: string;
    priority: string;
    due_date: string | null;
    created_by: { id: number; name: string } | null;
};

type Project = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    tasks: Task[];
};

type Workspace = {
    id: number;
    name: string;
    slug: string;
};

type Props = {
    workspace: Workspace;
    project: Project;
    canDelete?: boolean;
};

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

const breadcrumbs = (workspace: Workspace, project: Project): BreadcrumbItem[] => [
    { title: 'Workspaces', href: index().url },
    { title: workspace.name, href: show({ workspace: workspace.id }).url },
    {
        title: project.name,
        href: ProjectController.show({ workspace: workspace.id, project: project.slug }).url,
    },
];

export default function ProjectsShow({
    workspace,
    project,
    canDelete = false,
}: Props) {
    const crumbs = breadcrumbs(workspace, project);

    return (
        <AppLayout breadcrumbs={crumbs}>
            <Head title={`${project.name} · ${workspace.name}`} />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold">{project.name}</h1>
                        <p className="text-muted-foreground">
                            {project.description || 'No description'}
                        </p>
                        <Link
                            href={show({ workspace: workspace.id }).url}
                            className="text-muted-foreground mt-2 inline-flex items-center gap-1 text-sm hover:underline"
                        >
                            <FolderKanban className="size-4" />
                            {workspace.name}
                        </Link>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" asChild>
                            <Link
                                href={ProjectController.edit({
                                    workspace: workspace.id,
                                    project: project.slug,
                                }).url}
                            >
                                <Pencil className="size-4" />
                                Edit
                            </Link>
                        </Button>
                        <Button asChild size="sm">
                            <Link
                                href={TaskController.create({
                                    workspace: workspace.id,
                                    project: project.slug,
                                }).url}
                            >
                                <Plus className="size-4" />
                                New Task
                            </Link>
                        </Button>
                        {canDelete && (
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button variant="outline" size="sm">
                                        <Trash2 className="size-4 text-destructive" />
                                        Delete
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogTitle>
                                        Delete project?
                                    </DialogTitle>
                                    <DialogDescription>
                                        This will permanently delete the
                                        project and all its tasks.
                                    </DialogDescription>
                                    <DialogFooter>
                                        <DialogClose asChild>
                                            <Button variant="outline">
                                                Cancel
                                            </Button>
                                        </DialogClose>
                                        <Button
                                            variant="destructive"
                                            onClick={() =>
                                                router.delete(
                                                    ProjectController.destroy({
                                                        workspace: workspace.id,
                                                        project: project.slug,
                                                    }).url
                                                )
                                            }
                                        >
                                            Delete
                                        </Button>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        )}
                    </div>
                </div>

                <div>
                    <h2 className="mb-3 text-lg font-medium">Tasks</h2>
                    {project.tasks.length === 0 ? (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <ListTodo className="size-5" />
                                    No tasks yet
                                </CardTitle>
                                <CardDescription>
                                    Create your first task to get started.
                                </CardDescription>
                                <Button asChild className="mt-4">
                                    <Link
                                        href={TaskController.create({
                                            workspace: workspace.id,
                                            project: project.slug,
                                        }).url}
                                    >
                                        <Plus className="size-4" />
                                        Create Task
                                    </Link>
                                </Button>
                            </CardHeader>
                        </Card>
                    ) : (
                        <div className="space-y-2">
                            {project.tasks.map((task) => (
                                <Link
                                    key={task.id}
                                    href={TaskController.show({
                                        workspace: workspace.id,
                                        project: project.slug,
                                        task: task.id,
                                    }).url}
                                    prefetch
                                >
                                    <Card className="transition-colors hover:bg-muted/50">
                                        <CardHeader className="py-3">
                                            <div className="flex items-start justify-between gap-4">
                                                <div>
                                                    <CardTitle className="text-base">
                                                        {task.title}
                                                    </CardTitle>
                                                    <CardDescription className="mt-1 flex flex-wrap items-center gap-2">
                                                        <span
                                                            className="inline-flex rounded-full bg-muted px-2 py-0.5 text-xs"
                                                        >
                                                            {statusLabels[task.status] ?? task.status}
                                                        </span>
                                                        <span>
                                                            {priorityLabels[task.priority] ?? task.priority}
                                                        </span>
                                                        {task.due_date && (
                                                            <span>
                                                                Due{' '}
                                                                {new Date(
                                                                    task.due_date
                                                                ).toLocaleDateString()}
                                                            </span>
                                                        )}
                                                    </CardDescription>
                                                </div>
                                            </div>
                                        </CardHeader>
                                    </Card>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
