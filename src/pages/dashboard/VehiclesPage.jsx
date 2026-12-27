import { useState } from 'react';
import {
  ArrowUpDown,
  CalendarDays,
  CarFront,
  ChevronDown,
  Filter,
  Fuel,
  Gauge,
  Pencil,
  Plus,
  Trash2,
  Wrench,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AppModal } from '@/components/ui/app-modal';
import { Card } from '@/components/ui/card';
import { ConfirmModal } from '@/components/ui/confirm-modal';
import { FUEL_LABELS } from '@/constants/carLabels';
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
import { useOutletContext } from 'react-router-dom';

const emptyVehicleForm = {
  brand: '',
  model: '',
  year: '',
  license_plate: '',
  gkm: '',
  fuelType: 'BENZIN',
};

function VehiclesPage() {
  const {
    vehicles,
    loadingVehicles,
    vehiclesError,
    refetchVehicles,
    onAddVehicle,
    onUpdateVehicle,
    onDeleteVehicle,
  } = useOutletContext();
  const [sortBy, setSortBy] = useState('brand');
  const [fuelFilter, setFuelFilter] = useState('all');
  const [isAddFormOpen, setIsAddFormOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [deletingVehicle, setDeletingVehicle] = useState(null);
  const [form, setForm] = useState(emptyVehicleForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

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

  function openEditForm(vehicle) {
    setForm({
      brand: vehicle.brand ?? '',
      model: vehicle.model ?? '',
      year: vehicle.year == null ? '' : String(vehicle.year),
      license_plate: vehicle.license_plate ?? '',
      gkm: vehicle.gkm == null ? '' : String(vehicle.gkm),
      fuelType: vehicle.fuelType || 'BENZIN',
    });
    setFormError('');
    setIsAddFormOpen(false);
    setEditingVehicle(vehicle);
  }

  function closeVehicleForm() {
    setIsAddFormOpen(false);
    setEditingVehicle(null);
  }

  async function handleSaveVehicle(event) {
    event.preventDefault();
    setFormError('');
    setSubmitting(true);

    try {
      const payload = {
        brand: form.brand.trim(),
        model: form.model.trim(),
        year: form.year ? Number(form.year) : undefined,
        license_plate: form.license_plate.replace(/\s+/g, '').toUpperCase(),
        gkm: Number(form.gkm),
        fuelType: form.fuelType,
      };

      if (editingVehicle) {
        await onUpdateVehicle(editingVehicle.id, payload);
      } else {
        await onAddVehicle(payload);
      }

      setForm(emptyVehicleForm);
      closeVehicleForm();
    } catch (err) {
      const msg =
        err.response?.data?.mesaj ||
        err.response?.data?.message ||
        (editingVehicle
          ? 'Araç güncellenirken bir hata oluştu.'
          : 'Araç eklenirken bir hata oluştu.');
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingVehicle) return;

    setDeleteError('');
    setDeleteSubmitting(true);

    try {
      await onDeleteVehicle(deletingVehicle.id);
      setDeletingVehicle(null);
    } catch (err) {
      setDeleteError(
        err.response?.data?.mesaj ||
          err.response?.data?.message ||
          'Araç silinirken bir hata oluştu.',
      );
    } finally {
      setDeleteSubmitting(false);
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
            setForm(emptyVehicleForm);
            setEditingVehicle(null);
            setIsAddFormOpen(true);
          }}
        >
          <Plus aria-hidden="true" />
          Araç Ekle
        </Button>
      </div>

      {loadingVehicles ? (
        <div className="vehicle-empty-state" role="status">
          <CarFront aria-hidden="true" />
          <p>Araçlar yükleniyor...</p>
        </div>
      ) : vehiclesError ? (
        <div className="vehicle-empty-state" role="alert">
          <CarFront aria-hidden="true" />
          <p>{vehiclesError}</p>
          <Button type="button" variant="outline" onClick={refetchVehicles}>
            Tekrar Dene
          </Button>
        </div>
      ) : (
        <>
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
                    <div className="flex flex-wrap items-center justify-end gap-2">
      
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`${vehicle.brand} ${vehicle.model} aracını düzenle`}
                        title="Düzenle"
                        onClick={() => openEditForm(vehicle)}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`${vehicle.brand} ${vehicle.model} aracını sil`}
                        title="Sil"
                        onClick={() => {
                          setDeleteError('');
                          setDeletingVehicle(vehicle);
                        }}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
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
        </>
      )}

      {(isAddFormOpen || editingVehicle) && (
        <AppModal
          open={isAddFormOpen || Boolean(editingVehicle)}
          onOpenChange={(open) => {
            if (!open) closeVehicleForm();
          }}
          title={editingVehicle ? 'Aracı düzenle' : 'Yeni araç ekle'}
          description={
            editingVehicle
              ? 'Araç bilgilerini güncelleyebilirsin.'
              : 'Araç bilgilerini girerek garajına ekle.'
          }
          disableClose={submitting}
        >
          {formError && (
            <p style={{ color: '#ef4444', fontSize: '0.875rem', marginBottom: '12px' }}>
              {formError}
            </p>
          )}

          <form className="vehicle-form" onSubmit={handleSaveVehicle}>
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
                type="text"
                inputMode="numeric"
                maxLength={4}
                placeholder="Örn: 2018"
                value={form.year}
                onChange={(e) =>
                  setForm((currentForm) => ({
                    ...currentForm,
                    year: e.target.value.replace(/\D/g, ''),
                  }))
                }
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
              <Button
                type="button"
                variant="outline"
                onClick={closeVehicleForm}
                disabled={submitting}
              >
                Vazgeç
              </Button>
              <Button type="submit" className="vehicle-add-button" disabled={submitting}>
                {!editingVehicle && <Plus aria-hidden="true" />}
                {submitting
                  ? editingVehicle ? 'Kaydediliyor...' : 'Ekleniyor...'
                  : editingVehicle ? 'Değişiklikleri kaydet' : 'Aracı ekle'}
              </Button>
            </div>
          </form>
        </AppModal>
      )}

      <ConfirmModal
        open={Boolean(deletingVehicle)}
        onOpenChange={(open) => {
          if (!open) setDeletingVehicle(null);
        }}
        title="Aracı sil"
        description={
          deletingVehicle
            ? `${deletingVehicle.brand} ${deletingVehicle.model} aracını silmek istediğine emin misin?`
            : ''
        }
        loading={deleteSubmitting}
        loadingLabel="Siliniyor..."
        error={deleteError}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default VehiclesPage;









