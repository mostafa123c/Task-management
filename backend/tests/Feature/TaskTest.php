<?php

use App\Models\Task;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->user = User::factory()->create();
    $this->token = auth()->login($this->user);
    $this->headers = ['Authorization' => "Bearer {$this->token}"];
});

describe('List Tasks', function () {
    test('user can list their own tasks', function () {
        Task::factory()->count(3)->create(['user_id' => $this->user->id]);

        $response = $this->withHeaders($this->headers)->getJson('/api/tasks');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'success',
                'data' => [
                    'items' => [
                        '*' => [
                            'id',
                            'title',
                            'description',
                            'status',
                            'created_at',
                        ],
                    ],
                    'total',
                    'current',
                ],
            ])
            ->assertJsonCount(3, 'data.items');
    });

    test('user cannot see other users tasks', function () {
        $otherUser = User::factory()->create();
        Task::factory()->count(3)->create(['user_id' => $otherUser->id]);
        Task::factory()->count(2)->create(['user_id' => $this->user->id]);

        $response = $this->withHeaders($this->headers)->getJson('/api/tasks');

        $response->assertStatus(200)
            ->assertJsonCount(2, 'data.items');
    });

    test('tasks are paginated', function () {
        Task::factory()->count(20)->create(['user_id' => $this->user->id]);

        $response = $this->withHeaders($this->headers)
            ->getJson('/api/tasks');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    'current',
                    'per',
                    'total',
                ],
            ]);
    });
});

describe('Create Task', function () {
    test('user can create a task with title only', function () {
        $response = $this->withHeaders($this->headers)
            ->postJson('/api/tasks', [
                'title' => 'New Task',
            ]);

        $response->assertStatus(201)
            ->assertJson([
                'success' => true,
                'message' => 'Task created successfully',
            ])
            ->assertJsonPath('data.title', 'New Task')
            ->assertJsonPath('data.status', 'pending');

        $this->assertDatabaseHas('tasks', [
            'title' => 'New Task',
            'user_id' => $this->user->id,
            'status' => 'pending',
        ]);
    });

    test('user can create a task with title and description', function () {
        $response = $this->withHeaders($this->headers)
            ->postJson('/api/tasks', [
                'title' => 'New Task',
                'description' => 'Task description here',
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.title', 'New Task')
            ->assertJsonPath('data.description', 'Task description here');

        $this->assertDatabaseHas('tasks', [
            'title' => 'New Task',
            'description' => 'Task description here',
            'user_id' => $this->user->id,
        ]);
    });

    test('task title is required', function () {
        $response = $this->withHeaders($this->headers)
            ->postJson('/api/tasks', [
                'description' => 'Only description',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['title']);
    });

    test('new task status defaults to pending', function () {
        $response = $this->withHeaders($this->headers)
            ->postJson('/api/tasks', [
                'title' => 'New Task',
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('data.status', 'pending');
    });
});

describe('Update Task', function () {
    test('user can update their own task title', function () {
        $task = Task::factory()->create(['user_id' => $this->user->id]);

        $response = $this->withHeaders($this->headers)
            ->putJson("/api/tasks/{$task->id}", [
                'title' => 'Updated Title',
            ]);

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'message' => 'Task updated successfully',
            ])
            ->assertJsonPath('data.title', 'Updated Title');

        $this->assertDatabaseHas('tasks', [
            'id' => $task->id,
            'title' => 'Updated Title',
        ]);
    });

    test('user can update task status to in_progress', function () {
        $task = Task::factory()->pending()->create(['user_id' => $this->user->id]);

        $response = $this->withHeaders($this->headers)
            ->putJson("/api/tasks/{$task->id}", [
                'status' => 'in_progress',
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('data.status', 'in_progress');

        $this->assertDatabaseHas('tasks', [
            'id' => $task->id,
            'status' => 'in_progress',
        ]);
    });

    test('user can update task status to done', function () {
        $task = Task::factory()->inProgress()->create(['user_id' => $this->user->id]);

        $response = $this->withHeaders($this->headers)
            ->putJson("/api/tasks/{$task->id}", [
                'status' => 'done',
            ]);

        $response->assertStatus(200)
            ->assertJsonPath('data.status', 'done');
    });

    test('user cannot update other users task', function () {
        $otherUser = User::factory()->create();
        $task = Task::factory()->create(['user_id' => $otherUser->id]);

        $response = $this->withHeaders($this->headers)
            ->putJson("/api/tasks/{$task->id}", [
                'title' => 'Hacked Title',
            ]);

        $response->assertStatus(400);
    });

    test('user cannot update task with invalid status', function () {
        $task = Task::factory()->create(['user_id' => $this->user->id]);

        $response = $this->withHeaders($this->headers)
            ->putJson("/api/tasks/{$task->id}", [
                'status' => 'invalid_status',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['status']);
    });
});

describe('Delete Task', function () {
    test('user can delete their own task', function () {
        $task = Task::factory()->create(['user_id' => $this->user->id]);

        $response = $this->withHeaders($this->headers)->deleteJson("/api/tasks/{$task->id}");

        $response->assertStatus(200)
            ->assertJson([
                'success' => true,
                'message' => 'Task deleted successfully',
            ]);

        $this->assertDatabaseMissing('tasks', [
            'id' => $task->id,
        ]);
    });

    test('user cannot delete other users task', function () {
        $otherUser = User::factory()->create();
        $task = Task::factory()->create(['user_id' => $otherUser->id]);

        $response = $this->withHeaders($this->headers)->deleteJson("/api/tasks/{$task->id}");

        $response->assertStatus(400);

        $this->assertDatabaseHas('tasks', [
            'id' => $task->id,
        ]);
    });

    test('deleting non-existent task returns 404', function () {
        $response = $this->withHeaders($this->headers)->deleteJson('/api/tasks/99999');

        $response->assertStatus(404);
    });
});
