<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ForgotPasswordRequest;
use App\Traits\ApiResponse;
use App\Models\User;
use App\Services\MailService;
use Illuminate\Support\Facades\Password;

class ForgotPasswordController extends Controller
{
    use ApiResponse;

    public function __construct(
        private MailService $mailService
    ) {}

    public function sendResetLink(ForgotPasswordRequest $request)
    {
        $user = User::where('email', $request->email)->first();

        if ($user) {
            $token = Password::createToken($user);

            $this->mailService->resetPassword($user->email, $token);
        }

        return $this->successResponse(
            null,
            'Se o email informado existir, enviaremos um link para redefinição de senha.',
        );
    }
}