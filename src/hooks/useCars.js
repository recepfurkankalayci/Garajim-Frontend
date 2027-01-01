import { useCallback, useEffect, useState } from 'react';
import {
  addVehicle,
  deleteVehicle,
  getVehicles,
  updateVehicle,
} from '../services/carService';

export function useCars() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCars = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await getVehicles();
      setCars(data);
    } catch (err) {
      const message =
        err.response?.data?.mesaj ||
        err.response?.data?.message ||
        'Araçlar yüklenirken bir hata oluştu.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    getVehicles()
      .then((data) => {
        if (!cancelled) setCars(data);
      })
      .catch((err) => {
        if (!cancelled) {
          const message =
            err.response?.data?.mesaj ||
            err.response?.data?.message ||
            'Araçlar yüklenirken bir hata oluştu.';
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

  async function handleAddVehicle(vehicleData) {
    const createdVehicle = await addVehicle(vehicleData);

    if (createdVehicle?.id) {
      setCars((currentCars) => [createdVehicle, ...currentCars]);
    } else {
      await fetchCars();
    }

    return createdVehicle;
  }

  async function handleUpdateVehicle(id, vehicleData) {
    const updatedVehicle = await updateVehicle(id, vehicleData);

    if (updatedVehicle?.id) {
      setCars((currentCars) =>
        currentCars.map((car) => (car.id === id ? updatedVehicle : car)),
      );
    } else {
      await fetchCars();
    }

    return updatedVehicle;
  }

  async function handleDeleteVehicle(id) {
    await deleteVehicle(id);
    setCars((currentCars) => currentCars.filter((car) => car.id !== id));
  }

  return {
    cars,
    loading,
    error,
    refetch: fetchCars,
    handleAddVehicle,
    handleUpdateVehicle,
    handleDeleteVehicle,
  };
}