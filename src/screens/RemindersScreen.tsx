import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, ActivityIndicator, Alert, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAuth } from '../context/AuthContext';
import { getReminders, addReminder, toggleReminderCompletion, deleteReminder, Reminder } from '../services/reminderService';

export default function RemindersScreen() {
  const { user } = useAuth();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [addingLoading, setAddingLoading] = useState(false);

  useEffect(() => {
    loadReminders();
  }, [user]);

  const loadReminders = async () => {
    if (!user) return;
    setLoading(true);
    const data = await getReminders(user.id);
    setReminders(data);
    setLoading(false);
  };

  const handleToggle = async (reminder: Reminder) => {
    const newStatus = !reminder.completado;
    // Optimistic
    setReminders(prev => prev.map(r => r.id === reminder.id ? { ...r, completado: newStatus } : r));
    
    const success = await toggleReminderCompletion(reminder.id, newStatus);
    if (!success) {
      // Revert
      setReminders(prev => prev.map(r => r.id === reminder.id ? { ...r, completado: reminder.completado } : r));
      Alert.alert('Error', 'No se pudo actualizar el recordatorio.');
    }
  };

  const handleDelete = async (id: string) => {
    Alert.alert('Eliminar recordatorio', '¿Estás seguro de que quieres eliminar este recordatorio?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => {
          setReminders(prev => prev.filter(r => r.id !== id));
          await deleteReminder(id);
        }
      }
    ]);
  };

  const handleAddSubmit = async () => {
    if (!user) return;
    if (!newTitle.trim()) {
      Alert.alert('Error', 'El título no puede estar vacío.');
      return;
    }

    setAddingLoading(true);
    const newReminder = await addReminder(user.id, newTitle, newDate);
    if (newReminder) {
      setReminders([...reminders, newReminder].sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime()));
      setNewTitle('');
      setNewDate(new Date());
      setIsAdding(false);
    } else {
      Alert.alert('Error', 'Hubo un problema al crear el recordatorio.');
    }
    setAddingLoading(false);
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setNewDate(selectedDate);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3182CE" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Tus Recordatorios</Text>
      <Text style={styles.subtitle}>Configura alertas para tus citas de cámara de comercio, renovación de matrícula, etc.</Text>

      {isAdding ? (
        <View style={styles.addCard}>
          <Text style={styles.addCardTitle}>Nuevo Recordatorio</Text>
          <TextInput 
            style={styles.input} 
            placeholder="Ej. Cita en Cámara de Comercio" 
            value={newTitle} 
            onChangeText={setNewTitle}
          />
          
          <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
            <Text style={styles.dateButtonText}>
              📅 Fecha: {newDate.toLocaleDateString()} {newDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={newDate}
              mode="datetime"
              display="default"
              onChange={onDateChange}
              minimumDate={new Date()}
            />
          )}

          <View style={styles.addCardActions}>
            <TouchableOpacity style={styles.cancelButton} onPress={() => setIsAdding(false)}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.submitButton} onPress={handleAddSubmit} disabled={addingLoading}>
              <Text style={styles.submitButtonText}>{addingLoading ? 'Guardando...' : 'Guardar'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity style={styles.addButton} onPress={() => setIsAdding(true)}>
          <Text style={styles.addButtonText}>+ Añadir nuevo recordatorio</Text>
        </TouchableOpacity>
      )}

      <View style={styles.listContainer}>
        {reminders.length === 0 ? (
          <Text style={styles.emptyText}>No tienes recordatorios activos.</Text>
        ) : (
          reminders.map((reminder) => (
            <View key={reminder.id} style={[styles.reminderCard, reminder.completado && styles.reminderCardCompleted]}>
              <TouchableOpacity style={styles.checkboxContainer} onPress={() => handleToggle(reminder)}>
                <View style={[styles.checkbox, reminder.completado && styles.checkboxCompleted]}>
                  {reminder.completado && <Text style={styles.checkboxCheck}>✓</Text>}
                </View>
              </TouchableOpacity>
              
              <View style={styles.reminderContent}>
                <Text style={[styles.reminderTitle, reminder.completado && styles.reminderTitleCompleted]}>{reminder.titulo}</Text>
                <Text style={styles.reminderDate}>
                  {new Date(reminder.fecha).toLocaleDateString()} - {new Date(reminder.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>

              <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(reminder.id)}>
                <Text style={styles.deleteButtonText}>🗑️</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { flexGrow: 1, padding: 20, backgroundColor: '#f0f4f8' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#2D3748', marginBottom: 5 },
  subtitle: { fontSize: 14, color: '#718096', marginBottom: 25 },
  
  addButton: { backgroundColor: '#3182CE', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 20 },
  addButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  
  addCard: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 20, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, shadowOffset: { height: 2, width: 0 } },
  addCardTitle: { fontSize: 18, fontWeight: 'bold', color: '#2D3748', marginBottom: 15 },
  input: { borderWidth: 1, borderColor: '#CBD5E0', borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 15, backgroundColor: '#F7FAFC' },
  dateButton: { backgroundColor: '#EDF2F7', padding: 12, borderRadius: 8, marginBottom: 20, alignItems: 'center' },
  dateButtonText: { color: '#4A5568', fontSize: 16, fontWeight: '500' },
  
  addCardActions: { flexDirection: 'row', justifyContent: 'space-between' },
  cancelButton: { flex: 1, padding: 12, alignItems: 'center', marginRight: 10 },
  cancelButtonText: { color: '#718096', fontWeight: 'bold', fontSize: 16 },
  submitButton: { flex: 1, backgroundColor: '#48BB78', padding: 12, borderRadius: 8, alignItems: 'center' },
  submitButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },

  listContainer: { marginTop: 10 },
  emptyText: { textAlign: 'center', color: '#A0AEC0', fontSize: 16, marginTop: 20 },
  
  reminderCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 15, borderRadius: 12, marginBottom: 12, elevation: 1 },
  reminderCardCompleted: { opacity: 0.7, backgroundColor: '#F0FFF4' },
  checkboxContainer: { padding: 5 },
  checkbox: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#CBD5E0', justifyContent: 'center', alignItems: 'center' },
  checkboxCompleted: { backgroundColor: '#48BB78', borderColor: '#48BB78' },
  checkboxCheck: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  reminderContent: { flex: 1, marginLeft: 10 },
  reminderTitle: { fontSize: 16, fontWeight: 'bold', color: '#2D3748', marginBottom: 4 },
  reminderTitleCompleted: { textDecorationLine: 'line-through', color: '#A0AEC0' },
  reminderDate: { fontSize: 12, color: '#718096' },
  deleteButton: { padding: 10 },
  deleteButtonText: { fontSize: 18 },
});
