import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { TabPage } from '../../components/layout/tab-page';
import { colors } from '../../theme/colors';
import { PRIVACY_TOOLS } from './privacy-tools';

type ToolsScreenProps = {
  selectedToolId?: string;
};

export function ToolsScreen({ selectedToolId }: ToolsScreenProps) {
  return (
    <TabPage subtitle="Choose what you want to protect before sharing." title="Privacy Tools">
      <View style={styles.list}>
        {PRIVACY_TOOLS.map((tool) => {
          const selected = tool.id === selectedToolId;

          return (
            <View key={tool.id} style={[styles.row, selected && styles.rowSelected]}>
              <Image
                source={tool.image}
                style={{ width: 58, height: 58 }}
                contentFit="contain"
                accessibilityLabel={`${tool.title} illustration`}
              />
              <View style={styles.copy}>
                <Text style={styles.title}>{tool.title}</Text>
                <Text style={styles.description}>{tool.description}</Text>
              </View>
              {selected ? <Text style={styles.selected}>Selected</Text> : null}
            </View>
          );
        })}
      </View>
    </TabPage>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  row: {
    minHeight: 92,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 23,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
  },
  rowSelected: { borderColor: colors.primary, backgroundColor: '#F8F4FF' },
  copy: { flex: 1, gap: 4 },
  title: { color: colors.label, fontSize: 17, fontWeight: '700' },
  description: { color: colors.secondaryLabel, fontSize: 14, lineHeight: 19 },
  selected: { color: colors.primaryDark, fontSize: 12, fontWeight: '700' },
});
