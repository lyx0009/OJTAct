import { useState } from 'react';
import { Alert, FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import EditModal from './EditModal';
import EditComment from './EditComment';

export default function Comments({
  visible,
  onClose,
  comments = [],
  currentUserId,
  isPosting = false,
  onSubmit,
  onUpdateComment,
  isUpdatingComment = false,
  onDeleteComment,
  isDeletingComment = false,
}) {
  const [body, setBody] = useState('');
  const [selectedComment, setSelectedComment] = useState(null);
  const [selectedCommentForEdit, setSelectedCommentForEdit] = useState(null);

  const handleClose = () => {
    setBody('');
    setSelectedComment(null);
    setSelectedCommentForEdit(null);
    onClose();
  };

  const handlePost = async () => {
    const commentBody = body.trim();
    if (!commentBody || isPosting) {
      return;
    }

    try {
      await onSubmit(commentBody);
      setBody('');
    } catch (error) {
      Alert.alert(
        'Error',
        error?.response?.data?.message ?? 'Failed to post comment. Please try again.'
      );
    }
  };

  const renderComment = ({ item: comment }) => {
    const authorName = typeof comment?.user?.name === 'string'
      ? comment.user.name.trim()
      : 'Someone';
    const commentOwnerId = comment?.user_id ?? comment?.user?.id;
    const isCommentOwner = currentUserId != null
      && commentOwnerId != null
      && String(currentUserId) === String(commentOwnerId);
    const initials = authorName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join('') || '--';

    return (
      <View style={styles.commentRow}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.commentContent}>
          <Text style={styles.authorName}>{authorName}</Text>
          <Text style={styles.commentBody}>{comment?.body}</Text>
        </View>
        {isCommentOwner && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="More options for comment"
            style={styles.moreButton}
            onPress={() => setSelectedComment(comment)}
          >
            <Text style={styles.moreButtonText}>•••</Text>
          </Pressable>
        )}
      </View>
    );
  };

  return (
    <Modal
      animationType="slide"
      transparent={false}
      visible={visible}
      onRequestClose={handleClose}
    >
      <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
        <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close comments"
        onPress={handleClose}
        style={styles.handleArea}
        >
        <View style={styles.handle} />
        </Pressable>

        <FlatList
          data={comments}
          renderItem={renderComment}
          keyExtractor={(comment, index) => String(comment?.id ?? index)}
          contentContainerStyle={styles.commentsList}
          ListEmptyComponent={
            <Text style={styles.emptyMessage}>No comments yet.</Text>
          }
        />

        <View style={styles.composer}>
          <TextInput
            value={body}
            onChangeText={setBody}
            placeholder="Write a comment..."
            style={styles.input}
            editable={!isPosting}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: isPosting || !body.trim() }}
            disabled={isPosting || !body.trim()}
            onPress={handlePost}
            style={[styles.postButton, (isPosting || !body.trim()) && styles.postButtonDisabled]}
          >
            <Text style={styles.postButtonText}>{isPosting ? 'POSTING...' : 'POST'}</Text>
          </Pressable>
        </View>
      </SafeAreaView>
      <EditModal
        visible={visible && selectedComment !== null && selectedCommentForEdit === null}
        type="comment"
        target={selectedComment}
        onEdit={setSelectedCommentForEdit}
        onDelete={onDeleteComment}
        isDeleting={isDeletingComment}
        onClose={() => setSelectedComment(null)}
      />
      {visible && selectedCommentForEdit && (
        <EditComment
          key={selectedCommentForEdit.id}
          visible
          comment={selectedCommentForEdit}
          isUpdating={isUpdatingComment}
          onUpdate={(updatedBody) => onUpdateComment(selectedCommentForEdit, updatedBody)}
          onClose={() => setSelectedCommentForEdit(null)}
        />
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  handleArea: {
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handle: {
    width: 54,
    height: 4,
    backgroundColor: '#111111',
  },
  commentsList: {
    flexGrow: 1,
    paddingHorizontal: 14,
    paddingTop: 16,
  },
  commentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  avatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#d48a4d',
  },
  avatarText: {
    color: '#ffffff',
    fontSize: 8,
    fontWeight: '700',
  },
  commentContent: {
    flex: 1,
  },
  moreButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreButtonText: {
    color: '#899994',
    fontSize: 12,
    letterSpacing: 2,
  },
  authorName: {
    color: '#193936',
    fontSize: 12,
    fontWeight: '700',
  },
  commentBody: {
    color: '#193936',
    fontSize: 12,
  },
  emptyMessage: {
    paddingTop: 18,
    color: '#899994',
    fontSize: 13,
    textAlign: 'center',
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 12,
    marginVertical: 10,
    padding: 4,
    borderRadius: 24,
    backgroundColor: '#e1e5e1',
  },
  input: {
    flex: 1,
    minHeight: 36,
    paddingHorizontal: 12,
    color: '#193936',
  },
  postButton: {
    minWidth: 80,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#193936',
  },
  postButtonDisabled: {
    opacity: 0.6,
  },
  postButtonText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
  },
});
