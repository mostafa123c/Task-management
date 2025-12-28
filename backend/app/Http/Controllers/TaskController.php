<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Http\Resources\TaskResource;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class TaskController extends Controller
{
    public function index(Request $request)
    {
        $tasks = Task::mine()->latest()->paginate($request->per_page ?? 25);

        return success_response(TaskResource::pagination($tasks));
    }

    public function store(StoreTaskRequest $request)
    {
        $data = $request->validated();

        $task = Task::create([
            ...$data,
            'user_id' => auth()->id(),
            'status' => 'pending',
        ]);

        return success_response(TaskResource::item($task), 'Task created successfully', 201);
    }

    public function update(UpdateTaskRequest $request, Task $task)
    {
        Gate::authorize('update', $task);

        $task->update($request->validated());

        return success_response(TaskResource::item($task), 'Task updated successfully');
    }

    public function destroy(Task $task)
    {
        Gate::authorize('delete', $task);

        $task->delete();

        return success_response(null, 'Task deleted successfully');
    }
}
