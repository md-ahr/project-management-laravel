<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\User;
use App\Models\Workspace;

class ProjectPolicy
{
    public function viewAny(User $user, Workspace $workspace): bool
    {
        return $this->isWorkspaceMember($user, $workspace);
    }

    public function view(User $user, Project $project): bool
    {
        return $this->isWorkspaceMember($user, $project->workspace);
    }

    public function create(User $user, Workspace $workspace): bool
    {
        return $this->isWorkspaceMember($user, $workspace);
    }

    public function update(User $user, Project $project): bool
    {
        return $this->isWorkspaceMember($user, $project->workspace);
    }

    public function delete(User $user, Project $project): bool
    {
        $workspace = $project->workspace;

        return $this->isWorkspaceMember($user, $workspace)
            && ($project->owner_id === $user->id
                || $workspace->owner_id === $user->id);
    }

    private function isWorkspaceMember(User $user, Workspace $workspace): bool
    {
        if ($workspace->owner_id === $user->id) {
            return true;
        }

        return $workspace->users()->where('user_id', $user->id)->exists();
    }
}
