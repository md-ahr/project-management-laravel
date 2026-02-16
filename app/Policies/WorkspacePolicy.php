<?php

namespace App\Policies;

use App\Enums\WorkspaceRole;
use App\Models\User;
use App\Models\Workspace;

class WorkspacePolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Workspace $workspace): bool
    {
        return $this->isMember($user, $workspace);
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Workspace $workspace): bool
    {
        return $this->hasRole($user, $workspace, [WorkspaceRole::Owner, WorkspaceRole::Admin]);
    }

    public function delete(User $user, Workspace $workspace): bool
    {
        return $workspace->owner_id === $user->id;
    }

    public function invite(User $user, Workspace $workspace): bool
    {
        return $this->hasRole($user, $workspace, [WorkspaceRole::Owner, WorkspaceRole::Admin]);
    }

    public function manageMember(User $user, Workspace $workspace): bool
    {
        return $this->hasRole($user, $workspace, [WorkspaceRole::Owner, WorkspaceRole::Admin]);
    }

    public function createProject(User $user, Workspace $workspace): bool
    {
        return $this->isMember($user, $workspace);
    }

    private function isMember(User $user, Workspace $workspace): bool
    {
        if ($workspace->owner_id === $user->id) {
            return true;
        }

        return $workspace->users()->where('user_id', $user->id)->exists();
    }

    /**
     * @param  array<WorkspaceRole>  $roles
     */
    private function hasRole(User $user, Workspace $workspace, array $roles): bool
    {
        if ($workspace->owner_id === $user->id) {
            return true;
        }

        $pivot = $workspace->users()->where('user_id', $user->id)->first()?->pivot;
        if (! $pivot) {
            return false;
        }

        return in_array(WorkspaceRole::tryFrom($pivot->role), $roles, true);
    }
}
