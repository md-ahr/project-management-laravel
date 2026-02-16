<?php

namespace App\Services;

use App\Enums\TaskPriority;
use App\Enums\TaskStatus;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use Carbon\Carbon;

class TaskService
{
    public function create(Project $project, User $user, array $data): Task
    {
        $task = Task::create([
            'project_id' => $project->id,
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'status' => $data['status'] ?? TaskStatus::Todo->value,
            'priority' => $data['priority'] ?? TaskPriority::Medium->value,
            'due_date' => isset($data['due_date']) ? Carbon::parse($data['due_date']) : null,
            'created_by' => $user->id,
            'order' => $project->tasks()->max('order') + 1,
        ]);

        return $task;
    }

    public function update(Task $task, array $data): Task
    {
        $task->update([
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'status' => $data['status'],
            'priority' => $data['priority'],
            'due_date' => isset($data['due_date']) ? Carbon::parse($data['due_date']) : null,
            'completed_at' => $data['status'] === TaskStatus::Done->value ? now() : null,
        ]);

        return $task->fresh();
    }
}
