<?php

namespace App\Services;

use App\Mail\VerifyEmail;
use App\Mail\ResetPassword;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class MailService {

    public function verifyEmail(array $data){
        $token = Crypt::encrypt([
            'email' => $data['email'],
            'id' => $data['id']
        ]);
        Mail::to($data['email'], $data['name'])->send(new VerifyEmail($data, $token));
    }

    public function resetPassword(string $email, string $token): void {
        $frontendUrl = config('app.frontend_url');

        $url = $frontendUrl . '/reset-password?token=' . urlencode($token) . '&email=' . urlencode($email);
        Mail::to($email)->send(new ResetPassword($url));
    }
}