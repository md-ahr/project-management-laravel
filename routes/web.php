<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\WorkspaceController;
use App\Http\Controllers\WorkspaceMemberController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::resource('workspaces', WorkspaceController::class);
    Route::get('workspaces/{workspace}/projects/create', [ProjectController::class, 'create'])->name('workspaces.projects.create');
    Route::post('workspaces/{workspace}/projects', [ProjectController::class, 'store'])->name('workspaces.projects.store');
    Route::get('workspaces/{workspace}/projects/{project}', [ProjectController::class, 'show'])->name('workspaces.projects.show')->scopeBindings();
    Route::get('workspaces/{workspace}/projects/{project}/edit', [ProjectController::class, 'edit'])->name('workspaces.projects.edit')->scopeBindings();
    Route::put('workspaces/{workspace}/projects/{project}', [ProjectController::class, 'update'])->name('workspaces.projects.update')->scopeBindings();
    Route::delete('workspaces/{workspace}/projects/{project}', [ProjectController::class, 'destroy'])->name('workspaces.projects.destroy')->scopeBindings();
    Route::get('workspaces/{workspace}/members', [WorkspaceMemberController::class, 'index'])->name('workspaces.members.index');
    Route::post('workspaces/{workspace}/members', [WorkspaceMemberController::class, 'store'])->name('workspaces.members.store');
    Route::put('workspaces/{workspace}/members/{user}', [WorkspaceMemberController::class, 'update'])->name('workspaces.members.update');
    Route::delete('workspaces/{workspace}/members/{user}', [WorkspaceMemberController::class, 'destroy'])->name('workspaces.members.destroy');

    Route::prefix('workspaces/{workspace}/projects/{project}')->scopeBindings()->group(function () {
        Route::get('tasks/create', [TaskController::class, 'create'])->name('workspaces.projects.tasks.create');
        Route::post('tasks', [TaskController::class, 'store'])->name('workspaces.projects.tasks.store');
        Route::get('tasks/{task}', [TaskController::class, 'show'])->name('workspaces.projects.tasks.show');
        Route::get('tasks/{task}/edit', [TaskController::class, 'edit'])->name('workspaces.projects.tasks.edit');
        Route::put('tasks/{task}', [TaskController::class, 'update'])->name('workspaces.projects.tasks.update');
        Route::delete('tasks/{task}', [TaskController::class, 'destroy'])->name('workspaces.projects.tasks.destroy');
    });
});

require __DIR__.'/settings.php';
