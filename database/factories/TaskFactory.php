<?php

namespace Database\Factories;

use App\Models\Project;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Task>
 */
class TaskFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'project_id' => Project::factory(),
            'parent_task_id' => null,
            'title' => fake()->sentence(3),
            'description' => fake()->optional(0.5)->paragraph(),
            'status' => fake()->randomElement(['todo', 'in_progress', 'review', 'done']),
            'priority' => fake()->randomElement(['low', 'medium', 'high', 'urgent']),
            'due_date' => fake()->optional(0.6)->dateTimeBetween('now', '+2 weeks'),
            'completed_at' => null,
            'estimated_hours' => fake()->optional(0.4)->randomFloat(2, 0.5, 40),
            'actual_hours' => null,
            'order' => fake()->numberBetween(0, 100),
            'created_by' => User::factory(),
        ];
    }
}
