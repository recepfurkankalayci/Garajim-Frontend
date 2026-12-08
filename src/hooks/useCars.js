import { useEffect, useState } from 'react';
import { addVehicle, getVehicles } from '../services/carService';

export function useCars() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function fetchCars() {
      try {
        setLoading(true);
        setError('');
        const data = await getVehicles();
        if (isMounted) {
          setCars(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.mesaj || 'Araçlar yüklenirken bir hata oluştu.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchCars();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleaddVehicle(carData) {
    const createdCar = await addVehicle(carData);
    setCars((currentCars) => [...currentCars, createdCar]);
  }

  return { cars, loading, error, handleaddVehicle };
}