<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreEntregaRequest;
use App\Http\Requests\UpdateEntregaRequest;
use App\Http\Resources\EntregaResource;
use App\Models\Entrega;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class EntregaController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        // Obtain all "entregas"
        $entregas = Entrega::with(['persona', 'voluntario', 'prendas.categoria'])
            // Optional filter: delivery history of one person
            ->when($request->filled('persona_id'), fn($q) =>
                $q->where('persona_id', $request->input('persona_id')))
            ->latest('entregada_en')
            ->paginate(20);

        return EntregaResource::collection($entregas);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreEntregaRequest $request)
    {
        $data = $request->validated();

        // All or nothing: if any of the inserts fail, rollback everything
        $entrega = DB::transaction(function () use ($data) {
            $entrega = Entrega::create([
                'persona_id' => $data['persona_id'],
                'voluntario_id' => $data['voluntario_id'],
                'entregada_en' => $data['entregada_en'],
            ]);

            $pivot = collect($data['items'])->mapWithKeys(fn($item) => [
                $item['prenda_id'] => ['cantidad' => $item['cantidad']]
            ])->all();

            $entrega->prendas()->attach($pivot);

            return $entrega;
        });

        return new EntregaResource(
            $entrega->load(['persona', 'voluntario', 'prendas.categoria'])
            );
    }

    /**
     * Display the specified resource.
     */
    public function show(Entrega $entrega)
    {
        return new EntregaResource(
            $entrega->load(['persona', 'voluntario', 'prendas.categoria'])
        );
    }

    /**
     * Update the specified resource in storage.
     */
    // public function update(UpdateEntregaRequest $request, Entrega $entrega)
    // {
    //     //
    // }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Entrega $entrega)
    {
        //
    }
}
