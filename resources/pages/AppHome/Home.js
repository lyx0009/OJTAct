import { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';
import { profileAPI } from '../../api/Users/users';
import { createPostAPI, postAPI } from '../../api/Post/post';
import { likePostAPI } from '../../api/Likes/likes';
import { dislikePostAPI } from '../../api/Likes/likes';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Entypo from '@expo/vector-icons/Entypo';
import CreatePost from './components/modals/CreatePost';
import Comments from './components/modals/Comments';


const stories = [
  { name: 'Your story', initials: '+', color: '#f7f6f0' },
  { name: 'Jamie', initials: 'JL', color: '#72998d' },
  { name: 'Noah', initials: 'NS', color: '#d48a4d' },
  { name: 'Mika', initials: 'MK', color: '#c67768' },
  { name: 'Sam', initials: 'SO', color: '#829eaa' },
];

export default function HomeScreen({navigation}) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const [selectedPostForComments, setSelectedPostForComments] = useState(null);

  const [likedPosts , setLikedPosts] = useState([]);

  const [showCreatePostModal, setShowCreatePostModal] = useState(false);

  const { data: profile } = useQuery({
    queryKey: ['profile-api'],
    queryFn: profileAPI,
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

    const firstComment = post?.comments?.[0];
    const commentAuthorName = typeof firstComment?.user?.name === 'string'
      ? firstComment.user.name.trim()
      : 'Someone';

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
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="More options for Noah's post"
            onPress={() => Alert.alert('Edit or delete post', 'Edit or Delete')}
            style={styles.moreButton}
          >
            <Text style={styles.moreText}>•••</Text>
          </Pressable>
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
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="More options for Noah's post"
              onPress={() => Alert.alert('Edit comment', 'Delete comment')}
              style={styles.moreButton}
            >
              <Text style={styles.moreText}>•••</Text>
            </Pressable>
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
              What's on your mind?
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
        comments={selectedPostForComments?.comments ?? []}
      />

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
