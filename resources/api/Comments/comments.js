import axiosInstance from '../../helpers/axiosInstance';

export const getPostCommentsAPI = async (postId) => {
  const response = await axiosInstance.get(`/posts/${postId}/comments`);
  return response.data;
};

export const createPostCommentAPI = async (postId, body) => {
  const response = await axiosInstance.post(`/posts/${postId}/comments`, { body });
  return response.data;
};

export const updateCommentAPI = async (commentId, body) => {
  const response = await axiosInstance.patch(`/comments/${commentId}`, { body });
  return response.data;
};

export const deleteCommentAPI = async (commentId) => {
  const response = await axiosInstance.delete(`/comments/${commentId}`);
  return response.data;
};