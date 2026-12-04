import React from 'react';
import { ScrollView, Text, TouchableOpacity, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { spacing, layout } from '../theme/spacing';

interface CategoryChipsProps {
  categories: { idCategory?: string; strCategory: string }[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export const CategoryChips: React.FC<CategoryChipsProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
}) => {
  const { colors } = useTheme();
  const allCategories = [{ strCategory: 'All' }, ...categories];

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {allCategories.map((item) => {
          const isSelected =
            selectedCategory.toLowerCase() === item.strCategory.toLowerCase();
          return (
            <TouchableOpacity
              key={item.strCategory}
              style={[
                styles.chip,
                {
                  backgroundColor: isSelected ? colors.primary : colors.surface,
                  borderColor: isSelected ? colors.primary : colors.surfaceBorder,
                },
              ]}
              onPress={() => onSelectCategory(item.strCategory)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Category ${item.strCategory}${isSelected ? ', selected' : ''}`}
            >
              {isSelected && (
                <Feather
                  name="check"
                  size={14}
                  color={colors.textInverse}
                  style={styles.checkIcon}
                />
              )}
              <Text
                style={[
                  styles.chipText,
                  {
                    color: isSelected ? colors.textInverse : colors.textSecondary,
                    fontWeight: isSelected ? '700' : '600',
                  },
                ]}
              >
                {item.strCategory}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.xs,
  },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 8,
    alignItems: 'center',
    paddingVertical: 4,
  },
  chip: {
    flexDirection: 'row',
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: layout.borderRadiusPill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkIcon: {
    marginRight: 6,
  },
  chipText: {
    fontSize: 13,
    lineHeight: 18,
  },
});
