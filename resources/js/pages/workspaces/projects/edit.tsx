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

type Workspace = { id: number; name: string; slug: string };
type Project = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
};

type Props = {
    workspace: Workspace;
    project: Project;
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
    {
        title: 'Edit',
        href: ProjectController.edit({ workspace: workspace.id, project: project.slug }).url,
    },
];

export default function ProjectsEdit({ workspace, project }: Props) {
    const crumbs = breadcrumbs(workspace, project);

    return (
        <AppLayout breadcrumbs={crumbs}>
            <Head title={`Edit ${project.name}`} />
            <div className="max-w-xl space-y-6 p-4">
                <h1 className="text-2xl font-semibold">Edit Project</h1>

                <Form
                    {...ProjectController.update.form({
                        workspace: workspace.id,
                        project: project.slug,
                    })}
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
                                    defaultValue={project.name}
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
                                    defaultValue={project.description ?? ''}
                                    placeholder="What is this project about?"
                                />
                                <InputError message={errors.description} />
                            </div>

                            <div className="flex gap-2">
                                <Button type="submit" disabled={processing}>
                                    {processing ? (
                                        <Spinner className="size-4" />
                                    ) : (
                                        'Save'
                                    )}
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link
                                        href={ProjectController.show({
                                            workspace: workspace.id,
                                            project: project.slug,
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
