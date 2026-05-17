import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../services/supabase';

export default function HomeScreen({ navigation }: any) {
  const { user, profile } = useAuth();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hola,</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <TouchableOpacity onPress={handleSignOut} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Tu estado actual</Text>
        <Text style={styles.summaryItem}>
          ✅ Diagnóstico inicial: {profile?.diagnostic_completed ? 'Completado' : 'Pendiente'}
        </Text>
        <Text style={styles.summaryItem}>
          🏢 Matrícula Mercantil: {profile?.diagnostic_tiene_empresa ? 'Constituida' : 'Pendiente'}
        </Text>
        <Text style={styles.summaryItem}>
          📄 RUT: {profile?.diagnostic_tiene_rut ? 'Tramitado' : 'Pendiente'}
        </Text>
        <Text style={styles.summaryItem}>
          ®️ Marca: {profile?.diagnostic_quiere_marca ? 'Desea registrar' : 'No priorizado'}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>Tu ruta sugerida</Text>

      {profile?.diagnostic_tiene_rut === false && (
        <TouchableOpacity style={styles.moduleCard} onPress={() => navigation.navigate('Guide', { tipo: 'rut' })}>
          <Text style={styles.moduleTitle}>1. Registro Único Tributario (RUT)</Text>
          <Text style={styles.moduleDesc}>Obtén tu identificación fiscal ante la DIAN.</Text>
          <Text style={styles.moduleProgress}>Empezar guía →</Text>
        </TouchableOpacity>
      )}

      {profile?.diagnostic_tiene_empresa === false && (
        <TouchableOpacity style={styles.moduleCard} onPress={() => navigation.navigate('Guide', { tipo: 'empresa' })}>
          <Text style={styles.moduleTitle}>2. Matrícula Mercantil</Text>
          <Text style={styles.moduleDesc}>Formaliza tu empresa ante la Cámara de Comercio.</Text>
          <Text style={styles.moduleProgress}>Empezar guía →</Text>
        </TouchableOpacity>
      )}

      {profile?.diagnostic_quiere_marca === true && (
        <TouchableOpacity style={styles.moduleCard} onPress={() => navigation.navigate('Guide', { tipo: 'marca' })}>
          <Text style={styles.moduleTitle}>3. Registro de Marca</Text>
          <Text style={styles.moduleDesc}>Protege tu nombre o logo en la SIC.</Text>
          <Text style={styles.moduleProgress}>Empezar guía →</Text>
        </TouchableOpacity>
      )}

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#f0f4f8' },
  header: { marginBottom: 30 },
  greeting: { fontSize: 24, fontWeight: 'bold', color: '#2d3748' },
  email: { fontSize: 16, color: '#718096', marginBottom: 10 },
  logoutButton: { alignSelf: 'flex-start', paddingVertical: 6, paddingHorizontal: 12, backgroundColor: '#e2e8f0', borderRadius: 6 },
  logoutText: { color: '#4a5568', fontWeight: 'bold' },
  
  summaryCard: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 30, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  summaryTitle: { fontSize: 18, fontWeight: 'bold', color: '#2b6cb0', marginBottom: 15 },
  summaryItem: { fontSize: 15, color: '#4a5568', marginBottom: 8 },

  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#2d3748', marginBottom: 15 },
  moduleCard: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 15, borderLeftWidth: 4, borderLeftColor: '#3182ce', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3, elevation: 1 },
  moduleTitle: { fontSize: 18, fontWeight: 'bold', color: '#2d3748', marginBottom: 5 },
  moduleDesc: { fontSize: 14, color: '#718096', marginBottom: 15 },
  moduleProgress: { fontSize: 12, fontWeight: 'bold', color: '#38a169' },
});
