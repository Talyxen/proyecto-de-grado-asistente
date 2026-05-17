import { supabase } from './supabase';

export type Guide = {
  id: string;
  titulo: string;
  tipo: string;
  descripcion: string;
};

export type Step = {
  id: string;
  guide_id: string;
  titulo: string;
  descripcion: string;
  orden: number;
};

export type UserProgress = {
  id: string;
  user_id: string;
  step_id: string;
  completado: boolean;
};

/**
 * Obtiene la información de una guía específica según su tipo ('rut', 'empresa', 'marca')
 */
export async function getGuideByType(tipo: string): Promise<Guide | null> {
  const { data, error } = await supabase
    .from('guides')
    .select('*')
    .eq('tipo', tipo)
    .single();

  if (error) {
    console.error(`Error obteniendo guía de tipo ${tipo}:`, error);
    return null;
  }
  return data as Guide;
}

/**
 * Obtiene todos los pasos asociados a una guía, ordenados por la columna 'orden'
 */
export async function getStepsByGuideId(guideId: string): Promise<Step[]> {
  const { data, error } = await supabase
    .from('steps')
    .select('*')
    .eq('guide_id', guideId)
    .order('orden', { ascending: true });

  if (error) {
    console.error(`Error obteniendo pasos para la guía ${guideId}:`, error);
    return [];
  }
  return data as Step[];
}

/**
 * Obtiene el progreso del usuario autenticado para los pasos especificados
 */
export async function getUserProgress(userId: string, stepIds: string[]): Promise<UserProgress[]> {
  if (!stepIds.length) return [];

  const { data, error } = await supabase
    .from('user_progress')
    .select('*')
    .eq('user_id', userId)
    .in('step_id', stepIds);

  if (error) {
    console.error(`Error obteniendo progreso del usuario ${userId}:`, error);
    return [];
  }
  return data as UserProgress[];
}

/**
 * Marca un paso como completado o desmarcado para el usuario actual
 */
export async function toggleStepCompletion(userId: string, stepId: string, completado: boolean): Promise<boolean> {
  // Como usamos un UNIQUE(user_id, step_id), usamos upsert para insertar o actualizar
  const { error } = await supabase
    .from('user_progress')
    .upsert(
      { user_id: userId, step_id: stepId, completado, updated_at: new Date().toISOString() },
      { onConflict: 'user_id,step_id' }
    );

  if (error) {
    console.error(`Error actualizando paso ${stepId} para usuario ${userId}:`, error);
    return false;
  }
  return true;
}
