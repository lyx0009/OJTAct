import { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useInfiniteQuery, useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { profileAPI } from '../../api/Users/users';
import { createPostAPI, deletePostAPI, postAPI, updatePostAPI } from '../../api/Post/post';
import { likePostAPI } from '../../api/Likes/likes';
import { dislikePostAPI } from '../../api/Likes/likes';
import {
  createPostCommentAPI,
  deleteCommentAPI,
  getPostCommentsAPI,
  updateCommentAPI,
} from '../../api/Comments/comments';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Entypo from '@expo/vector-icons/Entypo';
import CreatePost from './components/modals/CreatePost';
import Comments from './components/modals/Comments';
import EditModal from './components/modals/EditModal';
import EditPost from './components/modals/EditPost';
import EditComment from './components/modals/EditComment';


const stories = [
  { name: 'Your story', initials: '+', color: '#f7f6f0' },
  { name: 'Jamie', initials: 'JL', color: '#72998d' },
  { name: 'Noah', initials: 'NS', color: '#d48a4d' },
  { name: 'Mika', initials: 'MK', color: '#c67768' },
  { name: 'Sam', initials: 'SO', color: '#829eaa' },
];

const getCommentsFromResponse = (response) => {
  if (Array.isArray(response)) {
    return response;
  }
  if (Array.isArray(response?.comments)) {
    return response.comments;
  }
  if (Array.isArray(response?.data)) {
    return response.data;
  }
  return [];
};

const getLatestComment = (response) => {
  const comments = getCommentsFromResponse(response);

  return [...comments].sort(
    (first, second) =>
      Date.parse(second?.created_at ?? '') - Date.parse(first?.created_at ?? '')
  )[0] ?? null;
};

export default function HomeScreen({navigation}) {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const [selectedPostForComments, setSelectedPostForComments] = useState(null);
  const [selectedPostForEdit, setSelectedPostForEdit] = useState(null);
  const [selectedCommentForEdit, setSelectedCommentForEdit] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState(null);
  const [latestCommentsByPost, setLatestCommentsByPost] = useState({});

  const [likedPosts , setLikedPosts] = useState([]);

  const [showCreatePostModal, setShowCreatePostModal] = useState(false);

  const { data: profile } = useQuery({
    queryKey: ['profile-api'],
    queryFn: profileAPI,
  });

  const { data: commentsResponse } = useQuery({
  queryKey: ['post-comments', selectedPostForComments?.id],
  queryFn: () => getPostCommentsAPI(selectedPostForComments.id),
  enabled: selectedPostForComments !== null,
});

  // const {
  //   data: postsResponse,
  //   isLoading: isLoadingPosts,
  //   isError: hasPostsError,
  //   refetch: refetchPosts,
  //   isFetching: isFetchingPosts,
  // } = useQuery({
  //   queryKey: ['post-api'],
  //   queryFn: postAPI,
  // });

  const {
    data: postsResponse,
    isLoading: isLoadingPosts,
    isError: hasPostsError,
    refetch: refetchPosts,
    isFetching: isFetchingPosts,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
      queryKey: ["posts"],
      queryFn: ({ pageParam }) => postAPI(pageParam),
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
          lastPage.current_page < lastPage.last_page
              ? lastPage.current_page + 1
              : undefined,
  });


  const posts = postsResponse?.pages.flatMap((page) => page.data) ?? [];

  const postCommentsQueries = useQueries({
    queries: posts.map((post) => ({
      queryKey: ['post-comments', post.id],
      queryFn: () => getPostCommentsAPI(post.id),
      enabled: Number(post.comments_count ?? 0) > 0 || (post.comments?.length ?? 0) > 0,
    })),
  });
  const postCommentsQueryById = new Map(
    posts.map((post, index) => [String(post.id), postCommentsQueries[index]])
  );

  const { mutate: createPost } = useMutation({
    mutationFn: createPostAPI,
    onSuccess: (response) => {
      refetchPosts();
      setTitle('');
      setBody('');
      setShowCreatePostModal(false);
    },
    onError: (error) => {
      console.error('Error creating post:', error);
      Alert.alert('Error', 'Failed to create post. Please try again later.');
    },
  });

  const { mutateAsync: updatePost, isPending: isUpdatingPost } = useMutation({
    mutationFn: ({ postId, title, body }) => updatePostAPI(postId, { title, body }),
    onSuccess: (_updatedPost, { postId, title, body }) => {
      queryClient.setQueryData(['posts'], (current) => {
        if (!current?.pages) {
          return current;
        }

        return {
          ...current,
          pages: current.pages.map((page) => ({
            ...page,
            data: page.data.map((post) =>
              String(post.id) === String(postId)
                ? { ...post, title, body }
                : post
            ),
          })),
        };
      });
      setSelectedOptions((current) => {
        if (
          current?.type !== 'post'
          || String(current.item?.id) !== String(postId)
        ) {
          return current;
        }

        return {
          ...current,
          item: { ...current.item, title, body },
        };
      });
    },
    onError: (error) => {
      console.error('Error updating post:', error);
    },
  });

  const { mutateAsync: deletePost, isPending: isDeletingPost } = useMutation({
    mutationFn: ({ postId }) => deletePostAPI(postId),
    onSuccess: async (_response, { postId }) => {
      queryClient.setQueryData(['posts'], (current) => {
        if (!current?.pages) {
          return current;
        }

        return {
          ...current,
          pages: current.pages.map((page) => ({
            ...page,
            data: page.data.filter((post) => String(post.id) !== String(postId)),
          })),
        };
      });
      setLatestCommentsByPost((current) => {
        const next = { ...current };
        delete next[postId];
        return next;
      });
      await queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
    onError: (error) => {
      console.error('Error deleting post:', error);
    },
  });

  const { mutateAsync: createComment, isPending: isPostingComment } = useMutation({
    mutationFn: ({ postId, body }) => createPostCommentAPI(postId, body),
    onSuccess: async (comment, { postId }) => {
      setLatestCommentsByPost((current) => ({
        ...current,
        [postId]: comment,
      }));
      queryClient.setQueryData(['posts'], (current) => {
        if (!current?.pages) {
          return current;
        }

        return {
          ...current,
          pages: current.pages.map((page) => ({
            ...page,
            data: page.data.map((post) => {
              if (String(post.id) !== String(postId)) {
                return post;
              }

              return {
                ...post,
                comments: [comment],
                comments_count: Number(post.comments_count ?? post.comments?.length ?? 0) + 1,
              };
            }),
          })),
        };
      });
      await queryClient.invalidateQueries({ queryKey: ['post-comments', postId] });
    },
    onError: (error) => {
      console.error('Error creating comment:', error);
    },
  });

  const { mutateAsync: updateComment, isPending: isUpdatingComment } = useMutation({
    mutationFn: ({ commentId, body }) => updateCommentAPI(commentId, body),
    onSuccess: async (updatedComment, { commentId, postId, originalComment }) => {
      const commentWithUser = {
        ...updatedComment,
        user: updatedComment.user ?? originalComment?.user,
      };
      const targetPostId = postId ?? updatedComment.post_id;

      if (targetPostId == null) {
        return;
      }

      setLatestCommentsByPost((current) => {
        const latestComment = current[targetPostId];
        if (String(latestComment?.id) !== String(commentId)) {
          return current;
        }

        return {
          ...current,
          [targetPostId]: commentWithUser,
        };
      });

      await queryClient.invalidateQueries({
        queryKey: ['post-comments', targetPostId],
      });
    },
    onError: (error) => {
      console.error('Error updating comment:', error);
    },
  });

  const { mutateAsync: deleteComment, isPending: isDeletingComment } = useMutation({
    mutationFn: ({ commentId }) => deleteCommentAPI(commentId),
    onSuccess: async (_response, { commentId, postId }) => {
      const commentsQueryKey = ['post-comments', postId];
      const currentComments = queryClient.getQueryData(commentsQueryKey);
      let remainingComments = currentComments;

      if (currentComments !== undefined) {
        const filteredComments = getCommentsFromResponse(currentComments)
          .filter((comment) => String(comment.id) !== String(commentId));

        if (Array.isArray(currentComments)) {
          remainingComments = filteredComments;
        } else if (Array.isArray(currentComments.comments)) {
          remainingComments = { ...currentComments, comments: filteredComments };
        } else if (Array.isArray(currentComments.data)) {
          remainingComments = { ...currentComments, data: filteredComments };
        }

        queryClient.setQueryData(commentsQueryKey, remainingComments);
      }

      const latestRemainingComment = getLatestComment(remainingComments);
      setLatestCommentsByPost((current) => {
        const latestComment = current[postId];
        if (String(latestComment?.id) !== String(commentId)) {
          return current;
        }

        const next = { ...current };
        if (latestRemainingComment) {
          next[postId] = latestRemainingComment;
        } else {
          delete next[postId];
        }
        return next;
      });

      queryClient.setQueryData(['posts'], (current) => {
        if (!current?.pages) {
          return current;
        }

        return {
          ...current,
          pages: current.pages.map((page) => ({
            ...page,
            data: page.data.map((post) => {
              if (String(post.id) !== String(postId)) {
                return post;
              }

              return {
                ...post,
                comments: latestRemainingComment ? [latestRemainingComment] : [],
                comments_count: Math.max(
                  0,
                  Number(post.comments_count ?? post.comments?.length ?? 0) - 1
                ),
              };
            }),
          })),
        };
      });

      await queryClient.invalidateQueries({ queryKey: commentsQueryKey });
    },
    onError: (error) => {
      console.error('Error deleting comment:', error);
    },
  });

  const handleUpdateComment = (comment, updatedBody) =>
    updateComment({
      commentId: comment.id,
      postId: comment.post_id,
      body: updatedBody,
      originalComment: comment,
    });

  const handleDeleteComment = (comment) =>
    deleteComment({
      commentId: comment.id,
      postId: comment.post_id,
    });
    
  const { mutate: likePost } = useMutation({
    mutationFn: (data) => likePostAPI(data),
    onSuccess: () => {
      Alert.alert('Succes', 'Post liked successfully')
    },
    onError: (error) => {
      console.error('Error liking post:', Object.entries(error));
      Alert.alert('Error', 'Failed to like post. Please try again.')
    }
  });

  const { mutate: dislikePost } = useMutation({
    mutationFn: (data) => dislikePostAPI(data),
    onSuccess: () => {
      Alert.alert('Succes', 'disliked post successfully')
    },
    onError: (error) => {
      console.error('Error disliking post:', Object.entries(error));
      Alert.alert('Error', 'Failed to dislike post. Please try again.')
    }
  });

  const profileName = typeof profile?.name === 'string' ? profile.name.trim() : '';

  const getInitials = (name) => {
    const words = name.trim().split(/\s+/).filter(Boolean);

    if (words.length === 0) {
      return '--';
    }

    return words
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join('');
  };

  const handleCreatepost = ({ title, body}) => {
    if (!title.trim() || !body.trim()) {
      Alert.alert('Error', 'Please enter both title and body for the post.');
      return;
    }

    createPost({ title, body });
  };

  const handleLikePost = async (postId) => {
    if (likedPosts.includes(postId)) {
      //dislike
      setLikedPosts(likedPosts.filter((id) => id !== postId))
      await dislikePost(postId);
    } else {
      //like
      setLikedPosts([...likedPosts, postId]);
      await likePost(postId);
    }
  };

  const renderItem = ({ item: post }) => {
    const postAuthorName = typeof post?.user?.name === 'string' ? post.user.name.trim() : '';
    const postOwnerId = post?.user_id ?? post?.user?.id;
    const isPostOwner = profile?.id != null
      && postOwnerId != null
      && String(profile.id) === String(postOwnerId);

    const hasLocalLatestComment = Object.prototype.hasOwnProperty.call(
      latestCommentsByPost,
      post?.id
    );
    const postCommentsQuery = postCommentsQueryById.get(String(post?.id));
    const firstComment = hasLocalLatestComment
      ? latestCommentsByPost[post.id]
      : postCommentsQuery?.isSuccess
        ? getLatestComment(postCommentsQuery.data)
        : post?.comments?.[0];
    const commentAuthorName = typeof firstComment?.user?.name === 'string'
      ? firstComment.user.name.trim()
      : 'Someone';
    const commentOwnerId = firstComment?.user_id ?? firstComment?.user?.id;
    const isLatestCommentOwner = profile?.id != null
      && commentOwnerId != null
      && String(profile.id) === String(commentOwnerId);

    const locallyLiked = likedPosts.includes(post?.id);

    return (
      <View style={styles.post}>
        <View style={styles.postHeader}>  
          <View style={[styles.avatar, { backgroundColor: '#d48a4d' }]}>
            <Text style={styles.avatarInitials}>{getInitials(postAuthorName)}</Text>
          </View>
          <View style={styles.authorInfo}>
            <Text style={styles.authorName}>
              {postAuthorName || (isLoadingPosts ? 'Loading...' : hasPostsError ? 'Could not load post' : 'No posts yet')}
            </Text>
            <Text style={styles.postTime}>48 min · Following</Text>
          </View>
          {isPostOwner && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="More options for post"
              onPress={() => setSelectedOptions({ type: 'post', item: post })}
              style={styles.moreButton}
            >
              <Text style={styles.moreText}>•••</Text>
            </Pressable>
          )}
        </View>
        <View style={styles.note}>
          <Text style={styles.noteLabel}>
            {post?.title || (isLoadingPosts ? 'Loading post...' : hasPostsError ? 'Could not load post' : 'No post available')}
          </Text>
          <Text style={styles.noteQuote}>
            {post?.body || (isLoadingPosts ? 'Loading...' : hasPostsError ? 'Unable to load post content.' : 'No post content.')}
          </Text>
        </View>
        <View style={styles.postStats}>
          <Text style={styles.statsText}>
            {(locallyLiked ? 1 : 0) + (post?.likes_count ?? 0)} Likes
          </Text>

        <Text style={styles.statsText}>
            {post?.comments_count ?? 0} Comments
          </Text>
        </View>

        <View style={styles.postActions}>
            <Pressable
              accessibilityRole="button"
              onPress={() => handleLikePost (post?.id)}
              style={styles.actionButton}
            >
              <Text 
              style={[
                styles.actionText,
                {color: (likedPosts.includes(post?.id) || post?.is_liked) ? 'red' : 'black'}
                ]}
              >
                ♡  Appreciate
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => setSelectedPostForComments(post)}
              style={styles.actionButton}
            >
              <Text style={styles.actionText}>▢  Comment</Text>
            </Pressable>
        </View>

        {firstComment && (
          <View style={styles.commentPreview}>
            <View style={[styles.avatar, { backgroundColor: '#d48a4d' }]}>
              <Text style={styles.avatarInitials}>
                {getInitials(commentAuthorName)}
              </Text>
            </View>
            <View style={styles.commentPreviewContent}>
              <Text style={styles.commentPreviewName}>{commentAuthorName}</Text>
              <Text style={styles.commentPreviewBody} numberOfLines={1}>
                {firstComment.body}
              </Text>
            </View>
            {isLatestCommentOwner && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="More options for comment"
                onPress={() => setSelectedOptions({ type: 'comment', item: firstComment })}
                style={styles.moreButton}
              >
                <Text style={styles.moreText}>•••</Text>
              </Pressable>
            )}
          </View>
        )}

        {!firstComment && (
          <Text style={styles.noCommentsText}>No comments yet.</Text>
        )}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Write a comment"
          onPress={() => setSelectedPostForComments(post)}
          style={styles.writeCommentButton}
        >
          <FontAwesome name="user-circle-o" size={32} color="black" />
          <View style={styles.writeCommentPill}>
            <Text style={styles.writeCommentPlaceholder}>Write a comment...</Text>
          </View>
        </Pressable>

      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']} style={styles.topSafeArea}>
        <View style={styles.topBar}>
          <View style={styles.logo}>
            <View style={styles.logoCoral}></View>
            <View style={styles.logoSage}></View>
          </View>
          <Text style={styles.topTitle}>HOME</Text>
          <Text style={styles.avatarText}>{getInitials(profileName)}</Text>
        </View>
      </SafeAreaView>

      <View style={styles.stories}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {stories.map((story) => (
            <View style={styles.story} key={story.name}>
              <View
                style={[
                  styles.storyCircle,
                  { backgroundColor: story.color },
                  story.name !== 'Your story' && styles.storyRing,
                  story.name === 'Your story' && styles.storyAddCircle,
                ]}
              >
                <Text
                  style={[
                    styles.storyInitials,
                    story.name === 'Your story' && styles.addStory,
                  ]}
                >
                  {story.initials}
                </Text>
              </View>
              <Text style={styles.storyName} numberOfLines={1}>
                {story.name}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <View style={styles.createContainer}>
          <FontAwesome name="user-circle-o" size={27} color="black" />

          {/* <TextInput
          placeholder="Whats on your mind?"
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          /> */}
          
          <TouchableOpacity style={styles.inputButton}
>           <Text style={styles.inputButtonText}
              onPress={() => setShowCreatePostModal(true)}
            >
              What&apos;s on your mind?
            </Text>
          </TouchableOpacity>

          <Entypo name="images" size={24} color="black" />

        {/* <View style={styles.inputContainer}>
          <TextInput
            placeholder="Title"
            style={styles.input}
            value={title}
            onChangeText={setTitle}
          />
          <TextInput
            placeholder="Body"
            style={styles.input}
            value={body}
            onChangeText={setBody}
          />
        </View>
        
          <Pressable
            onPress={handleCreatepost}
          >
            <Text style={styles.postButtonText}>Post </Text>

          </Pressable> */}

      </View>

      {isLoadingPosts ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : (
        <FlatList
          data={posts}
          renderItem={renderItem}
          style={styles.feed}
          contentContainerStyle={styles.feedContent}
          keyExtractor={(item) => String(item.id)}
          refreshing={isFetchingPosts}
          onRefresh={refetchPosts}
          onEndReached={() => {
              if (hasNextPage && !isFetchingNextPage) {
                  fetchNextPage();
              }
          }}
          onEndReachedThreshold={1}
          ListFooterComponent={
              isFetchingNextPage
                  ? <ActivityIndicator />
                  : null
          }
        />
      )}

          
      {/* <FlatList
        data={postsResponse?.data ?? []}
        renderItem={renderItem}
        style={styles.feed}
        contentContainerStyle={styles.feedContent}
        refreshing={isFetchingPosts}
        onRefresh={refetchPosts}
        
      /> */}

      <SafeAreaView edges={['bottom']} style={styles.bottomSafeArea}>
        <View style={styles.bottomBar}>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('Profile')}
            style={({ pressed }) => [styles.profileButton, pressed && styles.buttonPressed]}
          >
            <Text style={styles.profileButtonText}>VIEW PROFILE  ›</Text>
          </Pressable>
        </View>
      </SafeAreaView>

      <CreatePost
        visible={showCreatePostModal}
        onClose={() => setShowCreatePostModal(false)}
        profileName={profileName}
        onSubmit={handleCreatepost}
      />

      <Comments
        visible={selectedPostForComments !== null}
        onClose={() => setSelectedPostForComments(null)}
        comments={commentsResponse?.comments ?? []}
        currentUserId={profile?.id}
        isPosting={isPostingComment}
        isUpdatingComment={isUpdatingComment}
        onUpdateComment={handleUpdateComment}
        isDeletingComment={isDeletingComment}
        onDeleteComment={handleDeleteComment}
        onSubmit={(commentBody) =>
          createComment({
            postId: selectedPostForComments.id,
            body: commentBody,
          })
        }
      />

      <EditModal
        visible={selectedOptions !== null && selectedPostForEdit === null && selectedCommentForEdit === null}
        type={selectedOptions?.type}
        target={selectedOptions?.item}
        onEdit={(item) => {
          if (selectedOptions?.type === 'post') {
            setSelectedPostForEdit(item);
          } else {
            setSelectedCommentForEdit(item);
          }
        }}
        onDelete={(item) =>
          selectedOptions?.type === 'post'
            ? deletePost({ postId: item.id })
            : handleDeleteComment(item)
        }
        isDeleting={selectedOptions?.type === 'post' ? isDeletingPost : isDeletingComment}
        onClose={() => setSelectedOptions(null)}
      />

      {selectedPostForEdit && (
        <EditPost
          key={selectedPostForEdit.id}
          visible
          post={selectedPostForEdit}
          isSaving={isUpdatingPost}
          onSave={({ title: updatedTitle, body: updatedBody }) =>
            updatePost({
              postId: selectedPostForEdit.id,
              title: updatedTitle,
              body: updatedBody,
            })
          }
          onClose={() => setSelectedPostForEdit(null)}
        />
      )}
      {selectedCommentForEdit && (
        <EditComment
          key={selectedCommentForEdit.id}
          visible
          comment={selectedCommentForEdit}
          isUpdating={isUpdatingComment}
          onUpdate={(updatedBody) => handleUpdateComment(selectedCommentForEdit, updatedBody)}
          onClose={() => setSelectedCommentForEdit(null)}
        />
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e9eeea',
  },
  topSafeArea: {
    backgroundColor: '#f7f6f0',
  },
  topBar: {
    height: 58,
    paddingHorizontal: 20,
    backgroundColor: '#f7f6f0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e5df',
  },
  logo: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoCoral: {
    position: 'absolute',
    width: 10,
    height: 15,
    borderRadius: 9,
    backgroundColor: '#f39b67',
    marginLeft: -5,
    marginTop: 2,
    transform: [{ rotate: '-38deg' }],
  },
  logoSage: {
    position: 'absolute',
    width: 10,
    height: 15,
    borderRadius: 9,
    backgroundColor: '#9fc4b4',
    marginLeft: 4,
    marginTop: -2,
    transform: [{ rotate: '-38deg' }],
  },
  topTitle: {
    color: '#193936',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
  },
  userAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#d48a4d',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInitials: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  stories: {
    height: 82,
    paddingTop: 10,
    backgroundColor: '#f7f6f0',
    borderBottomWidth: 1,
    borderBottomColor: '#dce2dc',
  },
  story: {
    width: 60,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  storyCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyRing: {
    borderWidth: 2,
    borderColor: '#f39b67',
  },
  storyAddCircle: {
    borderWidth: 1,
    borderColor: '#cbd5d0',
  },
  storyInitials: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  addStory: {
    color: '#73847e',
    fontSize: 19,
    fontWeight: '400',
  },
  storyName: {
    width: '100%',
    marginTop: 4,
    color: '#526b66',
    fontSize: 11,
    textAlign: 'center',
  },
  feed: {
    flex: 1,
  },
  feedContent: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 14,
  },
  post: {
    marginBottom: 10,
    overflow: 'hidden',
    borderRadius: 14,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dce2dc',
  },
  postHeader: {
    minHeight: 48,
    paddingHorizontal: 11,
    paddingTop: 9,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  authorInfo: {
    flex: 1,
    marginLeft: 8,
  },
  authorName: {
    color: '#193936',
    fontSize: 12,
    fontWeight: '700',
  },
  postTime: {
    marginTop: 2,
    color: '#899994',
    fontSize: 11,
  },
  moreButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreText: {
    color: '#73847e',
    fontSize: 12,
    letterSpacing: 1,
  },
  postText: {
    paddingHorizontal: 11,
    paddingTop: 5,
    paddingBottom: 9,
    color: '#526b66',
    fontSize: 12,
    lineHeight: 18,
  },
  photo: {
    height: 245,
    marginHorizontal: 1,
    overflow: 'hidden',
    backgroundColor: '#b28e5e',
  },
  window: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: '48%',
    height: '58%',
    padding: 5,
    backgroundColor: '#e5d7b4',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  windowPane: {
    width: '48%',
    height: '48%',
    marginBottom: '2%',
    backgroundColor: '#c7b98d',
  },
  plantStem: {
    position: 'absolute',
    right: 18,
    top: 20,
    width: 3,
    height: 126,
    backgroundColor: '#50633c',
    transform: [{ rotate: '9deg' }],
  },
  leaf: {
    position: 'absolute',
    width: 28,
    height: 13,
    borderRadius: 14,
    backgroundColor: '#536b3e',
  },
  leafOne: {
    right: 21,
    top: 38,
    transform: [{ rotate: '-35deg' }],
  },
  leafTwo: {
    right: 2,
    top: 58,
    transform: [{ rotate: '25deg' }],
  },
  leafThree: {
    right: 26,
    top: 80,
    transform: [{ rotate: '-25deg' }],
  },
  leafFour: {
    right: 0,
    top: 102,
    transform: [{ rotate: '35deg' }],
  },
  sofaBack: {
    position: 'absolute',
    left: '5%',
    bottom: 34,
    width: '60%',
    height: 95,
    borderRadius: 22,
    backgroundColor: '#98714c',
  },
  sofaSeat: {
    position: 'absolute',
    left: '8%',
    bottom: 15,
    width: '60%',
    height: 55,
    borderRadius: 18,
    backgroundColor: '#bd9a70',
  },
  sofaArm: {
    position: 'absolute',
    left: '4%',
    bottom: 12,
    width: 36,
    height: 78,
    borderRadius: 18,
    backgroundColor: '#a9845c',
  },
  sofaCushion: {
    position: 'absolute',
    left: '25%',
    bottom: 45,
    width: 53,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#c8aa82',
    transform: [{ rotate: '-8deg' }],
  },
  tableTop: {
    position: 'absolute',
    right: '3%',
    bottom: 42,
    width: '31%',
    height: 16,
    borderRadius: 8,
    backgroundColor: '#704b2c',
  },
  tableLeg: {
    position: 'absolute',
    right: '16%',
    bottom: 0,
    width: 10,
    height: 44,
    backgroundColor: '#704b2c',
  },
  book: {
    position: 'absolute',
    right: '12%',
    bottom: 59,
    width: 33,
    height: 6,
    backgroundColor: '#efe3c9',
    transform: [{ rotate: '-5deg' }],
  },
  postStats: {
    height: 26,
    paddingHorizontal: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#e6e9e4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statsText: {
    color: '#899994',
    fontSize: 11,
  },
  postActions: {
    height: 36,
    flexDirection: 'row',
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    color: '#526b66',
    fontSize: 11,
  },
  commentPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  commentPreviewContent: {
    flex: 1,
  },
  commentPreviewName: {
    color: '#193936',
    fontSize: 12,
    fontWeight: '700',
  },
  commentPreviewBody: {
    color: '#526b66',
    fontSize: 12,
  },
  noCommentsText: {
    paddingVertical: 6,
    color: '#899994',
    fontSize: 12,
    textAlign: 'center',
  },
  writeCommentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  writeCommentPill: {
    flex: 1,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#899994',
    borderRadius: 22,
  },
  writeCommentPlaceholder: {
    color: '#899994',
    fontSize: 14,
  },
  likedText: {
    color: '#bd6b5d',
  },
  
  noteLabel: {
    marginBottom: 10,
    color: '#f39b67',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  noteQuote: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 22,
  },
  endMessage: {
    height: 118,
    alignItems: 'center',
    justifyContent: 'center',
  },
  endTitle: {
    marginTop: 4,
    color: '#193936',
    fontSize: 12,
    fontWeight: '600',
  },
  endSubtitle: {
    marginTop: 4,
    color: '#899994',
    fontSize: 11,
  },
  bottomSafeArea: {
    backgroundColor: '#f7f6f0',
  },
  bottomBar: {
    minHeight: 56,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#f7f6f0',
    borderTopWidth: 1,
    borderTopColor: '#dce2dc',
    flexDirection: 'row',
    alignItems: 'center',
  },

  note: {
    minHeight: 102,
    marginHorizontal: 10,
    marginTop: 4,
    marginBottom: 10,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#244c46',
    justifyContent: 'center',
  },
  
  profileButton: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#193936',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileButtonText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  buttonPressed: {
    opacity: 0.75,
  },
  createContainer: {
    margin: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inputContainer: {
    gap:10,
    flex:1,
    marginRight: 20,
  },
  input: {
    // height: 40,
    flex: 1,
    backgroundColor: 'white',
    borderColor: 'gray',
    borderWidth: 1,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  postButtonText: { 
    color: 'blue', 
    fontWeight: 'bold',
    marginRight: 10,
  },
  inputButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    backgroundColor: 'white',
    padding: 10,
    paddingLeft: 15,
    borderColor: 'gray',
  },
  inputButtonText: {
    color: 'gray'
  },
});
