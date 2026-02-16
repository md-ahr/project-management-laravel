<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Models\Project;
use App\Models\Task;
use App\Models\Workspace;
use App\Services\TaskService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class TaskController extends Controller
{
    public function __construct(
        private TaskService $taskService
    ) {}

    public function create(Workspace $workspace, Project $project): Response
    {
        $this->authorize('update', $project);

        return Inertia::render('workspaces/projects/tasks/create', [
            'workspace' => [
                'id' => $workspace->id,
                'name' => $workspace->name,
                'slug' => $workspace->slug,
            ],
            'project' => [
                'id' => $project->id,
                'name' => $project->name,
                'slug' => $project->slug,
            ],
        ]);
    }

    public function store(StoreTaskRequest $request, Workspace $workspace, Project $project): RedirectResponse
    {
        $this->authorize('update', $project);

        $task = $this->taskService->create(
            $project,
            $request->user(),
            $request->validated()
        );

        return redirect()
            ->route('workspaces.projects.show', [$workspace, $project])
            ->with('success', 'Task created successfully.');
    }

    public function show(Workspace $workspace, Project $project, Task $task): Response
    {
        $this->authorize('view', $task);

        $task->load(['creator:id,name', 'project.workspace:id,name,slug']);

        return Inertia::render('workspaces/projects/tasks/show', [
            'workspace' => [
                'id' => $workspace->id,
                'name' => $workspace->name,
                'slug' => $workspace->slug,
            ],
            'project' => [
                'id' => $project->id,
                'name' => $project->name,
                'slug' => $project->slug,
            ],
            'task' => [
                'id' => $task->id,
                'title' => $task->title,
                'description' => $task->description,
                'status' => $task->status,
                'priority' => $task->priority,
                'due_date' => $task->due_date?->toISOString(),
                'created_by' => $task->creator ? ['id' => $task->creator->id, 'name' => $task->creator->name] : null,
                'created_at' => $task->created_at->toISOString(),
            ],
        ]);
    }

    public function edit(Workspace $workspace, Project $project, Task $task): Response
    {
        $this->authorize('update', $task);

        return Inertia::render('workspaces/projects/tasks/edit', [
            'workspace' => [
                'id' => $workspace->id,
                'name' => $workspace->name,
                'slug' => $workspace->slug,
            ],
            'project' => [
                'id' => $project->id,
                'name' => $project->name,
                'slug' => $project->slug,
            ],
            'task' => [
                'id' => $task->id,
                'title' => $task->title,
                'description' => $task->description ?? '',
                'status' => $task->status,
                'priority' => $task->priority,
                'due_date' => $task->due_date?->format('Y-m-d'),
            ],
        ]);
    }

    public function update(UpdateTaskRequest $request, Workspace $workspace, Project $project, Task $task): RedirectResponse
    {
        $this->authorize('update', $task);

        $this->taskService->update($task, $request->validated());

        return redirect()
            ->route('workspaces.projects.tasks.show', [$workspace, $project, $task])
            ->with('success', 'Task updated successfully.');
    }

    public function destroy(Workspace $workspace, Project $project, Task $task): RedirectResponse
    {
        $this->authorize('delete', $task);

        $task->delete();

        return redirect()
            ->route('workspaces.projects.show', [$workspace, $project])
            ->with('success', 'Task deleted successfully.');
    }
}
