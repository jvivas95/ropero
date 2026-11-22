<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use App\Models\Categoria;
use App\Models\Entrega;


class Prenda extends Model
{
    protected $fillable = ['nombre', 'categoria_id', 'descripcion', 'activo'];

    protected function casts(): array
    {
        return ['activo' => 'boolean'];
    }

    public function categoria(): BelongsTo
    {
        return $this->belongsTo(Categoria::class);
    }

    public function entregas(): BelongsToMany
    {
        return $this->belongsToMany(Entrega::class)
                    ->withPivot('cantidad')
                    ->withTimestamps();
    }
}
