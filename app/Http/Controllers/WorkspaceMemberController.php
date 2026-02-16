<?php

namespace App\Http\Controllers;

use App\Enums\WorkspaceRole;
use App\Http\Requests\InviteMemberRequest;
use App\Models\User;
use App\Models\Workspace;
use App\Services\WorkspaceService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class WorkspaceMemberController extends Controller
{
    public function __construct(
        private WorkspaceService $workspaceService
    ) {}

    public function index(Workspace $workspace): Response
    {
        $this->authorize('invite', $workspace);

        $workspace->load(['users' => fn ($q) => $q->withPivot('role', 'joined_at')]);

        return Inertia::render('workspaces/members/index', [
            'workspace' => $workspace,
        ]);
    }

    public function store(InviteMemberRequest $request, Workspace $workspace): RedirectResponse
    {
        $this->authorize('invite', $workspace);

        $user = User::where('email', $request->validated('email'))->firstOrFail();
        $role = WorkspaceRole::from($request->validated('role'));

        $this->workspaceService->addMember($workspace, $user, $role, auth()->user());

        return back()->with('success', 'Member invited successfully.');
    }

    public function update(Workspace $workspace, User $user): RedirectResponse
    {
        $this->authorize('manageMember', $workspace);

        $role = WorkspaceRole::from(request()->validate(['role' => ['required', 'string', 'in:admin,member,viewer']])['role']);

        $this->workspaceService->updateMemberRole($workspace, $user, $role);

        return back()->with('success', 'Member role updated.');
    }

    public function destroy(Workspace $workspace, User $user): RedirectResponse
    {
        $this->authorize('manageMember', $workspace);

        if ($workspace->owner_id === $user->id) {
            return back()->withErrors(['error' => 'Cannot remove the workspace owner.']);
        }

        $this->workspaceService->removeMember($workspace, $user);

        return back()->with('success', 'Member removed.');
    }
}
