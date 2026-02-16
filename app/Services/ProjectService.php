<?php

namespace App\Services;

use App\Enums\ProjectRole;
use App\Enums\ProjectStatus;
use App\Models\Project;
use App\Models\User;
use App\Models\Workspace;

class ProjectService
{
    public function create(Workspace $workspace, User $user, array $data): Project
    {
        $project = Project::create([
            'workspace_id' => $workspace->id,
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
            'owner_id' => $user->id,
            'status' => ProjectStatus::Active->value,
        ]);

        $project->members()->attach($user->id, [
            'role' => ProjectRole::Manager->value,
        ]);

        return $project;
    }

    public function update(Project $project, array $data): Project
    {
        $project->update([
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
        ]);

        return $project->fresh();
    }
}
