import { supabase } from './supabase';

export type Checklist = {
  id: string;
  guide_id: string;
  titulo: string;
};

export type ChecklistItem = {
  id: string;
  checklist_id: string;
  descripcion: string;
  orden: number;
};

export type UserChecklistProgress = {
  id: string;
  user_id: string;
  item_id: string;
  completado: boolean;
};

/**
 * Obtiene el checklist asociado a una guía.
 * Asumimos que hay un checklist por guía.
 */
export async function getChecklistByGuideId(guideId: string): Promise<Checklist | null> {
  const { data, error } = await supabase
    .from('checklists')
    .select('*')
    .eq('guide_id', guideId)
    .single();

  if (error && error.code !== 'PGRST116') { // PGRST116 es "No rows found"
    console.error(`Error obteniendo checklist para la guía ${guideId}:`, error);
  }
  return data as Checklist | null;
}

/**
 * Obtiene todos los ítems asociados a un checklist, ordenados.
 */
export async function getChecklistItems(checklistId: string): Promise<ChecklistItem[]> {
  const { data, error } = await supabase
    .from('checklist_items')
    .select('*')
    .eq('checklist_id', checklistId)
    .order('orden', { ascending: true });

  if (error) {
    console.error(`Error obteniendo items para el checklist ${checklistId}:`, error);
    return [];
  }
  return data as ChecklistItem[];
}

/**
 * Obtiene el progreso del usuario autenticado para los ítems especificados
 */
export async function getUserChecklistProgress(userId: string, itemIds: string[]): Promise<UserChecklistProgress[]> {
  if (!itemIds.length) return [];

  const { data, error } = await supabase
    .from('user_checklist_progress')
    .select('*')
    .eq('user_id', userId)
    .in('item_id', itemIds);

  if (error) {
    console.error(`Error obteniendo progreso de checklist para el usuario ${userId}:`, error);
    return [];
  }
  return data as UserChecklistProgress[];
}

/**
 * Marca un ítem como completado o desmarcado para el usuario actual
 */
export async function toggleChecklistItemCompletion(userId: string, itemId: string, completado: boolean): Promise<boolean> {
  const { error } = await supabase
    .from('user_checklist_progress')
    .upsert(
      { user_id: userId, item_id: itemId, completado, updated_at: new Date().toISOString() },
      { onConflict: 'user_id,item_id' }
    );

  if (error) {
    console.error(`Error actualizando item de checklist ${itemId} para usuario ${userId}:`, error);
    return false;
  }
  return true;
}
