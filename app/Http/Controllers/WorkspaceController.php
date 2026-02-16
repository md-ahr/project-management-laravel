<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreWorkspaceRequest;
use App\Http\Requests\UpdateWorkspaceRequest;
use App\Models\Workspace;
use App\Services\WorkspaceService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class WorkspaceController extends Controller
{
    public function __construct(
        private WorkspaceService $workspaceService
    ) {}

    public function index(): Response
    {
        $this->authorize('viewAny', Workspace::class);

        $workspaces = Workspace::query()
            ->where(function ($q) {
                $userId = auth()->id();
                $q->where('owner_id', $userId)
                    ->orWhereHas('users', fn ($q2) => $q2->where('user_id', $userId));
            })
            ->with('owner:id,name,email')
            ->withCount('projects')
            ->get();

        return Inertia::render('workspaces/index', [
            'workspaces' => $workspaces,
        ]);
    }

    public function create(): Response
    {
        $this->authorize('create', Workspace::class);

        return Inertia::render('workspaces/create');
    }

    public function store(StoreWorkspaceRequest $request): RedirectResponse
    {
        $this->authorize('create', Workspace::class);

        $workspace = $this->workspaceService->create(auth()->user(), $request->validated());

        return redirect()->route('workspaces.show', $workspace)
            ->with('success', 'Workspace created successfully.');
    }

    public function show(Workspace $workspace): Response
    {
        $this->authorize('view', $workspace);

        $workspace->load(['owner:id,name,email', 'projects' => fn ($q) => $q->withCount('tasks')]);

        return Inertia::render('workspaces/show', [
            'workspace' => $workspace,
            'canDelete' => request()->user()->can('delete', $workspace),
        ]);
    }

    public function edit(Workspace $workspace): Response
    {
        $this->authorize('update', $workspace);

        return Inertia::render('workspaces/edit', [
            'workspace' => $workspace,
            'canDelete' => request()->user()->can('delete', $workspace),
        ]);
    }

    public function update(UpdateWorkspaceRequest $request, Workspace $workspace): RedirectResponse
    {
        $this->authorize('update', $workspace);

        $workspace->update($request->validated());

        return redirect()->route('workspaces.show', $workspace)
            ->with('success', 'Workspace updated successfully.');
    }

    public function destroy(Workspace $workspace): RedirectResponse
    {
        $this->authorize('delete', $workspace);

        $workspace->delete();

        return redirect()->route('workspaces.index')
            ->with('success', 'Workspace deleted successfully.');
    }
}
