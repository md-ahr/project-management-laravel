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

type Workspace = {
    id: number;
    name: string;
    slug: string;
};

type Props = {
    workspace: Workspace;
};

const breadcrumbs = (workspace: Workspace): BreadcrumbItem[] => [
    { title: 'Workspaces', href: index().url },
    { title: workspace.name, href: show({ workspace: workspace.id }).url },
    { title: 'New Project', href: ProjectController.create({ workspace: workspace.id }).url },
];

export default function ProjectsCreate({ workspace }: Props) {
    const crumbs = breadcrumbs(workspace);

    return (
        <AppLayout breadcrumbs={crumbs}>
            <Head title={`New Project · ${workspace.name}`} />
            <div className="max-w-xl space-y-6 p-4">
                <h1 className="text-2xl font-semibold">
                    New Project in {workspace.name}
                </h1>

                <Form
                    {...ProjectController.store.form({ workspace: workspace.id })}
                    className="space-y-6"
                    options={{ preserveScroll: true }}
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="name">Name</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    required
                                    placeholder="My Project"
                                    autoFocus
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">
                                    Description (optional)
                                </Label>
                                <Input
                                    id="description"
                                    name="description"
                                    placeholder="What is this project about?"
                                />
                                <InputError message={errors.description} />
                            </div>

                            <div className="flex gap-2">
                                <Button type="submit" disabled={processing}>
                                    {processing ? (
                                        <Spinner className="size-4" />
                                    ) : (
                                        'Create Project'
                                    )}
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link
                                        href={show({ workspace: workspace.id }).url}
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
