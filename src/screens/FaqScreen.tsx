import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { getAllFaqs, FAQ } from '../services/faqService';

export default function FaqScreen() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Filtros por categoría
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');

  useEffect(() => {
    loadFaqs();
  }, []);

  const loadFaqs = async () => {
    setLoading(true);
    const data = await getAllFaqs();
    setFaqs(data);

    // Extraer categorías únicas
    const uniqueCategories = Array.from(new Set(data.map(faq => faq.categoria)));
    setCategories(['Todas', ...uniqueCategories]);

    setLoading(false);
  };

  const toggleExpand = (id: string) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  const filteredFaqs = selectedCategory === 'Todas' 
    ? faqs 
    : faqs.filter(faq => faq.categoria === selectedCategory);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3182CE" />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Preguntas Frecuentes</Text>
      <Text style={styles.subtitle}>Encuentra respuestas a las dudas más comunes sobre la formalización empresarial.</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
        {categories.map((cat) => (
          <TouchableOpacity 
            key={cat} 
            style={[styles.filterChip, selectedCategory === cat && styles.filterChipActive]}
            onPress={() => setSelectedCategory(cat)}
          >
            <Text style={[styles.filterText, selectedCategory === cat && styles.filterTextActive]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.faqList}>
        {filteredFaqs.length === 0 ? (
          <Text style={styles.emptyText}>No hay preguntas en esta categoría.</Text>
        ) : (
          filteredFaqs.map((faq) => {
            const isExpanded = expandedId === faq.id;
            return (
              <View key={faq.id} style={styles.faqCard}>
                <TouchableOpacity style={styles.questionRow} onPress={() => toggleExpand(faq.id)}>
                  <Text style={styles.questionText}>{faq.pregunta}</Text>
                  <Text style={styles.iconText}>{isExpanded ? '−' : '+'}</Text>
                </TouchableOpacity>
                {isExpanded && (
                  <View style={styles.answerContainer}>
                    <Text style={styles.answerText}>{faq.respuesta}</Text>
                  </View>
                )}
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  container: { flexGrow: 1, padding: 20, backgroundColor: '#f0f4f8' },
  title: { fontSize: 28, fontWeight: 'bold', color: '#2D3748', marginBottom: 5 },
  subtitle: { fontSize: 14, color: '#718096', marginBottom: 20 },
  
  filterContainer: { flexDirection: 'row', marginBottom: 20, flexGrow: 0 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: '#E2E8F0', marginRight: 10, alignSelf: 'flex-start' },
  filterChipActive: { backgroundColor: '#3182CE' },
  filterText: { color: '#4A5568', fontWeight: 'bold' },
  filterTextActive: { color: '#fff' },

  faqList: { paddingBottom: 20 },
  emptyText: { textAlign: 'center', color: '#A0AEC0', fontSize: 16, marginTop: 20 },
  
  faqCard: { backgroundColor: '#fff', borderRadius: 12, marginBottom: 12, overflow: 'hidden', elevation: 1, borderWidth: 1, borderColor: '#EDF2F7' },
  questionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: '#fff' },
  questionText: { fontSize: 16, fontWeight: 'bold', color: '#2D3748', flex: 1, paddingRight: 10 },
  iconText: { fontSize: 20, fontWeight: 'bold', color: '#718096' },
  answerContainer: { padding: 16, paddingTop: 0, backgroundColor: '#fff' },
  answerText: { fontSize: 15, color: '#4A5568', lineHeight: 22 },
});
