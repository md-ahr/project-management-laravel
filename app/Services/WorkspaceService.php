<?php

namespace App\Services;

use App\Enums\WorkspaceRole;
use App\Models\User;
use App\Models\Workspace;

class WorkspaceService
{
    public function create(User $owner, array $data): Workspace
    {
        $workspace = Workspace::create([
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
            'owner_id' => $owner->id,
        ]);

        $workspace->users()->attach($owner->id, [
            'role' => WorkspaceRole::Owner->value,
            'invited_by' => null,
            'joined_at' => now(),
        ]);

        return $workspace;
    }

    public function addMember(Workspace $workspace, User $user, WorkspaceRole $role, ?User $invitedBy = null): void
    {
        $workspace->users()->syncWithoutDetaching([
            $user->id => [
                'role' => $role->value,
                'invited_by' => $invitedBy?->id,
                'joined_at' => now(),
            ],
        ]);
    }

    public function removeMember(Workspace $workspace, User $user): void
    {
        $workspace->users()->detach($user->id);
    }

    public function updateMemberRole(Workspace $workspace, User $user, WorkspaceRole $role): void
    {
        $workspace->users()->updateExistingPivot($user->id, ['role' => $role->value]);
    }
}
