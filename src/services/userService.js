import api from '../api/axios';

export async function getUser() {
    const response = await api.get('/kullanicilar/listele');
    return Array.isArray(response.data?.kullanicilar)
    ? response.data.kullanicilar
    : [];
}
    
export async function createUser(userData) {
    const response = await api.post('/kullanicilar/olustur',userData);
    return response.data?.yeniKullanici ?? response.data;
}

export async function updateUser(id,userData) {
    const response = await api.put(`/kullanicilar/${id}`, userData);
    return response.data?.guncellenenKullanici ?? response.data;
}

export async function deleteUser(id) {
    const response = await api.delete(`/kullanicilar/${id}`);
    return response.data?.silinenKullanici ?? response.data;
}

export async function filterUser(filters) {
    const response = await api.get('/kullanicilar/filtrele', {params:filters});
    return Array.isArray(response.data?.filtrelenmisKullanicilar)
    ? response.data.filtrelenmisKullanicilar : []
}

export async function getUserById(id) {
  const response = await api.get(`/kullanicilar/${id}`);
  return response.data?.kullanici ?? response.data;
}