<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\Task;
use App\Models\Workspace;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $workspaceIds = Workspace::query()
            ->where(function ($q) use ($user) {
                $q->where('owner_id', $user->id)
                    ->orWhereHas('users', fn ($q2) => $q2->where('user_id', $user->id));
            })
            ->pluck('id');

        $projectIds = Project::query()
            ->whereIn('workspace_id', $workspaceIds)
            ->pluck('id');

        $stats = [
            'workspaces_count' => $workspaceIds->count(),
            'projects_count' => $projectIds->count(),
            'tasks_count' => Task::query()->whereIn('project_id', $projectIds)->count(),
            'tasks_done_count' => Task::query()
                ->whereIn('project_id', $projectIds)
                ->where('status', 'done')
                ->count(),
            'tasks_in_progress_count' => Task::query()
                ->whereIn('project_id', $projectIds)
                ->where('status', 'in_progress')
                ->count(),
        ];

        $tasksByStatus = Task::query()
            ->whereIn('project_id', $projectIds)
            ->select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->pluck('count', 'status')
            ->toArray();

        $tasksCompletedByDay = Task::query()
            ->whereIn('project_id', $projectIds)
            ->where('status', 'done')
            ->whereNotNull('completed_at')
            ->where('completed_at', '>=', Carbon::now()->subDays(7))
            ->select(DB::raw('date(completed_at) as date'), DB::raw('count(*) as count'))
            ->groupBy('date')
            ->orderBy('date')
            ->get()
            ->keyBy('date')
            ->toArray();

        $last7Days = collect(range(0, 6))
            ->map(fn ($i) => Carbon::now()->subDays(6 - $i)->format('Y-m-d'))
            ->map(function ($date) use ($tasksCompletedByDay) {
                return [
                    'date' => Carbon::parse($date)->format('M j'),
                    'count' => (int) ($tasksCompletedByDay[$date]['count'] ?? 0),
                ];
            })
            ->values()
            ->toArray();

        $recentTasks = Task::query()
            ->whereIn('project_id', $projectIds)
            ->with(['project:id,name,slug,workspace_id', 'project.workspace:id,name,slug'])
            ->latest()
            ->limit(10)
            ->get()
            ->map(fn ($task) => [
                'id' => $task->id,
                'title' => $task->title,
                'status' => $task->status,
                'priority' => $task->priority,
                'due_date' => $task->due_date?->toISOString(),
                'project' => $task->project ? [
                    'name' => $task->project->name,
                    'slug' => $task->project->slug,
                    'workspace' => $task->project->workspace ? [
                        'name' => $task->project->workspace->name,
                        'slug' => $task->project->workspace->slug,
                        'id' => $task->project->workspace->id,
                    ] : null,
                ] : null,
                'created_at' => $task->created_at->toISOString(),
            ]);

        $statusChartData = [
            ['status' => 'Todo', 'count' => $tasksByStatus['todo'] ?? 0, 'fill' => 'var(--chart-1)'],
            ['status' => 'In Progress', 'count' => $tasksByStatus['in_progress'] ?? 0, 'fill' => 'var(--chart-2)'],
            ['status' => 'Review', 'count' => $tasksByStatus['review'] ?? 0, 'fill' => 'var(--chart-3)'],
            ['status' => 'Done', 'count' => $tasksByStatus['done'] ?? 0, 'fill' => 'var(--chart-4)'],
        ];

        return Inertia::render('dashboard', [
            'stats' => $stats,
            'tasksByStatus' => $statusChartData,
            'tasksCompletedByDay' => $last7Days,
            'recentTasks' => $recentTasks,
        ]);
    }
}
