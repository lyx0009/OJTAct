import axiosInstance from '../../helpers/axiosInstance';

export const postAPI = async (page = 1, perPage = 10) => {
    const res = await axiosInstance.get('/posts', {
        params: {
            page,
            per_page: perPage
        },
    });
    return res.data;
};

export const createPostAPI = async (data) => {
    const res = await axiosInstance.post('/posts', data);
    return res.data;
};