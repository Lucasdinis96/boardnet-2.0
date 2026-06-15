<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ResetPasswordRequest;
use App\Traits\ApiResponse;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;

class ResetPasswordController extends Controller
{
    use ApiResponse;

    public function reset(ResetPasswordRequest $request)
{
    $credentials = $request->only(
        'email',
        'password',
        'password_confirmation',
        'token'
    );

    $credentials['token'] = urldecode($credentials['token']);

    $status = Password::reset(
        $credentials,
        function ($user, string $password) {
            $user->forceFill([
                'password' => Hash::make($password),
                'remember_token' => Str::random(60),
            ])->save();

            event(new PasswordReset($user));
        }
    );

    if ($status !== Password::PASSWORD_RESET) {
        return $this->errorResponse(
            'Token inválido ou expirado.',
            422
        );
    }

    return $this->successResponse(
        null,
        'Senha redefinida com sucesso.'
    );
}
}