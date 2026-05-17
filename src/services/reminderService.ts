import { supabase } from './supabase';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export type Reminder = {
  id: string;
  user_id: string;
  titulo: string;
  fecha: string;
  completado: boolean;
};

// Configurar comportamiento de las notificaciones cuando la app está en primer plano
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Solicita permisos al sistema operativo para enviar notificaciones locales.
 */
export async function requestNotificationPermissions() {
  if (Platform.OS !== 'web') {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    return finalStatus === 'granted';
  }
  return false;
}

/**
 * Obtiene todos los recordatorios del usuario
 */
export async function getReminders(userId: string): Promise<Reminder[]> {
  const { data, error } = await supabase
    .from('reminders')
    .select('*')
    .eq('user_id', userId)
    .order('fecha', { ascending: true });

  if (error) {
    console.error(`Error obteniendo recordatorios para el usuario ${userId}:`, error);
    return [];
  }
  return data as Reminder[];
}

/**
 * Agrega un nuevo recordatorio a Supabase y programa la notificación local
 */
export async function addReminder(userId: string, titulo: string, fecha: Date): Promise<Reminder | null> {
  // Insertar en base de datos
  const { data, error } = await supabase
    .from('reminders')
    .insert([{ user_id: userId, titulo, fecha: fecha.toISOString() }])
    .select()
    .single();

  if (error) {
    console.error("Error agregando recordatorio:", error);
    return null;
  }

  // Programar notificación
  const hasPermission = await requestNotificationPermissions();
  if (hasPermission && fecha > new Date()) {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏳ Recordatorio Empresarial',
          body: titulo,
        },
        trigger: {
          date: fecha,
          type: 'date',
        } as any,
      });
    } catch (notifError) {
      console.warn("No se pudo programar la notificación:", notifError);
    }
  }

  return data as Reminder;
}

/**
 * Marca un recordatorio como completado/desmarcado
 */
export async function toggleReminderCompletion(reminderId: string, completado: boolean): Promise<boolean> {
  const { error } = await supabase
    .from('reminders')
    .update({ completado })
    .eq('id', reminderId);

  if (error) {
    console.error("Error actualizando recordatorio:", error);
    return false;
  }
  return true;
}

/**
 * Elimina un recordatorio
 */
export async function deleteReminder(reminderId: string): Promise<boolean> {
  const { error } = await supabase
    .from('reminders')
    .delete()
    .eq('id', reminderId);

  if (error) {
    console.error("Error eliminando recordatorio:", error);
    return false;
  }
  return true;
}
