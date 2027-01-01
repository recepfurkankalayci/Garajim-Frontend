import { useCallback, useEffect, useState } from 'react';
import {
  addMaintenance,
  deleteMaintenance,
  filterMaintenance,
  getMaintenance,
  updateMaintenance,
} from '../services/careService';

export function useMaintenance() {
  const [maintenances, setMaintenances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMaintenances = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getMaintenance();
      setMaintenances(data);
    } catch (err) {
      const message =
        err.response?.data?.mesaj ||
        err.response?.data?.message ||
        'Bakım kayıtları yüklenirken bir hata oluştu.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    getMaintenance()
      .then((data) => {
        if (!cancelled) setMaintenances(data);
      })
      .catch((err) => {
        if (!cancelled) {
          const message =
            err.response?.data?.mesaj ||
            err.response?.data?.message ||
            'Bakım kayıtları yüklenirken bir hata oluştu.';
          setError(message);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleFilterMaintenance(filters) {
    setLoading(true);
    setError('');

    try {
      const data = await filterMaintenance(filters);
      setMaintenances(data);
    } catch (err) {
      const message =
        err.response?.data?.mesaj ||
        err.response?.data?.message ||
        'Bakım kayıtları filtrelenirken bir hata oluştu.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  async function handleAddMaintenance(maintenanceData) {
    const createdMaintenance = await addMaintenance(maintenanceData);

    if (createdMaintenance?.id) {
      setMaintenances((currentList) => [createdMaintenance, ...currentList]);
    } else {
      await fetchMaintenances();
    }

    return createdMaintenance;
  }

  async function handleUpdateMaintenance(id, maintenanceData) {
    const updatedMaintenance = await updateMaintenance(id, maintenanceData);

    if (updatedMaintenance?.id) {
      setMaintenances((currentList) =>
        currentList.map((item) =>
          item.id === id ? updatedMaintenance : item,
        ),
      );
    } else {
      await fetchMaintenances();
    }

    return updatedMaintenance;
  }

  async function handleDeleteMaintenance(id) {
    await deleteMaintenance(id);
    setMaintenances((currentList) =>
      currentList.filter((item) => item.id !== id),
    );
  }

  return {
    maintenances,
    loading,
    error,
    refetch: fetchMaintenances,
    handleFilterMaintenance,
    handleAddMaintenance,
    handleUpdateMaintenance,
    handleDeleteMaintenance,
  };
}