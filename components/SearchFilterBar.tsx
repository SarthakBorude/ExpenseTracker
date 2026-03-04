import DateTimePicker from '@react-native-community/datetimepicker';
import { useCallback, useState } from 'react';
import {
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

export interface Filters {
    dateFrom: Date | null;
    dateTo: Date | null;
    amountMin: string;
    amountMax: string;
}

const EMPTY_FILTERS: Filters = {
    dateFrom: null,
    dateTo: null,
    amountMin: '',
    amountMax: '',
};

interface SearchFilterBarProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
    filters: Filters;
    onFiltersChange: (filters: Filters) => void;
}

export default function SearchFilterBar({
    searchQuery,
    onSearchChange,
    filters,
    onFiltersChange,
}: SearchFilterBarProps) {
    const [showFilters, setShowFilters] = useState(false);
    const [showDateFromPicker, setShowDateFromPicker] = useState(false);
    const [showDateToPicker, setShowDateToPicker] = useState(false);

    const hasActiveFilters =
        filters.dateFrom !== null ||
        filters.dateTo !== null ||
        filters.amountMin !== '' ||
        filters.amountMax !== '';

    const handleClearFilters = useCallback(() => {
        onFiltersChange(EMPTY_FILTERS);
    }, [onFiltersChange]);

    const formatFilterDate = (date: Date | null) => {
        if (!date) return 'Any';
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const handleRemoveChip = (type: 'date' | 'amount') => {
        if (type === 'date') {
            onFiltersChange({ ...filters, dateFrom: null, dateTo: null });
        } else {
            onFiltersChange({ ...filters, amountMin: '', amountMax: '' });
        }
    };

    return (
        <View style={styles.wrapper}>
            {/* Search Row */}
            <View style={styles.searchRow}>
                <View style={styles.searchInputWrapper}>
                    <Text style={styles.searchIcon}>🔍</Text>
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search expenses..."
                        placeholderTextColor="#9ca3af"
                        value={searchQuery}
                        onChangeText={onSearchChange}
                        returnKeyType="search"
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => onSearchChange('')} style={styles.clearSearch}>
                            <Text style={styles.clearSearchText}>✕</Text>
                        </TouchableOpacity>
                    )}
                </View>

                <TouchableOpacity
                    style={[
                        styles.filterButton,
                        hasActiveFilters && styles.filterButtonActive,
                    ]}
                    onPress={() => setShowFilters(!showFilters)}
                >
                    <Text style={[styles.filterIcon, hasActiveFilters && styles.filterIconActive]}>
                        ⚙
                    </Text>
                    {hasActiveFilters && <View style={styles.filterDot} />}
                </TouchableOpacity>
            </View>

            {/* Active Filter Chips */}
            {hasActiveFilters && !showFilters && (
                <View style={styles.chipsRow}>
                    {(filters.dateFrom || filters.dateTo) && (
                        <TouchableOpacity
                            style={styles.chip}
                            onPress={() => handleRemoveChip('date')}
                        >
                            <Text style={styles.chipText}>
                                📅 {formatFilterDate(filters.dateFrom)} – {formatFilterDate(filters.dateTo)}
                            </Text>
                            <Text style={styles.chipClose}>✕</Text>
                        </TouchableOpacity>
                    )}
                    {(filters.amountMin || filters.amountMax) && (
                        <TouchableOpacity
                            style={styles.chip}
                            onPress={() => handleRemoveChip('amount')}
                        >
                            <Text style={styles.chipText}>
                                💰 ₹{filters.amountMin || '0'} – ₹{filters.amountMax || '∞'}
                            </Text>
                            <Text style={styles.chipClose}>✕</Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}

            {/* Expandable Filter Panel */}
            {showFilters && (
                <View style={styles.filterPanel}>
                    {/* Date Range */}
                    <Text style={styles.filterLabel}>Date Range</Text>
                    <View style={styles.filterRow}>
                        <TouchableOpacity
                            style={styles.datePickerButton}
                            onPress={() => setShowDateFromPicker(true)}
                        >
                            <Text style={styles.datePickerText}>
                                From: {formatFilterDate(filters.dateFrom)}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.datePickerButton}
                            onPress={() => setShowDateToPicker(true)}
                        >
                            <Text style={styles.datePickerText}>
                                To: {formatFilterDate(filters.dateTo)}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {showDateFromPicker && (
                        <DateTimePicker
                            value={filters.dateFrom || new Date()}
                            mode="date"
                            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                            onChange={(_, date) => {
                                setShowDateFromPicker(false);
                                if (date) onFiltersChange({ ...filters, dateFrom: date });
                            }}
                        />
                    )}

                    {showDateToPicker && (
                        <DateTimePicker
                            value={filters.dateTo || new Date()}
                            mode="date"
                            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                            onChange={(_, date) => {
                                setShowDateToPicker(false);
                                if (date) onFiltersChange({ ...filters, dateTo: date });
                            }}
                        />
                    )}

                    {/* Amount Range */}
                    <Text style={[styles.filterLabel, { marginTop: 14 }]}>Amount Range</Text>
                    <View style={styles.filterRow}>
                        <TextInput
                            style={styles.amountInput}
                            placeholder="Min ₹"
                            placeholderTextColor="#9ca3af"
                            keyboardType="numeric"
                            value={filters.amountMin}
                            onChangeText={(val) =>
                                onFiltersChange({ ...filters, amountMin: val })
                            }
                        />
                        <Text style={styles.rangeDash}>–</Text>
                        <TextInput
                            style={styles.amountInput}
                            placeholder="Max ₹"
                            placeholderTextColor="#9ca3af"
                            keyboardType="numeric"
                            value={filters.amountMax}
                            onChangeText={(val) =>
                                onFiltersChange({ ...filters, amountMax: val })
                            }
                        />
                    </View>

                    {/* Actions */}
                    <View style={styles.filterActions}>
                        <TouchableOpacity
                            style={styles.clearButton}
                            onPress={handleClearFilters}
                        >
                            <Text style={styles.clearButtonText}>Clear All</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.applyButton}
                            onPress={() => setShowFilters(false)}
                        >
                            <Text style={styles.applyButtonText}>Done</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        marginBottom: 16,
    },

    // Search Row
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    searchInputWrapper: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        borderRadius: 12,
        paddingHorizontal: 14,
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
    },
    searchIcon: {
        fontSize: 16,
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        paddingVertical: 13,
        fontSize: 15,
        color: '#1f2937',
    },
    clearSearch: {
        padding: 4,
    },
    clearSearchText: {
        fontSize: 16,
        color: '#9ca3af',
        fontWeight: 'bold',
    },

    // Filter Button
    filterButton: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: '#ffffff',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 2 },
    },
    filterButtonActive: {
        backgroundColor: '#2563eb',
    },
    filterIcon: {
        fontSize: 20,
        color: '#6b7280',
    },
    filterIconActive: {
        color: '#ffffff',
    },
    filterDot: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#ef4444',
    },

    // Chips
    chipsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 10,
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#eff6ff',
        borderRadius: 20,
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: '#bfdbfe',
    },
    chipText: {
        fontSize: 12,
        color: '#2563eb',
        fontWeight: '500',
    },
    chipClose: {
        fontSize: 12,
        color: '#2563eb',
        marginLeft: 6,
        fontWeight: 'bold',
    },

    // Filter Panel
    filterPanel: {
        backgroundColor: '#ffffff',
        borderRadius: 14,
        padding: 16,
        marginTop: 12,
        elevation: 3,
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
    },
    filterLabel: {
        fontSize: 13,
        fontWeight: '700',
        color: '#374151',
        marginBottom: 8,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    filterRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    datePickerButton: {
        flex: 1,
        backgroundColor: '#f3f4f6',
        borderRadius: 10,
        padding: 12,
    },
    datePickerText: {
        fontSize: 13,
        color: '#4b5563',
        fontWeight: '500',
    },
    amountInput: {
        flex: 1,
        backgroundColor: '#f3f4f6',
        borderRadius: 10,
        padding: 12,
        fontSize: 14,
        color: '#1f2937',
    },
    rangeDash: {
        fontSize: 18,
        color: '#9ca3af',
        fontWeight: 'bold',
    },

    // Actions
    filterActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 10,
        marginTop: 16,
    },
    clearButton: {
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 10,
        backgroundColor: '#f3f4f6',
    },
    clearButtonText: {
        fontSize: 14,
        color: '#6b7280',
        fontWeight: '600',
    },
    applyButton: {
        paddingVertical: 10,
        paddingHorizontal: 24,
        borderRadius: 10,
        backgroundColor: '#2563eb',
    },
    applyButtonText: {
        fontSize: 14,
        color: '#ffffff',
        fontWeight: '600',
    },
});
