import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { getGuideByType, getStepsByGuideId, getUserProgress, toggleStepCompletion, Guide, Step, UserProgress } from '../services/guidesService';
import { getChecklistByGuideId, getChecklistItems, getUserChecklistProgress, toggleChecklistItemCompletion, Checklist, ChecklistItem } from '../services/checklistService';

export default function GuideScreen({ route, navigation }: any) {
  const { tipo } = route.params; // 'rut', 'empresa', 'marca'
  const { user } = useAuth();
  
  const [guide, setGuide] = useState<Guide | null>(null);
  const [steps, setSteps] = useState<Step[]>([]);
  const [progress, setProgress] = useState<Record<string, boolean>>({});
  
  // Estado para Checklist
  const [checklist, setChecklist] = useState<Checklist | null>(null);
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>([]);
  const [checklistProgress, setChecklistProgress] = useState<Record<string, boolean>>({});

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGuideData();
  }, [tipo]);

  const loadGuideData = async () => {
    if (!user) return;
    setLoading(true);

    const fetchedGuide = await getGuideByType(tipo);
    if (fetchedGuide) {
      setGuide(fetchedGuide);
      const fetchedSteps = await getStepsByGuideId(fetchedGuide.id);
      setSteps(fetchedSteps);

      const stepIds = fetchedSteps.map(s => s.id);
      const fetchedProgress = await getUserProgress(user.id, stepIds);
      
      const progressMap: Record<string, boolean> = {};
      fetchedProgress.forEach(p => {
        progressMap[p.step_id] = p.completado;
      });
      setProgress(progressMap);

      // Cargar Checklist
      const fetchedChecklist = await getChecklistByGuideId(fetchedGuide.id);
      if (fetchedChecklist) {
        setChecklist(fetchedChecklist);
        const items = await getChecklistItems(fetchedChecklist.id);
        setChecklistItems(items);

        const itemIds = items.map(i => i.id);
        const fetchedChecklistProgress = await getUserChecklistProgress(user.id, itemIds);

        const checkProgressMap: Record<string, boolean> = {};
        fetchedChecklistProgress.forEach(p => {
          checkProgressMap[p.item_id] = p.completado;
        });
        setChecklistProgress(checkProgressMap);
      } else {
        setChecklist(null);
        setChecklistItems([]);
        setChecklistProgress({});
      }
    }
    
    setLoading(false);
  };

  const handleToggleStep = async (stepId: string) => {
    if (!user) return;
    
    // Optimistic UI update
    const currentStatus = !!progress[stepId];
    const newStatus = !currentStatus;
    
    setProgress(prev => ({ ...prev, [stepId]: newStatus }));

    const success = await toggleStepCompletion(user.id, stepId, newStatus);
    if (!success) {
      // Revert on failure
      setProgress(prev => ({ ...prev, [stepId]: currentStatus }));
    }
  };

  const handleToggleChecklistItem = async (itemId: string) => {
    if (!user) return;
    
    // Optimistic UI update
    const currentStatus = !!checklistProgress[itemId];
    const newStatus = !currentStatus;
    
    setChecklistProgress(prev => ({ ...prev, [itemId]: newStatus }));

    const success = await toggleChecklistItemCompletion(user.id, itemId, newStatus);
    if (!success) {
      // Revert on failure
      setChecklistProgress(prev => ({ ...prev, [itemId]: currentStatus }));
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3182CE" />
      </View>
    );
  }

  if (!guide) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>No se encontró la guía solicitada.</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const completedCount = steps.filter(s => progress[s.id]).length;
  const progressPercentage = steps.length > 0 ? (completedCount / steps.length) * 100 : 0;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <TouchableOpacity style={styles.backButtonTop} onPress={() => navigation.goBack()}>
        <Text style={styles.backButtonTextTop}>← Volver al Panel</Text>
      </TouchableOpacity>

      <Text style={styles.title}>{guide.titulo}</Text>
      <Text style={styles.description}>{guide.descripcion}</Text>

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressText}>Tu progreso de pasos</Text>
          <Text style={styles.progressPercentage}>{Math.round(progressPercentage)}%</Text>
        </View>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${progressPercentage}%` }]} />
        </View>
      </View>

      {checklist && checklistItems.length > 0 && (
        <View style={styles.checklistSection}>
          <Text style={styles.checklistTitle}>📋 {checklist.titulo}</Text>
          <Text style={styles.checklistSubtitle}>Prepara estos requisitos antes de comenzar los pasos.</Text>
          
          {checklistItems.map((item) => {
            const isCompleted = !!checklistProgress[item.id];
            return (
              <TouchableOpacity 
                key={item.id} 
                style={styles.checklistItem}
                onPress={() => handleToggleChecklistItem(item.id)}
              >
                <View style={[styles.checkbox, isCompleted && styles.checkboxCompleted]}>
                  {isCompleted && <Text style={styles.checkboxCheck}>✓</Text>}
                </View>
                <Text style={[styles.checklistItemText, isCompleted && styles.checklistItemTextCompleted]}>
                  {item.descripcion}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      <View style={styles.stepsContainer}>
        {steps.map((step, index) => {
          const isCompleted = !!progress[step.id];
          return (
            <TouchableOpacity 
              key={step.id} 
              style={[styles.stepCard, isCompleted && styles.stepCardCompleted]}
              onPress={() => handleToggleStep(step.id)}
            >
              <View style={styles.stepHeader}>
                <View style={[styles.stepCircle, isCompleted && styles.stepCircleCompleted]}>
                  <Text style={[styles.stepNumber, isCompleted && styles.stepNumberCompleted]}>
                    {isCompleted ? '✓' : index + 1}
                  </Text>
                </View>
                <Text style={[styles.stepTitle, isCompleted && styles.stepTitleCompleted]}>
                  {step.titulo}
                </Text>
              </View>
              <Text style={styles.stepDescription}>{step.descripcion}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorText: { fontSize: 16, color: '#E53E3E', marginBottom: 20 },
  backButton: { padding: 10, backgroundColor: '#EDF2F7', borderRadius: 8 },
  backButtonText: { color: '#4A5568', fontWeight: 'bold' },
  
  container: { flexGrow: 1, padding: 20, backgroundColor: '#F7FAFC' },
  backButtonTop: { marginBottom: 20, alignSelf: 'flex-start' },
  backButtonTextTop: { color: '#3182CE', fontSize: 16, fontWeight: '600' },
  
  title: { fontSize: 28, fontWeight: 'bold', color: '#2D3748', marginBottom: 10 },
  description: { fontSize: 16, color: '#718096', marginBottom: 25, lineHeight: 24 },
  
  progressSection: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 30, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 5 },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  progressText: { fontSize: 16, fontWeight: 'bold', color: '#4A5568' },
  progressPercentage: { fontSize: 16, fontWeight: 'bold', color: '#3182CE' },
  progressBarBg: { height: 8, backgroundColor: '#E2E8F0', borderRadius: 4 },
  progressBarFill: { height: '100%', backgroundColor: '#3182CE', borderRadius: 4 },
  
  stepsContainer: { paddingBottom: 20 },
  stepCard: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: '#E2E8F0', elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 },
  stepCardCompleted: { borderColor: '#48BB78', backgroundColor: '#F0FFF4' },
  stepHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  stepCircle: { width: 30, height: 30, borderRadius: 15, backgroundColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  stepCircleCompleted: { backgroundColor: '#48BB78' },
  stepNumber: { fontSize: 14, fontWeight: 'bold', color: '#718096' },
  stepNumberCompleted: { color: '#fff' },
  stepTitle: { fontSize: 18, fontWeight: 'bold', color: '#2D3748', flex: 1 },
  stepTitleCompleted: { color: '#276749' },
  stepDescription: { fontSize: 15, color: '#4A5568', lineHeight: 22, marginLeft: 45 },

  checklistSection: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 30, borderWidth: 1, borderColor: '#E2E8F0', elevation: 1 },
  checklistTitle: { fontSize: 18, fontWeight: 'bold', color: '#2D3748', marginBottom: 5 },
  checklistSubtitle: { fontSize: 14, color: '#718096', marginBottom: 15 },
  checklistItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  checkbox: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: '#CBD5E0', marginRight: 12, justifyContent: 'center', alignItems: 'center' },
  checkboxCompleted: { backgroundColor: '#3182CE', borderColor: '#3182CE' },
  checkboxCheck: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  checklistItemText: { fontSize: 16, color: '#4A5568', flex: 1 },
  checklistItemTextCompleted: { color: '#A0AEC0', textDecorationLine: 'line-through' },
});
