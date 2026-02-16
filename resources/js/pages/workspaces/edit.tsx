import { Form, Head, Link, router } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import InputError from '@/components/input-error';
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

type Workspace = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
};

type Props = {
    workspace: Workspace;
    canDelete?: boolean;
};

const breadcrumbs = (workspace: Workspace): BreadcrumbItem[] => [
    { title: 'Workspaces', href: index().url },
    {
        title: workspace.name,
        href: edit({ workspace: workspace.id }).url,
    },
    { title: 'Edit', href: edit({ workspace: workspace.id }).url },
];

export default function WorkspacesEdit({
    workspace,
    canDelete = false,
}: Props) {
    const crumbs = breadcrumbs(workspace);

    return (
        <AppLayout breadcrumbs={crumbs}>
            <Head title={`Edit ${workspace.name}`} />
            <div className="max-w-xl space-y-6 p-4">
                <h1 className="text-2xl font-semibold">
                    Edit Workspace
                </h1>

                <Form
                    {...WorkspaceController.update.form({ workspace: workspace.id })}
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
                                    defaultValue={workspace.name}
                                    required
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
                                    defaultValue={workspace.description ?? ''}
                                    placeholder="A workspace for..."
                                />
                                <InputError message={errors.description} />
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <Button type="submit" disabled={processing}>
                                    {processing ? (
                                        <Spinner className="size-4" />
                                    ) : (
                                        'Save'
                                    )}
                                </Button>
                                <Button variant="outline" asChild>
                                    <Link
                                        href={
                                            WorkspaceController.show({
                                                workspace: workspace.id,
                                            }).url
                                        }
                                    >
                                        Cancel
                                    </Link>
                                </Button>
                                {canDelete && (
                                    <Dialog>
                                        <DialogTrigger asChild>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                className="ml-auto text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            >
                                                Delete Workspace
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent>
                                            <DialogTitle>
                                                Delete workspace?
                                            </DialogTitle>
                                            <DialogDescription>
                                                This will permanently delete
                                                the workspace and all its
                                                projects and tasks.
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
                                                            WorkspaceController.destroy(
                                                                {
                                                                    workspace:
                                                                        workspace.id,
                                                                }
                                                            ).url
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
                        </>
                    )}
                </Form>
            </div>
        </AppLayout>
    );
}
