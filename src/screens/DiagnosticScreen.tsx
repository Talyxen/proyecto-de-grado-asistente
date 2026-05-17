import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../services/supabase';

export default function DiagnosticScreen({ navigation }: any) {
  const { user, refreshProfile } = useAuth();
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState({
    tieneEmpresa: false,
    tieneRUT: false,
    quiereMarca: false,
  });

  const handleNext = async (key: string, value: boolean) => {
    const newAnswers = { ...answers, [key]: value };
    setAnswers(newAnswers);
    
    if (step < 3) {
      setStep(step + 1);
    } else {
      // Guardar el resultado en Supabase si el usuario está logueado
      if (user) {
        const { error } = await supabase.from('profiles').update({
          diagnostic_tiene_empresa: newAnswers.tieneEmpresa,
          diagnostic_tiene_rut: newAnswers.tieneRUT,
          diagnostic_quiere_marca: newAnswers.quiereMarca,
          diagnostic_completed: true,
        }).eq('id', user.id);

        if (error) {
          console.error("Error guardando diagnóstico:", error);
        } else {
          // Refrescar el contexto global con los nuevos datos del perfil
          await refreshProfile();
        }
      }

      // Finalizar diagnóstico y navegar al Main con la ruta generada
      navigation.replace('MainTabs');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Diagnóstico Inicial</Text>
      <Text style={styles.subtitle}>
        Vamos a crear una ruta personalizada para ti. Responde estas breves preguntas.
      </Text>

      {step === 1 && (
        <View style={styles.questionContainer}>
          <Text style={styles.question}>1. ¿Ya tienes constituida legalmente tu empresa (Matrícula Mercantil)?</Text>
          <TouchableOpacity style={styles.button} onPress={() => handleNext('tieneEmpresa', true)}>
            <Text style={styles.buttonText}>Sí, ya la tengo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonOutline} onPress={() => handleNext('tieneEmpresa', false)}>
            <Text style={styles.buttonOutlineText}>No, apenas voy a empezar</Text>
          </TouchableOpacity>
        </View>
      )}

      {step === 2 && (
        <View style={styles.questionContainer}>
          <Text style={styles.question}>2. ¿Cuentas con Registro Único Tributario (RUT) actualizado?</Text>
          <TouchableOpacity style={styles.button} onPress={() => handleNext('tieneRUT', true)}>
            <Text style={styles.buttonText}>Sí, ya lo tengo</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonOutline} onPress={() => handleNext('tieneRUT', false)}>
            <Text style={styles.buttonOutlineText}>No / No estoy seguro</Text>
          </TouchableOpacity>
        </View>
      )}

      {step === 3 && (
        <View style={styles.questionContainer}>
          <Text style={styles.question}>3. ¿Deseas proteger el nombre o logo de tu producto/servicio (Registro de Marca)?</Text>
          <TouchableOpacity style={styles.button} onPress={() => handleNext('quiereMarca', true)}>
            <Text style={styles.buttonText}>Sí, quiero registrar mi marca</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.buttonOutline} onPress={() => handleNext('quiereMarca', false)}>
            <Text style={styles.buttonOutlineText}>No por ahora</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { width: `${(step / 3) * 100}%` }]} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#f9f9f9', justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 10, textAlign: 'center', color: '#1A365D' },
  subtitle: { fontSize: 16, marginBottom: 40, textAlign: 'center', color: '#4A5568' },
  questionContainer: { backgroundColor: '#fff', padding: 20, borderRadius: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  question: { fontSize: 18, fontWeight: '600', color: '#2D3748', marginBottom: 20 },
  button: { backgroundColor: '#3182CE', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 10 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  buttonOutline: { backgroundColor: '#fff', padding: 15, borderRadius: 8, alignItems: 'center', borderWidth: 1, borderColor: '#3182CE' },
  buttonOutlineText: { color: '#3182CE', fontSize: 16, fontWeight: 'bold' },
  progressContainer: { height: 6, backgroundColor: '#E2E8F0', borderRadius: 3, marginTop: 40 },
  progressBar: { height: '100%', backgroundColor: '#3182CE', borderRadius: 3 },
});
