<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEntregaRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'persona_id' => ['required', Rule::exists('personas', 'id')],
            'voluntario_id' => ['required', Rule::exists('voluntarios', 'id')->where('activo', true)],
            'entregada_en' => ['required', 'date', 'before_or_equal:now'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.prenda_id' => ['required', 'distinct', Rule::exists('prendas', 'id')->where('activo', true)],
            'items.*.cantidad' => ['required', 'integer', 'min:1', 'max:50'],

        ];
    }
}
