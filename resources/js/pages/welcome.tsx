import { Head, Link, usePage } from '@inertiajs/react';
import { CheckCircle2, FolderKanban, Layers, ListTodo } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { dashboard, home, login, register } from '@/routes';

export default function Welcome({ canRegister = true }: { canRegister?: boolean }) {
    const { auth, name } = usePage<{ auth: { user: { name: string } | null }; name: string }>().props;
    const appName = name || 'Project Manager';

    return (
        <>
            <Head title="Welcome">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600"
                    rel="stylesheet"
                />
            </Head>
            <div className="flex min-h-screen flex-col bg-background">
                <header className="border-b border-border/50">
                    <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
                        <Link
                            href={home().url}
                            className="flex items-center gap-2 font-semibold text-foreground"
                        >
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                                <Layers className="size-5" />
                            </div>
                            {appName}
                        </Link>
                        <nav className="flex items-center gap-2">
                            {auth.user ? (
                                <Button asChild>
                                    <Link href={dashboard().url}>Dashboard</Link>
                                </Button>
                            ) : (
                                <>
                                    <Button variant="ghost" asChild>
                                        <Link href={login().url}>Log in</Link>
                                    </Button>
                                    {canRegister && (
                                        <Button asChild>
                                            <Link href={register().url}>
                                                Get started
                                            </Link>
                                        </Button>
                                    )}
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                <main className="flex flex-1 flex-col items-center justify-center px-4 py-16 sm:px-6 lg:px-8">
                    <div className="mx-auto max-w-3xl text-center">
                        <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                            Organize projects.
                            <br />
                            <span className="text-primary">
                                Collaborate with your team.
                            </span>
                        </h1>
                        <p className="mt-6 text-lg text-muted-foreground">
                            Create workspaces, manage projects, and track tasks in
                            one place. Simple, focused, and built for teams that ship.
                        </p>
                        {!auth.user && (
                            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                                <Button size="lg" asChild>
                                    <Link href={register().url}>
                                        Create free account
                                    </Link>
                                </Button>
                                <Button size="lg" variant="outline" asChild>
                                    <Link href={login().url}>Log in</Link>
                                </Button>
                            </div>
                        )}
                        {auth.user && (
                            <div className="mt-10">
                                <Button size="lg" asChild>
                                    <Link href={dashboard().url}>
                                        Go to Dashboard
                                    </Link>
                                </Button>
                            </div>
                        )}
                    </div>

                    <div className="mx-auto mt-24 grid max-w-5xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
                        <div className="rounded-xl border border-border bg-card p-6">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <Layers className="size-5" />
                            </div>
                            <h3 className="mt-4 font-medium">Workspaces</h3>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Separate teams and clients into workspaces with
                                role-based access.
                            </p>
                        </div>
                        <div className="rounded-xl border border-border bg-card p-6">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <FolderKanban className="size-5" />
                            </div>
                            <h3 className="mt-4 font-medium">Projects</h3>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Track progress with status, dates, and member
                                assignments.
                            </p>
                        </div>
                        <div className="rounded-xl border border-border bg-card p-6">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <ListTodo className="size-5" />
                            </div>
                            <h3 className="mt-4 font-medium">Tasks</h3>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Prioritize work, set due dates, and break down
                                into subtasks.
                            </p>
                        </div>
                        <div className="rounded-xl border border-border bg-card p-6">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <CheckCircle2 className="size-5" />
                            </div>
                            <h3 className="mt-4 font-medium">Stay in sync</h3>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Comments, activity logs, and notifications keep
                                everyone aligned.
                            </p>
                        </div>
                    </div>
                </main>

                <footer className="border-t border-border/50 py-6">
                    <div className="mx-auto max-w-6xl px-4 text-center text-sm text-muted-foreground">
                        {appName} — Task & project management for modern teams
                    </div>
                </footer>
            </div>
        </>
    );
}
