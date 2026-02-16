import { Head, Link, router } from '@inertiajs/react';
import { FolderKanban, Pencil, Plus, Trash2, Users } from 'lucide-react';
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
import { index, edit } from '@/routes/workspaces';
import WorkspaceController from '@/actions/App/Http/Controllers/WorkspaceController';
import members from '@/routes/workspaces/members';
import { show } from '@/actions/App/Http/Controllers/WorkspaceController';
import ProjectController from '@/actions/App/Http/Controllers/ProjectController';

type Project = {
    id: number;
    name: string;
    slug: string;
    tasks_count: number;
};

type Workspace = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    owner: { id: number; name: string; email: string };
    projects: Project[];
};

const breadcrumbs = (workspace: Workspace): BreadcrumbItem[] => [
    { title: 'Workspaces', href: index().url },
    {
        title: workspace.name,
        href: show({ workspace: workspace.id }).url,
    },
];

type Props = {
    workspace: Workspace;
    canDelete?: boolean;
};

export default function WorkspacesShow({
    workspace,
    canDelete = false,
}: Props) {
    const crumbs = breadcrumbs(workspace);

    return (
        <AppLayout breadcrumbs={crumbs}>
            <Head title={workspace.name} />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold">
                            {workspace.name}
                        </h1>
                        <p className="text-muted-foreground">
                            {workspace.description || 'No description'}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button variant="outline" asChild>
                            <Link href={edit({ workspace: workspace.id }).url}>
                                <Pencil className="size-4" />
                                Edit
                            </Link>
                        </Button>
                        <Button variant="outline" asChild>
                            <Link href={members.index({ workspace: workspace.id }).url}>
                                <Users className="size-4" />
                                Members
                            </Link>
                        </Button>
                        {canDelete && (
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button variant="outline">
                                        <Trash2 className="size-4 text-destructive" />
                                        Delete
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogTitle>Delete workspace?</DialogTitle>
                                    <DialogDescription>
                                        This will permanently delete the
                                        workspace and all its projects and
                                        tasks. This action cannot be undone.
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
                                                    WorkspaceController.destroy({
                                                        workspace: workspace.id,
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
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-lg font-medium">Projects</h2>
                        <Button asChild size="sm">
                            <Link
                                href={ProjectController.create({ workspace: workspace.id }).url}
                            >
                                <Plus className="size-4" />
                                New Project
                            </Link>
                        </Button>
                    </div>
                    {workspace.projects.length === 0 ? (
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FolderKanban className="size-5" />
                                    No projects yet
                                </CardTitle>
                                <CardDescription>
                                    Create your first project to start organizing tasks.
                                </CardDescription>
                                <Button asChild className="mt-4">
                                    <Link
                                        href={ProjectController.create({ workspace: workspace.id }).url}
                                    >
                                        <Plus className="size-4" />
                                        Create Project
                                    </Link>
                                </Button>
                            </CardHeader>
                        </Card>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {workspace.projects.map((proj) => (
                                <Link
                                    key={proj.id}
                                    href={ProjectController.show({
                                        workspace: workspace.id,
                                        project: proj.slug,
                                    }).url}
                                    prefetch
                                >
                                    <Card className="transition-colors hover:bg-muted/50">
                                        <CardHeader>
                                            <CardTitle>{proj.name}</CardTitle>
                                            <CardDescription>
                                                {proj.tasks_count} task
                                                {proj.tasks_count !== 1
                                                    ? 's'
                                                    : ''}
                                            </CardDescription>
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
