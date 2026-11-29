<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EntregaResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'entregada_en' => $this->entregada_en,
            'persona' => new PersonaResource($this->whenLoaded('persona')),
            'voluntario' => new VoluntarioResource($this->whenLoaded('voluntario')),
            'prendas' => $this->whenLoaded('prendas', fn() =>
                $this->prendas->map(fn($prenda) => [
                    'id' => $prenda->id,
                    'nombre' => $prenda->nombre,
                    'categoria' => $prenda->categoria?->nombre,
                    // Quantity is stored in the pivot table of the many-to-many relationship
                    'cantidad' => $prenda->pivot->cantidad,
                    ])),
        ];
    }
}
