import { useState } from 'react';
import {
  ArrowUpDown,
  CalendarDays,
  CarFront,
  ChevronDown,
  Filter,
  Fuel,
  Gauge,
  Plus,
  Wrench,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';

const FUEL_LABELS = {
  BENZIN: 'Benzin',
  DIZEL: 'Dizel',
  BENZIN_LPG: 'Benzin / LPG',
  HIBRIT: 'Hibrit',
  ELEKTRIK: 'Elektrik',
};

const emptyVehicleForm = {
  brand: '',
  model: '',
  year: '',
  license_plate: '',
  gkm: '',
  fuelType: 'BENZIN',
};

function VehiclesPage({ vehicles, onAddVehicle }) {
  const [sortBy, setSortBy] = useState('brand');
  const [fuelFilter, setFuelFilter] = useState('all');
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [form, setForm] = useState(emptyVehicleForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const fuelTypes = [...new Set(vehicles.map((vehicle) => vehicle.fuelType))];

  const visibleVehicles = vehicles
    .filter((vehicle) => fuelFilter === 'all' || vehicle.fuelType === fuelFilter)
    .sort((first, second) => {
      if (sortBy === 'newest') return second.year - first.year;
      if (sortBy === 'oldest') return first.year - second.year;
      return first.brand.localeCompare(second.brand, 'tr');
    });

  function handleFieldChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  }

  async function handleAddVehicle(event) {
    event.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      await onAddVehicle({
        brand: form.brand.trim(),
        model: form.model.trim(),
        year: Number(form.year),
        license_plate: form.license_plate.replace(/\s+/g, '').toUpperCase(),
        gkm: Number(form.gkm),
        fuelType: form.fuelType,
      });
      setForm(emptyVehicleForm);
      setIsAddFormOpen(false);
    } catch (err) {
      const msg =
        err.response?.data?.mesaj ||
        err.response?.data?.message ||
        'Araç eklenirken bir hata oluştu.';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div id="vehicles" className="vehicles-page">
      <div className="vehicles-page-heading">
        <h1>Araçlarım</h1>
        <p>Garajındaki tüm araçları buradan görüntüleyip yönetebilirsin.</p>
      </div>

      <div className="vehicles-toolbar">
        <div className="vehicles-toolbar-controls">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="vehicle-toolbar-button">
                <ArrowUpDown aria-hidden="true" />
                Sırala
                <ChevronDown className="vehicle-toolbar-chevron" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="vehicle-menu-content">
              <DropdownMenuLabel>Sıralama</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup value={sortBy} onValueChange={setSortBy}>
                <DropdownMenuRadioItem value="brand">Marka (A-Z)</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="newest">Model yılı (yeniden eskiye)</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="oldest">Model yılı (eskiden yeniye)</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="vehicle-toolbar-button">
                <Filter aria-hidden="true" />
                Filtrele
                <ChevronDown className="vehicle-toolbar-chevron" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="vehicle-menu-content">
              <DropdownMenuLabel>Yakıt türü</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup value={fuelFilter} onValueChange={setFuelFilter}>
                <DropdownMenuRadioItem value="all">Tüm araçlar</DropdownMenuRadioItem>
                {fuelTypes.map((fuelType) => (
                  <DropdownMenuRadioItem key={fuelType} value={fuelType}>
                    {FUEL_LABELS[fuelType] || fuelType}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Button
          type="button"
          className="vehicle-add-button"
          onClick={() => {
            setFormError('');
            setIsAddFormOpen(true);
          }}
        >
          <Plus aria-hidden="true" />
          Araç Ekle
        </Button>
      </div>

      <div className="vehicle-list-heading">
        <h2>Garajımdaki araçlar</h2>
        <span>{vehicles.length} araç</span>
      </div>

      {visibleVehicles.length > 0 ? (
        <div className="vehicle-list">
          {visibleVehicles.map((vehicle) => (
            <Card className="vehicle-list-card" key={vehicle.id}>
              <div className="vehicle-card-heading">
                <div className="vehicle-card-identity">
                  <span className="vehicle-card-icon">
                    <CarFront aria-hidden="true" />
                  </span>
                  <div className="vehicle-card-title">
                    <h3>{vehicle.brand} {vehicle.model}</h3>
                    <p>{vehicle.year} <span>·</span> {vehicle.license_plate}</p>
                  </div>
                </div>
                <span className="vehicle-condition">
                  <span aria-hidden="true" />
                  {vehicle.condition || 'Aktif'}
                </span>
              </div>

              <Separator className="vehicle-card-separator" />

              <div className="vehicle-card-details">
                <div className="vehicle-detail">
                  <Fuel aria-hidden="true" />
                  <span>Yakıt türü</span>
                  <strong>{FUEL_LABELS[vehicle.fuelType] || vehicle.fuelType}</strong>
                </div>
                <div className="vehicle-detail">
                  <Gauge aria-hidden="true" />
                  <span>Kilometre</span>
                  <strong>{(vehicle.gkm ?? 0).toLocaleString('tr-TR')} km</strong>
                </div>
                <div className="vehicle-detail">
                  <Wrench aria-hidden="true" />
                  <span>Sonraki bakım</span>
                  <strong>
                    {vehicle.nextMaintenanceKm != null
                      ? `${vehicle.nextMaintenanceKm.toLocaleString('tr-TR')} km sonra`
                      : 'Planlanmadı'}
                  </strong>
                </div>
                <div className="vehicle-detail">
                  <CalendarDays aria-hidden="true" />
                  <span>Model yılı</span>
                  <strong>{vehicle.year}</strong>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="vehicle-empty-state">
          <CarFront aria-hidden="true" />
          <p>
            {vehicles.length === 0
              ? 'Garajında henüz kayıtlı araç yok.'
              : 'Bu yakıt türünde bir araç bulunamadı.'}
          </p>
          {vehicles.length > 0 && (
            <Button type="button" variant="ghost" onClick={() => setFuelFilter('all')}>
              Filtreyi temizle
            </Button>
          )}
        </div>
      )}

      {isAddFormOpen && (
        <div
          className="vehicle-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsAddFormOpen(false);
          }}
        >
          <section
            className="vehicle-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vehicle-dialog-title"
          >
            <div className="vehicle-dialog-heading">
              <div>
                <h2 id="vehicle-dialog-title">Yeni araç ekle</h2>
                <p>Araç bilgilerini girerek garajına ekle.</p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Pencereyi kapat"
                onClick={() => setIsAddFormOpen(false)}
              >
                <X />
              </Button>
            </div>

            {formError && (
              <p style={{ color: '#ef4444', fontSize: '0.875rem', marginBottom: '12px' }}>
                {formError}
              </p>
            )}

            <form className="vehicle-form" onSubmit={handleAddVehicle}>
              <label>
                Marka
                <input name="brand" minLength={2} value={form.brand} onChange={handleFieldChange} required />
              </label>
              <label>
                Model
                <input name="model" value={form.model} onChange={handleFieldChange} required />
              </label>
              <label>
                Model yılı
                <input
                  name="year"
                  type="number"
                  min="1600"
                  max={new Date().getFullYear()}
                  value={form.year}
                  onChange={handleFieldChange}
                  required
                />
              </label>
              <label>
                Plaka
                <input
                  name="license_plate"
                  value={form.license_plate}
                  onChange={handleFieldChange}
                  placeholder="34 ABC 123"
                  required
                />
              </label>
              <label>
                Güncel kilometre
                <input
                  name="gkm"
                  type="number"
                  min="0"
                  placeholder="125000"
                  value={form.gkm}
                  onChange={handleFieldChange}
                  required
                />
              </label>
              <label>
                Yakıt türü
                <select name="fuelType" value={form.fuelType} onChange={handleFieldChange}>
                  <option value="BENZIN">Benzin</option>
                  <option value="DIZEL">Dizel</option>
                  <option value="BENZIN_LPG">Benzin / LPG</option>
                  <option value="HIBRIT">Hibrit</option>
                  <option value="ELEKTRIK">Elektrik</option>
                </select>
              </label>
              <div className="vehicle-form-actions">
                <Button type="button" variant="outline" onClick={() => setIsAddFormOpen(false)}>
                  Vazgeç
                </Button>
                <Button type="submit" className="vehicle-add-button" disabled={submitting}>
                  <Plus aria-hidden="true" />
                  {submitting ? 'Ekleniyor...' : 'Aracı ekle'}
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default VehiclesPage;









