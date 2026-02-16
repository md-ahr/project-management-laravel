<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\Workspace;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Project>
 */
class ProjectFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->words(3, true);

        return [
            'workspace_id' => Workspace::factory(),
            'name' => $name,
            'slug' => \Illuminate\Support\Str::slug($name).'-'.fake()->unique()->randomNumber(4),
            'description' => fake()->optional(0.6)->sentence(),
            'owner_id' => User::factory(),
            'status' => 'active',
            'color' => fake()->optional(0.5)->hexColor(),
            'start_date' => fake()->optional(0.5)->dateTimeBetween('-1 month'),
            'end_date' => fake()->optional(0.5)->dateTimeBetween('now', '+3 months'),
            'progress' => fake()->numberBetween(0, 100),
            'is_private' => fake()->boolean(20),
            'settings' => null,
        ];
    }
}
