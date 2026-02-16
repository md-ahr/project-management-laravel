import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { create, index } from '@/routes/workspaces';
import { show } from '@/actions/App/Http/Controllers/WorkspaceController';

type Workspace = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    owner: { id: number; name: string; email: string };
    projects_count: number;
};

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Workspaces', href: index().url },
];

export default function WorkspacesIndex({
    workspaces,
}: {
    workspaces: Workspace[];
}) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Workspaces" />
            <div className="flex h-full flex-1 flex-col gap-4 p-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold">Workspaces</h1>
                    <Button asChild>
                        <Link href={create().url}>
                            <Plus className="size-4" />
                            New Workspace
                        </Link>
                    </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {workspaces.length === 0 ? (
                        <Card className="col-span-full">
                            <CardHeader>
                                <CardTitle>No workspaces yet</CardTitle>
                                <CardDescription>
                                    Create your first workspace to get started
                                    organizing projects and tasks.
                                </CardDescription>
                                <Button asChild className="mt-4">
                                    <Link href={create().url}>
                                        <Plus className="size-4" />
                                        Create Workspace
                                    </Link>
                                </Button>
                            </CardHeader>
                        </Card>
                    ) : (
                        workspaces.map((workspace) => (
                            <Link
                                key={workspace.id}
                                href={show({ workspace: workspace.id }).url}
                                prefetch
                            >
                                <Card className="transition-colors hover:bg-muted/50">
                                    <CardHeader>
                                        <CardTitle>{workspace.name}</CardTitle>
                                        <CardDescription>
                                            {workspace.description ||
                                                'No description'}
                                        </CardDescription>
                                        <p className="text-muted-foreground text-sm">
                                            {workspace.projects_count} project
                                            {workspace.projects_count !== 1
                                                ? 's'
                                                : ''}{' '}
                                            · by {workspace.owner.name}
                                        </p>
                                    </CardHeader>
                                </Card>
                            </Link>
                        ))
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
