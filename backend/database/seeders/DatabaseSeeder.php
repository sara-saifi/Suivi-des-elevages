<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::firstOrNew(['email' => 'admin@elevages.ma']);
        $admin->name = 'Administrateur';
        $admin->password = 'admin1234';
        $admin->role = 'admin';
        $admin->save();
    }
}