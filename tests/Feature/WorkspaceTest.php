<?php

use App\Models\User;
use App\Models\Workspace;

test('guests are redirected when visiting workspaces', function () {
    $response = $this->get(route('workspaces.index'));
    $response->assertRedirect(route('login'));
});

test('authenticated users can list their workspaces', function () {
    $user = User::factory()->create();
    $workspace = Workspace::factory()->create(['owner_id' => $user->id]);
    $workspace->users()->attach($user->id, ['role' => 'owner', 'joined_at' => now()]);

    $this->actingAs($user);

    $response = $this->get(route('workspaces.index'));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('workspaces/index')
        ->has('workspaces')
    );
});

test('authenticated users can create a workspace', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->post(route('workspaces.store'), [
        'name' => 'Test Workspace',
        'description' => 'A test workspace',
    ]);

    $response->assertRedirect();
    $this->assertDatabaseHas('workspaces', ['name' => 'Test Workspace']);
});

test('workspace creation requires name', function () {
    $user = User::factory()->create();
    $this->actingAs($user);

    $response = $this->post(route('workspaces.store'), [
        'name' => '',
    ]);

    $response->assertSessionHasErrors('name');
});

test('authenticated users can view their workspace', function () {
    $user = User::factory()->create();
    $workspace = Workspace::factory()->create(['owner_id' => $user->id]);
    $workspace->users()->attach($user->id, ['role' => 'owner', 'joined_at' => now()]);

    $this->actingAs($user);

    $response = $this->get(route('workspaces.show', $workspace));
    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('workspaces/show')
        ->has('workspace')
    );
});

test('authenticated users can update their workspace', function () {
    $user = User::factory()->create();
    $workspace = Workspace::factory()->create(['owner_id' => $user->id]);
    $workspace->users()->attach($user->id, ['role' => 'owner', 'joined_at' => now()]);

    $this->actingAs($user);

    $response = $this->put(route('workspaces.update', $workspace), [
        'name' => 'Updated Name',
        'description' => 'Updated description',
    ]);

    $response->assertRedirect();
    $workspace->refresh();
    expect($workspace->name)->toBe('Updated Name');
});

test('workspace owner can delete workspace', function () {
    $user = User::factory()->create();
    $workspace = Workspace::factory()->create(['owner_id' => $user->id]);
    $workspace->users()->attach($user->id, ['role' => 'owner', 'joined_at' => now()]);

    $this->actingAs($user);

    $response = $this->delete(route('workspaces.destroy', $workspace));

    $response->assertRedirect(route('workspaces.index'));
    $this->assertSoftDeleted('workspaces', ['id' => $workspace->id]);
});
