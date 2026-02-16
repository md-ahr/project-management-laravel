<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreProjectRequest;
use App\Http\Requests\UpdateProjectRequest;
use App\Models\Project;
use App\Models\Workspace;
use App\Services\ProjectService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ProjectController extends Controller
{
    public function __construct(
        private ProjectService $projectService
    ) {}

    public function show(\Illuminate\Http\Request $request, Workspace $workspace, Project $project): Response
    {
        $this->authorize('view', $project);

        $project->load([
            'workspace:id,name,slug',
            'tasks' => fn ($q) => $q->whereNull('parent_task_id')
                ->with('creator:id,name')
                ->orderBy('order')
                ->orderBy('created_at'),
        ]);

        return Inertia::render('workspaces/projects/show', [
            'workspace' => [
                'id' => $workspace->id,
                'name' => $workspace->name,
                'slug' => $workspace->slug,
            ],
            'project' => [
                'id' => $project->id,
                'name' => $project->name,
                'slug' => $project->slug,
                'description' => $project->description,
                'tasks' => $project->tasks->map(fn ($t) => [
                    'id' => $t->id,
                    'title' => $t->title,
                    'description' => $t->description,
                    'status' => $t->status,
                    'priority' => $t->priority,
                    'due_date' => $t->due_date?->toISOString(),
                    'created_by' => $t->creator ? ['id' => $t->creator->id, 'name' => $t->creator->name] : null,
                ]),
            ],
            'canDelete' => $request->user()->can('delete', $project),
        ]);
    }

    public function create(Workspace $workspace): Response
    {
        $this->authorize('createProject', $workspace);

        return Inertia::render('workspaces/projects/create', [
            'workspace' => [
                'id' => $workspace->id,
                'name' => $workspace->name,
                'slug' => $workspace->slug,
            ],
        ]);
    }

    public function store(StoreProjectRequest $request, Workspace $workspace): RedirectResponse
    {
        $this->authorize('createProject', $workspace);

        $project = $this->projectService->create(
            $workspace,
            $request->user(),
            $request->validated()
        );

        return redirect()->route('workspaces.show', $workspace)
            ->with('success', 'Project created successfully.');
    }

    public function edit(Workspace $workspace, Project $project): Response
    {
        $this->authorize('update', $project);

        return Inertia::render('workspaces/projects/edit', [
            'workspace' => [
                'id' => $workspace->id,
                'name' => $workspace->name,
                'slug' => $workspace->slug,
            ],
            'project' => [
                'id' => $project->id,
                'name' => $project->name,
                'slug' => $project->slug,
                'description' => $project->description,
            ],
        ]);
    }

    public function update(UpdateProjectRequest $request, Workspace $workspace, Project $project): RedirectResponse
    {
        $this->projectService->update($project, $request->validated());

        return redirect()
            ->route('workspaces.projects.show', [$workspace, $project])
            ->with('success', 'Project updated successfully.');
    }

    public function destroy(Workspace $workspace, Project $project): RedirectResponse
    {
        $this->authorize('delete', $project);

        $project->delete();

        return redirect()
            ->route('workspaces.show', $workspace)
            ->with('success', 'Project deleted successfully.');
    }
}
