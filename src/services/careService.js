import api from '../api/axios';

export async function getMaintenance(){
    const response = await api.get('/bakimlar/listele');
    return Array.isArray(response.data?.bakimlar) ? response.data.bakimlar : [];
}

export async function addMaintance(maintanceData){
    const response = await api.post('/bakimlar/olustur',maintanceData);
    return response.data?.yeniBakim ?? response.data;
}

export async function updateMaintance(id,maintanceData) {
    const response = await api.put(`/bakimlar/${id}`,maintanceData);
    return response.data?.guncellenenBakim ?? response.data;
}

export async function deleteMaitance(id) {
    const response = await api.delete(`/bakimlar/${id}`);
    return response.data?.silinenBakim ?? response.data;    
}

export async function filterMaintance(filters) {
    const response = await api.get('/bakimlar/filtrele',{ params: filters });
    return Array.isArray(response.data?.filtrelenmisListe) ? response.data.filtrelenmisListe: [];
}

export async function getMaintenanceById(id) {
    const response = await api.get(`/bakimlar/${id}`);
    return response.data?.bakim ?? response.data;
}

export async function getMaintenanceStatus(carId) {
    const response = await api.get(`/bakimlar/durum/${carId}`);
    return response.data;
}
