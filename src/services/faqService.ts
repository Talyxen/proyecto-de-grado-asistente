import { supabase } from './supabase';

export type FAQ = {
  id: string;
  categoria: string;
  pregunta: string;
  respuesta: string;
  orden: number;
};

/**
 * Obtiene todas las preguntas frecuentes desde Supabase,
 * ordenadas por categoría y luego por la columna 'orden'.
 */
export async function getAllFaqs(): Promise<FAQ[]> {
  const { data, error } = await supabase
    .from('faqs')
    .select('*')
    .order('categoria', { ascending: true })
    .order('orden', { ascending: true });

  if (error) {
    console.error("Error obteniendo FAQs:", error);
    return [];
  }
  return data as FAQ[];
}

/**
 * Obtiene preguntas frecuentes de una categoría específica.
 */
export async function getFaqsByCategory(categoria: string): Promise<FAQ[]> {
  const { data, error } = await supabase
    .from('faqs')
    .select('*')
    .eq('categoria', categoria)
    .order('orden', { ascending: true });

  if (error) {
    console.error(`Error obteniendo FAQs para categoría ${categoria}:`, error);
    return [];
  }
  return data as FAQ[];
}
