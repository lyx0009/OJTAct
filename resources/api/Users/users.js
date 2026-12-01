import axiosInstance from '../../helpers/axiosInstance';

export const profileAPI = async () => {
    const res = await axiosInstance.get('/me');
    return res.data;
};