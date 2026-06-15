<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable {
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, HasApiTokens;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'email_verified_at',
        'password',
        'birthdate',
        'phone',
        'city_id',
        'address',
        'number',
        'neighborhood',
        'cep',
        'pix_key',
        'pix_key_type',
        'avatar'
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function city () {
        return $this->belongsTo(City::class);
    }
    
    public function collection() {
        return $this->belongsToMany(Boardgame::class, 'collections');
    }

    public function boardgames() {
        return $this->belongsToMany(Boardgame::class, 'collections')
                ->withPivot('id')
                ->withTimestamps();
    }

    public function cartItems() {
        return $this->hasMany(CartItem::class);
    }

}
