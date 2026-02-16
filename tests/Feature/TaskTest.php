<?php

use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use App\Models\Workspace;

test('guests are redirected when visiting task create', function () {
    $workspace = Workspace::factory()->create();
    $project = Project::factory()->create(['workspace_id' => $workspace->id]);

    $response = $this->get(
        route('workspaces.projects.tasks.create', [$workspace, $project])
    );

    $response->assertRedirect(route('login'));
});

test('project members can create a task', function () {
    $user = User::factory()->create();
    $workspace = Workspace::factory()->create(['owner_id' => $user->id]);
    $workspace->users()->attach($user->id, ['role' => 'owner', 'joined_at' => now()]);
    $project = Project::factory()->create([
        'workspace_id' => $workspace->id,
        'owner_id' => $user->id,
    ]);

    $this->actingAs($user);

    $response = $this->post(
        route('workspaces.projects.tasks.store', [$workspace, $project]),
        [
            'title' => 'Test Task',
            'description' => 'A test task',
            'status' => 'todo',
            'priority' => 'medium',
        ]
    );

    $response->assertRedirect(route('workspaces.projects.show', [$workspace, $project]));
    $this->assertDatabaseHas('tasks', [
        'project_id' => $project->id,
        'title' => 'Test Task',
        'status' => 'todo',
    ]);
});

test('project members can update a task', function () {
    $user = User::factory()->create();
    $workspace = Workspace::factory()->create(['owner_id' => $user->id]);
    $workspace->users()->attach($user->id, ['role' => 'owner', 'joined_at' => now()]);
    $project = Project::factory()->create([
        'workspace_id' => $workspace->id,
        'owner_id' => $user->id,
    ]);
    $task = Task::factory()->create([
        'project_id' => $project->id,
        'created_by' => $user->id,
        'title' => 'Original Title',
    ]);

    $this->actingAs($user);

    $response = $this->put(
        route('workspaces.projects.tasks.update', [$workspace, $project, $task]),
        [
            'title' => 'Updated Title',
            'description' => 'Updated description',
            'status' => 'in_progress',
            'priority' => 'high',
        ]
    );

    $response->assertRedirect(
        route('workspaces.projects.tasks.show', [$workspace, $project, $task])
    );
    $this->assertDatabaseHas('tasks', [
        'id' => $task->id,
        'title' => 'Updated Title',
        'status' => 'in_progress',
    ]);
});

test('project members can delete a task', function () {
    $user = User::factory()->create();
    $workspace = Workspace::factory()->create(['owner_id' => $user->id]);
    $workspace->users()->attach($user->id, ['role' => 'owner', 'joined_at' => now()]);
    $project = Project::factory()->create([
        'workspace_id' => $workspace->id,
        'owner_id' => $user->id,
    ]);
    $task = Task::factory()->create([
        'project_id' => $project->id,
        'created_by' => $user->id,
    ]);

    $this->actingAs($user);

    $response = $this->delete(
        route('workspaces.projects.tasks.destroy', [$workspace, $project, $task])
    );

    $response->assertRedirect(route('workspaces.projects.show', [$workspace, $project]));
    $this->assertSoftDeleted('tasks', ['id' => $task->id]);
});

test('task creation requires title', function () {
    $user = User::factory()->create();
    $workspace = Workspace::factory()->create(['owner_id' => $user->id]);
    $workspace->users()->attach($user->id, ['role' => 'owner', 'joined_at' => now()]);
    $project = Project::factory()->create([
        'workspace_id' => $workspace->id,
        'owner_id' => $user->id,
    ]);

    $this->actingAs($user);

    $response = $this->post(
        route('workspaces.projects.tasks.store', [$workspace, $project]),
        [
            'title' => '',
            'status' => 'todo',
            'priority' => 'medium',
        ]
    );

    $response->assertSessionHasErrors('title');
});
