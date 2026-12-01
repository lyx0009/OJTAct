import axiosInstance from '../../helpers/axiosInstance';

export const registerAPI = async (data) => {
    const res = await axiosInstance.post('/register', data);
    return res.data;
};