import axiosInstance from '../../helpers/axiosInstance';

export const postAPI = async () => {
    const res = await axiosInstance.get('/posts');
    return res.data;
};