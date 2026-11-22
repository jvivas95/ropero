<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;


class UpdatePrendaRequest extends FormRequest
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
            //
            'nombre' => [
                'sometimes', 'required', 'string', 'max:50',
                Rule::unique('prendas', 'nombre')->ignore($this->route('prenda')),
            ],
            'categoria_id' => [
                'required', Rule::exists('categorias', 'id')->where('activo', true)
            ],
            'descripcion' => ['nullable', 'string', 'max:255'],
            'activo' => ['sometimes', 'required', 'boolean']

        ];
    }
}
