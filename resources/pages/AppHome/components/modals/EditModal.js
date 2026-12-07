import { useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import DeleteModal from './DeleteModal';

export default function EditModal({
  visible,
  onClose,
  type = 'comment',
  target,
  onEdit,
  onDelete,
  isDeleting = false,
}) {
  const itemName = type === 'post' ? 'Post' : 'Comment';
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleClose = () => {
    setConfirmDelete(false);
    onClose();
  };

  const handleCancelDelete = () => {
    setConfirmDelete(false);
  };

  const showPlaceholder = (action) => {
    Alert.alert(action, `${action} functionality will be added later.`);
  };

  const handleEdit = () => {
    if (target && onEdit) {
      onEdit(target);
      return;
    }

    showPlaceholder(`Edit ${itemName}`);
  };

  const handleDelete = async () => {
    if (!target || !onDelete) {
      showPlaceholder(`Delete ${itemName}`);
      return;
    }

    try {
      await onDelete(target);
      handleClose();
    } catch (error) {
      Alert.alert(
        'Error',
        error?.response?.data?.message ?? `Failed to delete ${itemName.toLowerCase()}. Please try again.`
      );
    }
  };

  return (
    <Modal
      animationType="slide"
      transparent
      visible={visible}
      onRequestClose={handleClose}
    >
      <View style={[styles.overlay, confirmDelete && styles.confirmOverlay]}>
        {confirmDelete ? (
          <DeleteModal
            visible
            type={itemName.toLowerCase()}
            onCancel={handleCancelDelete}
            onDelete={handleDelete}
            isDeleting={isDeleting}
          />
        ) : (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Close ${itemName.toLowerCase()} options`}
              style={StyleSheet.absoluteFill}
              onPress={handleClose}
            />
            <SafeAreaView edges={['bottom']} style={styles.sheet}>
              <Text style={styles.heading}>{itemName.toUpperCase()} OPTIONS</Text>
              <Pressable
                accessibilityRole="button"
                style={styles.optionButton}
                onPress={handleEdit}
              >
                <FontAwesome name="pencil" size={14} color="#202b28" />
                <Text style={styles.optionText}>Edit {itemName}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                style={[styles.optionButton, styles.deleteButton]}
                onPress={() => setConfirmDelete(true)}
              >
                <FontAwesome name="trash" size={14} color="#e53935" />
                <Text style={styles.deleteText}>Delete {itemName}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                style={[styles.optionButton, styles.cancelButton]}
                onPress={handleClose}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>
            </SafeAreaView>
          </>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
  },
  confirmOverlay: {
    justifyContent: 'center',
  },
  sheet: {
    paddingHorizontal: 14,
    paddingTop: 16,
    paddingBottom: 12,
    gap: 8,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    backgroundColor: '#f5fbf7',
  },
  heading: {
    marginBottom: 2,
    marginLeft: 4,
    color: '#72827b',
    fontSize: 9,
    fontWeight: '700',
  },
  optionButton: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#dce4df',
    borderRadius: 9,
    backgroundColor: '#ffffff',
  },
  optionText: {
    color: '#202b28',
    fontSize: 12,
    fontWeight: '500',
  },
  deleteButton: {
    borderColor: '#ef5350',
  },
  deleteText: {
    color: '#e53935',
    fontSize: 12,
    fontWeight: '500',
  },
  cancelButton: {
    justifyContent: 'center',
  },
  cancelText: {
    color: '#49635a',
    fontSize: 12,
    fontWeight: '600',
  },
});