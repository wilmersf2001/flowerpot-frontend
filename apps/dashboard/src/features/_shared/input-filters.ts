import type { FormEvent } from "react";

/**
 * Borra todo lo que no sea dígito mientras se escribe (DNI, celular,
 * teléfono). Va en `onInput`, que corre antes del `onChange` de
 * react-hook-form, así el formulario ya recibe el valor limpio.
 */
export function keepDigits(event: FormEvent<HTMLInputElement>) {
  event.currentTarget.value = event.currentTarget.value.replace(/\D/g, "");
}
