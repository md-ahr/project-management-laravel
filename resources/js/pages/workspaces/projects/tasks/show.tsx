import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
    created_at: string;
};

type Project = { id: number; name: string; slug: string };
type Workspace = { id: number; name: string; slug: string };

type Props = {
    workspace: Workspace;
    project: Project;
    task: Task;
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

const breadcrumbs = (
    workspace: Workspace,
    project: Project
): BreadcrumbItem[] => [
    { title: 'Workspaces', href: index().url },
    { title: workspace.name, href: show({ workspace: workspace.id }).url },
    {
        title: project.name,
        href: ProjectController.show({ workspace: workspace.id, project: project.slug }).url,
    },
];

function handleDelete(workspace: Workspace, project: Project, task: Task) {
    router.delete(
        TaskController.destroy({
            workspace: workspace.id,
            project: project.slug,
            task: task.id,
        }).url
    );
}

export default function TasksShow({ workspace, project, task }: Props) {
    const crumbs = breadcrumbs(workspace, project);

    return (
        <AppLayout breadcrumbs={crumbs}>
            <Head title={`${task.title} · ${project.name}`} />
            <div className="mx-auto max-w-2xl space-y-6 p-4">
                <div className="flex items-start justify-between gap-4">
                    <h1 className="text-2xl font-semibold">{task.title}</h1>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" asChild>
                            <Link
                                href={TaskController.edit({
                                    workspace: workspace.id,
                                    project: project.slug,
                                    task: task.id,
                                }).url}
                            >
                                <Pencil className="size-4" />
                                Edit
                            </Link>
                        </Button>
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button variant="outline" size="sm">
                                    <Trash2 className="size-4 text-destructive" />
                                    Delete
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogTitle>Delete task?</DialogTitle>
                                <DialogDescription>
                                    This action cannot be undone. The task will
                                    be permanently deleted.
                                </DialogDescription>
                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Button variant="outline">Cancel</Button>
                                    </DialogClose>
                                    <Button
                                        variant="destructive"
                                        onClick={() =>
                                            handleDelete(
                                                workspace,
                                                project,
                                                task
                                            )
                                        }
                                    >
                                        Delete
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <div className="flex flex-wrap gap-2">
                            <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-sm">
                                {statusLabels[task.status] ?? task.status}
                            </span>
                            <span className="text-muted-foreground text-sm">
                                {priorityLabels[task.priority] ?? task.priority}{' '}
                                priority
                            </span>
                            {task.due_date && (
                                <span className="text-muted-foreground text-sm">
                                    Due{' '}
                                    {new Date(
                                        task.due_date
                                    ).toLocaleDateString()}
                                </span>
                            )}
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {task.description ? (
                            <p className="text-muted-foreground whitespace-pre-wrap">
                                {task.description}
                            </p>
                        ) : (
                            <p className="text-muted-foreground italic">
                                No description
                            </p>
                        )}
                        <div className="text-muted-foreground border-t pt-4 text-sm">
                            Created by {task.created_by?.name ?? 'Unknown'} on{' '}
                            {new Date(
                                task.created_at
                            ).toLocaleDateString()}
                        </div>
                    </CardContent>
                </Card>

                <Button variant="ghost" asChild>
                    <Link
                        href={ProjectController.show({
                            workspace: workspace.id,
                            project: project.slug,
                        }).url}
                    >
                        ← Back to {project.name}
                    </Link>
                </Button>
            </div>
        </AppLayout>
    );
}
