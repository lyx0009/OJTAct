import { useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome from '@expo/vector-icons/FontAwesome';

export default function EditComment({
  visible,
  comment,
  onClose,
  onUpdate,
  isUpdating = false,
}) {
  const [body, setBody] = useState(comment?.body ?? '');
  const authorName = typeof comment?.user?.name === 'string'
    ? comment.user.name.trim()
    : 'Someone';
  const initials = authorName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('') || '--';

  const handleUpdate = async () => {
    const updatedBody = body.trim();
    if (!updatedBody) {
      Alert.alert('Error', 'Comment cannot be empty.');
      return;
    }

    if (isUpdating) {
      return;
    }

    try {
      await onUpdate(updatedBody);
      onClose();
    } catch (error) {
      Alert.alert(
        'Error',
        error?.response?.data?.message ?? 'Failed to update comment. Please try again.'
      );
    }
  };

  return (
    <Modal
      animationType="slide"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back to comment options"
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />
        <SafeAreaView edges={['bottom']} style={styles.panel}>
          <View style={styles.header}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Back to comment options"
              onPress={onClose}
              style={styles.backButton}
            >
              <FontAwesome name="angle-left" size={28} color="#303936" />
            </Pressable>
            <Text style={styles.headerTitle}>Edit</Text>
            <View style={styles.headerSpacer} />
          </View>
          <View style={styles.commentRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <TextInput
              value={body}
              onChangeText={setBody}
              style={styles.commentInput}
              multiline
              editable={!isUpdating}
            />
          </View>
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={isUpdating}
              style={[styles.button, styles.updateButton, isUpdating && styles.disabledButton]}
              onPress={handleUpdate}
            >
              <Text style={styles.updateText}>{isUpdating ? 'Updating...' : 'Update'}</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.18)',
  },
  panel: {
    flex: 1,
    marginTop: '10%',
    backgroundColor: '#f7f6f0',
  },
  header: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#c7ccc8',
  },
  backButton: {
    width: 42,
    height: '100%',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingLeft: 10,
  },
  headerTitle: {
    flex: 1,
    color: '#202b28',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  headerSpacer: {
    width: 42,
  },
  commentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 14,
    marginTop: 10,
  },
  avatar: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: '#d48a4d',
  },
  avatarText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '700',
  },
  commentInput: {
    flex: 1,
    minHeight: 38,
    maxHeight: 100,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#dce4df',
    borderRadius: 7,
    backgroundColor: '#ffffff',
    color: '#303936',
    fontSize: 13,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 8,
    marginRight: 16,
  },
  button: {
    minWidth: 62,
    minHeight: 32,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 7,
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#cdd2ce',
    backgroundColor: '#ffffff',
  },
  cancelText: {
    color: '#303936',
    fontSize: 10,
  },
  updateButton: {
    backgroundColor: '#245b50',
  },
  updateText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.6,
  },
});