import api from '../api/axios';

export async function getVehicles() {
    const response = await api.get('/araclar/listele');
    return response.data.araclar
}

export async function addVehicle(VehiclesData) {
  const response = await api.post('/araclar/ekle', VehiclesData);
  return response.data.arac;
}

export async function updateVehicle(id, VehiclesData) {
  const response = await api.put(`/araclar/${id}`, VehiclesData);
  return response.data.guncellenenArac;
}

export async function deleteVehicle(id) {
  const response = await api.delete(`/araclar/${id}`);
  return response.data.silinenArac;
}

export async function filterVehicles(filters) {
  const response = await api.get('/araclar/filtrele', { params: filters });
  return response.data.filtrelenmisAraclar;
}

export async function getVehiclesById(id) {
  const response = await api.get(`/araclar/${id}`);
  return response.data.arananArac;
}