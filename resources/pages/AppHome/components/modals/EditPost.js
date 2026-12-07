import { useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export default function EditPost({ visible, post, onClose, onSave, isSaving = false }) {
  const [title, setTitle] = useState(post?.title ?? '');
  const [body, setBody] = useState(post?.body ?? '');

  const handleSave = async () => {
    const updatedTitle = title.trim();
    const updatedBody = body.trim();

    if (!updatedTitle || !updatedBody) {
      Alert.alert('Error', 'Please enter both title and body for the post.');
      return;
    }

    if (isSaving) {
      return;
    }

    try {
      await onSave({ title: updatedTitle, body: updatedBody });
      onClose();
    } catch (error) {
      Alert.alert(
        'Error',
        error?.response?.data?.message ?? 'Failed to update post. Please try again.'
      );
    }
  };

  return (
    <Modal
      animationType="fade"
      transparent
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.form}>
          <Text style={styles.heading}>Edit Post</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Title"
            style={styles.titleInput}
            editable={!isSaving}
          />
          <TextInput
            value={body}
            onChangeText={setBody}
            placeholder="Body"
            multiline
            textAlignVertical="top"
            style={styles.bodyInput}
            editable={!isSaving}
          />
          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              disabled={isSaving}
              style={[styles.button, styles.cancelButton, isSaving && styles.disabledButton]}
              onPress={onClose}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={isSaving}
              style={[styles.button, styles.saveButton, isSaving && styles.disabledButton]}
              onPress={handleSave}
            >
              <Text style={styles.saveText}>{isSaving ? 'Saving...' : 'Save'}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
  },
  form: {
    width: '100%',
    maxWidth: 360,
    gap: 6,
    padding: 8,
    borderRadius: 10,
    backgroundColor: '#f5fbf7',
  },
  heading: {
    marginHorizontal: 4,
    color: '#202b28',
    fontSize: 11,
    fontWeight: '700',
  },
  titleInput: {
    minHeight: 30,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: '#dce4df',
    borderRadius: 8,
    backgroundColor: '#ffffff',
    color: '#d48a4d',
    fontSize: 10,
  },
  bodyInput: {
    minHeight: 44,
    maxHeight: 120,
    paddingHorizontal: 8,
    paddingTop: 8,
    borderWidth: 1,
    borderColor: '#dce4df',
    borderRadius: 8,
    backgroundColor: '#ffffff',
    color: '#202b28',
    fontSize: 10,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    flex: 1,
    minHeight: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  cancelButton: {
    backgroundColor: '#ffffff',
  },
  cancelText: {
    color: '#303936',
    fontSize: 10,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#245b50',
  },
  saveText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.6,
  },
});