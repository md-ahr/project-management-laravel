import { Form, Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import InputError from '@/components/input-error';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { index, show } from '@/routes/workspaces';
import ProjectController from '@/actions/App/Http/Controllers/ProjectController';
import TaskController from '@/actions/App/Http/Controllers/TaskController';

type Workspace = { id: number; name: string; slug: string };
type Project = { id: number; name: string; slug: string };
type Task = {
    id: number;
    title: string;
    description: string;
    status: string;
    priority: string;
    due_date: string | null;
};

type Props = {
    workspace: Workspace;
    project: Project;
    task: Task;
};

const breadcrumbs = (
    workspace: Workspace,
    project: Project,
    task: Task
): BreadcrumbItem[] => [
    { title: 'Workspaces', href: index().url },
    { title: workspace.name, href: show({ workspace: workspace.id }).url },
    {
        title: project.name,
        href: ProjectController.show({ workspace: workspace.id, project: project.slug }).url,
    },
    {
        title: task.title,
        href: TaskController.show({ workspace: workspace.id, project: project.slug, task: task.id }).url,
    },
    {
        title: 'Edit',
        href: TaskController.edit({ workspace: workspace.id, project: project.slug, task: task.id }).url,
    },
];

const statusOptions = [
    { value: 'todo', label: 'Todo' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'review', label: 'Review' },
    { value: 'done', label: 'Done' },
];

const priorityOptions = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'urgent', label: 'Urgent' },
];

export default function TasksEdit({ workspace, project, task }: Props) {
    const crumbs = breadcrumbs(workspace, project, task);

    return (
        <AppLayout breadcrumbs={crumbs}>
            <Head title={`Edit ${task.title}`} />
            <div className="max-w-xl space-y-6 p-4">
                <h1 className="text-2xl font-semibold">Edit Task</h1>

                <Form
                    {...TaskController.update.form({
                        workspace: workspace.id,
                        project: project.slug,
                        task: task.id,
                    })}
                    className="space-y-6"
                    options={{ preserveScroll: true }}
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="title">Title</Label>
                                <Input
                                    id="title"
                                    name="title"
                                    required
                                    defaultValue={task.title}
                                    autoFocus
                                />
                                <InputError message={errors.title} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Input
                                    id="description"
                                    name="description"
                                    defaultValue={task.description}
                                />
                                <InputError message={errors.description} />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="status">Status</Label>
                                    <select
                                        id="status"
                                        name="status"
                                        defaultValue={task.status}
                                        className="border-input flex h-9 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs"
                                    >
                                        {statusOptions.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.status} />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="priority">Priority</Label>
                                    <select
                                        id="priority"
                                        name="priority"
                                        defaultValue={task.priority}
                                        className="border-input flex h-9 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs"
                                    >
                                        {priorityOptions.map((opt) => (
                                            <option key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.priority} />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="due_date">Due date</Label>
                                <Input
                                    id="due_date"
                                    name="due_date"
                                    type="date"
                                    defaultValue={task.due_date ?? ''}
                                />
                                <InputError message={errors.due_date} />
                            </div>

                            <div className="flex gap-2">
                                <Button type="submit" disabled={processing}>
                                    {processing ? (
                                        <Spinner className="size-4" />
                                    ) : (
                                        'Update Task'
                                    )}
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link
                                        href={TaskController.show({
                                            workspace: workspace.id,
                                            project: project.slug,
                                            task: task.id,
                                        }).url}
                                    >
                                        Cancel
                                    </Link>
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </AppLayout>
    );
}
