import api from '../api/axios';

export async function login(credentials) {
    const response = await api.post('/auth/login',credentials);
    const {token,kullanici} = response.data;
    if(token) {
        localStorage.setItem('token',token);
    }
    if(kullanici) {
        localStorage.setItem('user',JSON.stringify(kullanici));
    }
    return response.data;
}

export async function register(userData) {
    const response = await api.post('/auth/register', userData);
    return response.data;
}

export function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

export function getStoredUser() {
  const user = localStorage.getItem('user');
  return user ? JSON.parse(user) : null;
}