import {
    Category,
    DEFAULT_EXPENSE_CATEGORIES,
    DEFAULT_INCOME_CATEGORIES,
    loadCustomCategories,
    saveCustomCategory,
} from '@/constants/categories';
import { TransactionType } from '@/types/expense';
import { useEffect, useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface CategoryPickerProps {
    selectedId: string;
    onSelect: (category: Category) => void;
    type?: TransactionType; // filters categories by type
}

const EMOJI_OPTIONS = [
    '🍕', '🍜', '🥤', '🎮', '🎵', '💊', '🐾', '👕',
    '💄', '🏋️', '📝', '🎨', '🧹', '🚿', '📸', '🎂',
    '🏦', '💻', '🎧', '⚽', '🧳', '🍷', '🌿', '🔌',
];

export default function CategoryPicker({ selectedId, onSelect, type = 'expense' }: CategoryPickerProps) {
    const defaults = type === 'income' ? DEFAULT_INCOME_CATEGORIES : DEFAULT_EXPENSE_CATEGORIES;
    const [allCategories, setAllCategories] = useState<Category[]>(defaults);
    const [showAddModal, setShowAddModal] = useState(false);
    const [newName, setNewName] = useState('');
    const [newEmoji, setNewEmoji] = useState('📌');

    useEffect(() => {
        setAllCategories(defaults); // reset when type changes
        loadCustomCategories().then((custom) => {
            const filtered = custom.filter((c) => c.type === type || !c.type);
            setAllCategories([...defaults, ...filtered]);
        });
    }, [type]);

    const handleAddCategory = async () => {
        const trimmed = newName.trim();
        if (!trimmed) {
            Alert.alert('Error', 'Please enter a category name');
            return;
        }

        const duplicate = allCategories.find(
            (c) => c.name.toLowerCase() === trimmed.toLowerCase()
        );
        if (duplicate) {
            Alert.alert('Duplicate Category', `A category named "${duplicate.name}" already exists.`);
            return;
        }

        const newCat: Category = {
            id: `custom_${Date.now()}`,
            name: trimmed,
            icon: newEmoji,
            color: '#6b7280',
            type,
        };

        await saveCustomCategory(newCat);
        setAllCategories((prev) => [...prev, newCat]);
        onSelect(newCat);
        setNewName('');
        setNewEmoji('📌');
        setShowAddModal(false);
    };

    return (
        <View style={styles.wrapper}>
            <Text style={styles.label}>CATEGORY</Text>
            <View style={styles.grid}>
                {allCategories.map((cat) => {
                    const isSelected = selectedId === cat.id;
                    return (
                        <TouchableOpacity
                            key={cat.id}
                            style={[
                                styles.chip,
                                isSelected && { backgroundColor: cat.color, borderColor: cat.color },
                            ]}
                            onPress={() => onSelect(cat)}
                            activeOpacity={0.7}
                        >
                            <Text style={styles.chipIcon}>{cat.icon}</Text>
                            <Text
                                style={[
                                    styles.chipText,
                                    isSelected && { color: '#ffffff' },
                                ]}
                                numberOfLines={1}
                            >
                                {cat.name}
                            </Text>
                        </TouchableOpacity>
                    );
                })}

                {/* Add New Button */}
                <TouchableOpacity
                    style={[styles.chip, styles.addChip]}
                    onPress={() => setShowAddModal(true)}
                    activeOpacity={0.7}
                >
                    <Text style={styles.chipIcon}>➕</Text>
                    <Text style={[styles.chipText, { color: '#2563eb' }]}>Add New</Text>
                </TouchableOpacity>
            </View>

            {/* Add Category Modal */}
            <Modal
                visible={showAddModal}
                transparent
                animationType="fade"
                onRequestClose={() => setShowAddModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>New Category</Text>

                        <Text style={styles.modalLabel}>Name</Text>
                        <TextInput
                            style={styles.modalInput}
                            placeholder="e.g. Groceries"
                            placeholderTextColor="#9ca3af"
                            value={newName}
                            onChangeText={setNewName}
                            autoFocus
                        />

                        <Text style={styles.modalLabel}>Pick an Icon</Text>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.emojiRow}
                        >
                            {EMOJI_OPTIONS.map((emoji) => (
                                <TouchableOpacity
                                    key={emoji}
                                    style={[
                                        styles.emojiOption,
                                        newEmoji === emoji && styles.emojiSelected,
                                    ]}
                                    onPress={() => setNewEmoji(emoji)}
                                >
                                    <Text style={styles.emojiText}>{emoji}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={styles.modalCancel}
                                onPress={() => {
                                    setShowAddModal(false);
                                    setNewName('');
                                    setNewEmoji('📌');
                                }}
                            >
                                <Text style={styles.modalCancelText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={styles.modalSave}
                                onPress={handleAddCategory}
                            >
                                <Text style={styles.modalSaveText}>Add</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        marginBottom: 20,
    },
    label: {
        fontSize: 12,
        fontWeight: '700',
        color: '#6b7280',
        letterSpacing: 1,
        marginBottom: 10,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        borderWidth: 1.5,
        borderColor: '#e5e7eb',
        borderRadius: 22,
        paddingVertical: 8,
        paddingHorizontal: 14,
        gap: 6,
    },
    chipIcon: {
        fontSize: 16,
    },
    chipText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#374151',
    },
    addChip: {
        borderColor: '#bfdbfe',
        borderStyle: 'dashed',
        backgroundColor: '#eff6ff',
    },

    // Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    modalContent: {
        backgroundColor: '#ffffff',
        borderRadius: 20,
        padding: 24,
        width: '100%',
        maxWidth: 360,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 20,
        textAlign: 'center',
    },
    modalLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#6b7280',
        letterSpacing: 0.5,
        marginBottom: 8,
        marginTop: 4,
    },
    modalInput: {
        backgroundColor: '#f3f4f6',
        borderRadius: 12,
        padding: 14,
        fontSize: 16,
        color: '#1f2937',
        marginBottom: 16,
    },
    emojiRow: {
        gap: 8,
        paddingVertical: 4,
        marginBottom: 20,
    },
    emojiOption: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#f3f4f6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    emojiSelected: {
        backgroundColor: '#dbeafe',
        borderWidth: 2,
        borderColor: '#2563eb',
    },
    emojiText: {
        fontSize: 22,
    },
    modalActions: {
        flexDirection: 'row',
        gap: 12,
    },
    modalCancel: {
        flex: 1,
        padding: 14,
        borderRadius: 12,
        backgroundColor: '#f3f4f6',
        alignItems: 'center',
    },
    modalCancelText: {
        color: '#6b7280',
        fontSize: 15,
        fontWeight: '600',
    },
    modalSave: {
        flex: 1,
        padding: 14,
        borderRadius: 12,
        backgroundColor: '#2563eb',
        alignItems: 'center',
    },
    modalSaveText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: 'bold',
    },
});
