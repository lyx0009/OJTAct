import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function DeleteModal({
  visible,
  type,
  onCancel,
  onDelete,
  isDeleting = false,
}) {
  if (!visible) {
    return null;
  }

  const itemName = type === 'post' ? 'post' : 'comment';

  return (
    <View style={styles.container}>
      <View style={styles.dialog}>
        <Text style={styles.title}>Delete this {itemName}?</Text>
        <Text style={styles.warning}>
          Warning: This action cannot be undone and will permanently remove this {itemName}.
        </Text>
        <View style={styles.buttons}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: isDeleting }}
            disabled={isDeleting}
            style={[styles.button, styles.cancelButton]}
            onPress={onCancel}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: isDeleting }}
            disabled={isDeleting}
            style={[styles.button, styles.deleteButton]}
            onPress={onDelete}
          >
            <Text style={styles.deleteText}>{isDeleting ? 'Deleting...' : 'Delete'}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 26,
  },
  dialog: {
    width: '100%',
    maxWidth: 360,
    padding: 14,
    borderWidth: 1,
    borderColor: '#ff5b5b',
    borderRadius: 10,
    backgroundColor: '#fffdfa',
  },
  title: {
    marginBottom: 8,
    color: '#f12626',
    fontSize: 13,
    fontWeight: '700',
  },
  warning: {
    marginBottom: 12,
    color: '#555b59',
    fontSize: 10,
    lineHeight: 14,
  },
  buttons: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    flex: 1,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#dce4df',
    backgroundColor: '#f8f8f5',
  },
  cancelText: {
    color: '#303936',
    fontSize: 11,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#ff1717',
  },
  deleteText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
});