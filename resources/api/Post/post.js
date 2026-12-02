import axiosInstance from '../../helpers/axiosInstance';

export const postAPI = async () => {
    const res = await axiosInstance.get('/posts');
    return res.data;
};

export const createPostAPI = async (data) => {
    const res = await axiosInstance.post('/posts', data);
    return res.data;
};