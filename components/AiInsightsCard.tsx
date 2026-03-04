import { getAllCategories } from '@/constants/categories';
import * as database from '@/services/database';
import { getSpendingInsights } from '@/services/grokService';
import { useCallback, useState } from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const INSIGHTS_CACHE_EXPIRY = 1000 * 60 * 60; // 1 hour

export default function AiInsightsCard() {
    const [insights, setInsights] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchInsights = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            // Check cache first
            const cached = await database.getSetting('ai_insights_cache');
            if (cached) {
                const { text, timestamp } = JSON.parse(cached);
                if (Date.now() - timestamp < INSIGHTS_CACHE_EXPIRY) {
                    setInsights(text);
                    setLoading(false);
                    return;
                }
            }

            const [expenses, incomeRaw, categories] = await Promise.all([
                database.getAllExpenses(),
                database.getSetting('monthly_income'),
                getAllCategories(),
            ]);

            const income = incomeRaw ? Number(incomeRaw) : 20000;

            if (expenses.length === 0) {
                setInsights('📝 Start adding expenses to get AI-powered spending insights!');
                setLoading(false);
                return;
            }

            const text = await getSpendingInsights({
                expenses,
                categories,
                income,
                currency: '₹',
            });

            setInsights(text);

            // Cache the result
            await database.setSetting(
                'ai_insights_cache',
                JSON.stringify({ text, timestamp: Date.now() })
            );
        } catch (err: any) {
            setError(err.message || 'Could not generate insights. Please try again.');
        } finally {
            setLoading(false);
        }
    }, []);

    return (
        <View style={styles.card}>
            <View style={styles.headerRow}>
                <Text style={styles.sparkle}>✨</Text>
                <Text style={styles.headerTitle}>AI Insights</Text>
                {insights && (
                    <TouchableOpacity
                        onPress={fetchInsights}
                        disabled={loading}
                        style={styles.refreshButton}
                    >
                        <Text style={styles.refreshText}>{loading ? '...' : '↻'}</Text>
                    </TouchableOpacity>
                )}
            </View>

            {loading && (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="small" color="#8b5cf6" />
                    <Text style={styles.loadingText}>Analyzing your spending...</Text>
                </View>
            )}

            {error && !loading && (
                <View>
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity onPress={fetchInsights} style={styles.retryButton}>
                        <Text style={styles.retryText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            )}

            {insights && !loading && !error && (
                <Text style={styles.insightsText}>{insights}</Text>
            )}

            {!insights && !loading && !error && (
                <TouchableOpacity onPress={fetchInsights} style={styles.generateButton}>
                    <Text style={styles.generateText}>🔍 Generate Insights</Text>
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#faf5ff',
        borderRadius: 16,
        padding: 18,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#e9d5ff',
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    sparkle: {
        fontSize: 20,
        marginRight: 8,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#7c3aed',
        flex: 1,
    },
    refreshButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#ede9fe',
        justifyContent: 'center',
        alignItems: 'center',
    },
    refreshText: {
        fontSize: 18,
        color: '#7c3aed',
        fontWeight: 'bold',
    },
    loadingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 8,
    },
    loadingText: {
        fontSize: 13,
        color: '#7c3aed',
        fontStyle: 'italic',
    },
    insightsText: {
        fontSize: 14,
        lineHeight: 22,
        color: '#4c1d95',
    },
    errorText: {
        fontSize: 13,
        color: '#dc2626',
        marginBottom: 8,
    },
    retryButton: {
        alignSelf: 'flex-start',
        paddingVertical: 6,
        paddingHorizontal: 14,
        borderRadius: 8,
        backgroundColor: '#fecaca',
    },
    retryText: {
        fontSize: 13,
        color: '#dc2626',
        fontWeight: '600',
    },
    generateButton: {
        alignSelf: 'center',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 12,
        backgroundColor: '#ede9fe',
    },
    generateText: {
        fontSize: 14,
        color: '#7c3aed',
        fontWeight: '600',
    },
});
