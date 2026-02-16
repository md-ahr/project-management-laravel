import { Form, Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import InputError from '@/components/input-error';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { index, create } from '@/routes/workspaces';
import WorkspaceController from '@/actions/App/Http/Controllers/WorkspaceController';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Workspaces', href: index().url },
    { title: 'Create', href: create().url },
];

export default function WorkspacesCreate() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create Workspace" />
            <div className="max-w-xl space-y-6 p-4">
                <h1 className="text-2xl font-semibold">Create Workspace</h1>

                <Form
                    {...WorkspaceController.store.form()}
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
                                    placeholder="My Workspace"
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
                                    placeholder="A workspace for..."
                                />
                                <InputError message={errors.description} />
                            </div>

                            <div className="flex gap-2">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                >
                                    {processing ? (
                                        <Spinner className="size-4" />
                                    ) : (
                                        'Create'
                                    )}
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link href={index().url}>Cancel</Link>
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </AppLayout>
    );
}
