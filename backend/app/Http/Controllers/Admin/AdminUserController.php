<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class AdminUserController extends Controller
{
    /** GET /api/admin/users */
    public function index(Request $request)
    {
        return User::withCount('elevages')
            ->when($request->filled('role'), fn ($q) => $q->where('role', $request->role))
            ->when($request->filled('search'), function ($q) use ($request) {
                $q->where(fn ($s) => $s
                    ->where('name', 'like', '%'.$request->search.'%')
                    ->orWhere('email', 'like', '%'.$request->search.'%'));
            })
            ->latest()
            ->paginate($this->parPage($request));
    }

    /** PUT /api/admin/users/{id} */
    public function update(Request $request, User $user)
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'email' => ['sometimes', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'telephone' => ['nullable', 'string', 'max:20'],
            'role' => ['sometimes', Rule::in([User::ROLE_ELEVEUR, User::ROLE_ADMIN])],
        ]);

        if ($user->is($request->user()) && isset($data['role']) && $data['role'] !== User::ROLE_ADMIN) {
            throw ValidationException::withMessages(['role' => 'Vous ne pouvez pas retirer votre propre rôle administrateur.']);
        }

        $user->update($data);

        return $user->loadCount('elevages');
    }

    /** DELETE /api/admin/users/{id} */
    public function destroy(Request $request, User $user)
    {
        if ($user->is($request->user())) {
            throw ValidationException::withMessages(['user' => 'Vous ne pouvez pas supprimer votre propre compte.']);
        }

        $user->tokens()->delete();
        $user->delete();

        return response()->json(['message' => 'Utilisateur supprimé.']);
    }
}