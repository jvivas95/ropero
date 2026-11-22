<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePrendaRequest;
use App\Http\Requests\UpdatePrendaRequest;
use App\Http\Resources\PrendaResource;
use App\Models\Prenda;
use Illuminate\Http\Request;

class PrendaController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // Obtain all Prendas
        $prendas = Prenda::with('categoria')->orderBy('nombre')->get();

        return PrendaResource::collection($prendas);
    }

    /**
     * Display the results of search
     */
    public function find(Request $request)
    {
        // Initialize the query builder
        $prendas = Prenda::query()
            ->with('categoria')
            // Apply each filter only if the field was sent and is not empty
            ->when($request->filled('nombre'), fn($q) =>
                $q->where('nombre', 'like', "%{$request->input('nombre')}%"))
            ->when($request->filled('categoria_id'), fn($q) =>
                $q->where('categoria_id', $request->input('categoria_id')))
            ->when($request->filled('activo'), fn($q) =>
                $q->where('activo', $request->boolean('activo')))
            ->orderBy('nombre')
            ->get();

        return PrendaResource::collection($prendas);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StorePrendaRequest $request)
    {
        // Store Prenda in DB
        $prenda = Prenda::create($request->validated());

        return new PrendaResource($prenda->load('categoria'));
    }

    /**
     * Display the specified resource.
     */
    public function show(Prenda $prenda)
    {
        // Route model binding already loaded the record (or returned a 404)
        return new PrendaResource($prenda->load('categoria'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdatePrendaRequest $request, Prenda $prenda)
    {
        // Update only the fields that passed validation
        $prenda->update($request->validated());

        return new PrendaResource($prenda->load('categoria'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Prenda $prenda)
    {
        //
    }
}
