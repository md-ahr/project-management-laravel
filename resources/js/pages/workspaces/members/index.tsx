import { Form, Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Card,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import InputError from '@/components/input-error';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';
import { index } from '@/routes/workspaces';
import members from '@/routes/workspaces/members';
import WorkspaceMemberController from '@/actions/App/Http/Controllers/WorkspaceMemberController';

type User = {
    id: number;
    name: string;
    email: string;
    pivot: { role: string; joined_at: string | null };
};

type Workspace = {
    id: number;
    name: string;
    users: User[];
};

const breadcrumbs = (workspace: Workspace): BreadcrumbItem[] => [
    { title: 'Workspaces', href: index().url },
    {
        title: workspace.name,
        href: `/workspaces/${workspace.id}`,
    },
    { title: 'Members', href: members.index({ workspace: workspace.id }).url },
];

export default function WorkspaceMembersIndex({
    workspace,
}: {
    workspace: Workspace;
}) {
    const crumbs = breadcrumbs(workspace);

    return (
        <AppLayout breadcrumbs={crumbs}>
            <Head title={`${workspace.name} - Members`} />
            <div className="flex h-full flex-1 flex-col gap-6 p-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-semibold">Members</h1>
                    <Button variant="outline" asChild>
                        <Link href={`/workspaces/${workspace.id}`}>
                            Back to Workspace
                        </Link>
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Invite Member</CardTitle>
                        <CardDescription>
                            Add a user by email. They must already have an
                            account.
                        </CardDescription>
                        <Form
                            {...WorkspaceMemberController.store.form({
                                workspace: workspace.id,
                            })}
                            className="mt-4 flex flex-wrap gap-4"
                            options={{ preserveScroll: true }}
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="flex-1 space-y-2 min-w-[200px]">
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            name="email"
                                            type="email"
                                            placeholder="user@example.com"
                                            required
                                        />
                                        <InputError message={errors.email} />
                                    </div>
                                    <div className="space-y-2 w-[140px]">
                                        <Label htmlFor="role">Role</Label>
                                        <select
                                            id="role"
                                            name="role"
                                            defaultValue="member"
                                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                        >
                                            <option value="admin">Admin</option>
                                            <option value="member">Member</option>
                                            <option value="viewer">Viewer</option>
                                        </select>
                                        <InputError message={errors.role} />
                                    </div>
                                    <div className="flex items-end">
                                        <Button type="submit" disabled={processing}>
                                            {processing ? (
                                                <Spinner className="size-4" />
                                            ) : (
                                                'Invite'
                                            )}
                                        </Button>
                                    </div>
                                </>
                            )}
                        </Form>
                    </CardHeader>
                </Card>

                <div>
                    <h2 className="mb-3 text-lg font-medium">Current Members</h2>
                    <div className="space-y-2">
                        {workspace.users.map((user) => (
                            <Card key={user.id}>
                                <CardHeader className="flex flex-row items-center justify-between py-4">
                                    <div>
                                        <CardTitle className="text-base">
                                            {user.name}
                                        </CardTitle>
                                        <CardDescription>
                                            {user.email} · {user.pivot.role}
                                        </CardDescription>
                                    </div>
                                    {user.pivot.role !== 'owner' && (
                                        <Form
                                            {...WorkspaceMemberController.destroy.form({
                                                workspace: workspace.id,
                                                user: user.id,
                                            })}
                                            className="inline"
                                        >
                                            {({ processing }) => (
                                                <Button
                                                    type="submit"
                                                    variant="destructive"
                                                    size="sm"
                                                    disabled={processing}
                                                >
                                                    {processing ? (
                                                        <Spinner className="size-4" />
                                                    ) : (
                                                        'Remove'
                                                    )}
                                                </Button>
                                            )}
                                        </Form>
                                    )}
                                </CardHeader>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
