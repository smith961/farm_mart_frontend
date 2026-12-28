import axios from 'axios';

const api = axios.create({ baseURL: '/api', timeout: 15000 });

export function errorMessage(error, fallback) {
    return error.response?.data?.error || fallback;
}

export default api;
