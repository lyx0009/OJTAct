import axiosInstance from '../../helpers/axiosInstance';

export const likePostAPI = async (data) => {
    const res = await axiosInstance.post(`/posts/${data}/like`);
    return res.data;
};

export const dislikePostAPI = async (data) => {
    const res = await axiosInstance.delete(`/posts/${data}/like`);
    return res.data;
};
