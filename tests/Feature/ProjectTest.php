<?php

use App\Models\Project;
use App\Models\User;
use App\Models\Workspace;

test('guests are redirected when visiting project create', function () {
    $workspace = Workspace::factory()->create();
    $response = $this->get(route('workspaces.projects.create', $workspace));
    $response->assertRedirect(route('login'));
});

test('workspace members can create a project', function () {
    $user = User::factory()->create();
    $workspace = Workspace::factory()->create(['owner_id' => $user->id]);
    $workspace->users()->attach($user->id, ['role' => 'owner', 'joined_at' => now()]);

    $this->actingAs($user);

    $response = $this->post(route('workspaces.projects.store', $workspace), [
        'name' => 'Test Project',
        'description' => 'A test project',
    ]);

    $response->assertRedirect(route('workspaces.show', $workspace));
    $this->assertDatabaseHas('projects', [
        'workspace_id' => $workspace->id,
        'name' => 'Test Project',
        'description' => 'A test project',
    ]);
});

test('project creation requires name', function () {
    $user = User::factory()->create();
    $workspace = Workspace::factory()->create(['owner_id' => $user->id]);
    $workspace->users()->attach($user->id, ['role' => 'owner', 'joined_at' => now()]);

    $this->actingAs($user);

    $response = $this->post(route('workspaces.projects.store', $workspace), [
        'name' => '',
    ]);

    $response->assertSessionHasErrors('name');
});

test('project members can update a project', function () {
    $user = User::factory()->create();
    $workspace = Workspace::factory()->create(['owner_id' => $user->id]);
    $workspace->users()->attach($user->id, ['role' => 'owner', 'joined_at' => now()]);
    $project = Project::factory()->create([
        'workspace_id' => $workspace->id,
        'owner_id' => $user->id,
        'name' => 'Original Name',
    ]);

    $this->actingAs($user);

    $response = $this->put(
        route('workspaces.projects.update', [$workspace, $project]),
        [
            'name' => 'Updated Name',
            'description' => 'Updated description',
        ]
    );

    $project->refresh();
    $response->assertRedirect(
        route('workspaces.projects.show', [$workspace, $project])
    );
    expect($project->name)->toBe('Updated Name');
});

test('project owner can delete project', function () {
    $user = User::factory()->create();
    $workspace = Workspace::factory()->create(['owner_id' => $user->id]);
    $workspace->users()->attach($user->id, ['role' => 'owner', 'joined_at' => now()]);
    $project = Project::factory()->create([
        'workspace_id' => $workspace->id,
        'owner_id' => $user->id,
    ]);

    $this->actingAs($user);

    $response = $this->delete(
        route('workspaces.projects.destroy', [$workspace, $project])
    );

    $response->assertRedirect(route('workspaces.show', $workspace));
    $this->assertSoftDeleted('projects', ['id' => $project->id]);
});
