import { useEffect, useState } from 'react';
import {
  ArrowUpDown,
  Banknote,
  CalendarDays,
  CarFront,
  ChevronDown,
  Filter,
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
import { CARE_TYPES, CARE_TYPE_LABELS } from '@/constants/careLabels';
import { formatMaintenanceTiming, getNextMaintenance } from '@/utils/maintenanceHelpers';
import { getMaintenanceStatus } from '@/services/careService';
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

function createEmptyForm() {
  return {
    header: '',
    hkm: '',
    cost: '',
    transaction_date: new Date().toISOString().slice(0, 10),
    bakimTuru: CARE_TYPES[0].value,
  };
}

function formatMaintenanceDate(transactionDate) {
  const dateKey = String(transactionDate).slice(0, 10);
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${dateKey}T00:00:00`));
}

function getApiErrorMessage(error, fallback) {
  return error.response?.data?.mesaj || error.response?.data?.message || fallback;
}

function MaintenanceFields({ form, onChange }) {
  return (
    <>
      <label className="vehicle-form-full">
        Bakım türü
        <select name="bakimTuru" value={form.bakimTuru} onChange={onChange} required>
          {CARE_TYPES.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
      <label>
        Bakım tarihi
        <input
          name="transaction_date"
          type="date"
          value={form.transaction_date}
          max={new Date().toISOString().slice(0, 10)}
          onChange={onChange}
          required
        />
      </label>
      <label>
        Kilometre
        <input
          name="hkm"
          type="number"
          min="0"
          step="1"
          value={form.hkm}
          onChange={onChange}
          required
        />
      </label>
      <label>
        Maliyet
        <input
          name="cost"
          type="number"
          min="0"
          step="1"
          value={form.cost}
          onChange={onChange}
          required
        />
      </label>
      <label className="vehicle-form-full">
        Bakım başlığı (isteğe bağlı)
        <input
          name="header"
          minLength="3"
          value={form.header}
          onChange={onChange}
          placeholder="Örn. Yağ ve filtre değişimi"
        />
      </label>
    </>
  );
}

function MaintenancePage() {
  const {
    vehicles,
    maintenanceRecords,
    loadingMaintenances,
    maintenancesError,
    refetchMaintenances,
    onFilterMaintenance,
    onAddMaintenance,
    onUpdateMaintenance,
    onDeleteMaintenance,
  } = useOutletContext();
  const [sortBy, setSortBy] = useState('newest');
  const [filterType, setFilterType] = useState('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [deletingRecord, setDeletingRecord] = useState(null);
  const [formStep, setFormStep] = useState(1);
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [form, setForm] = useState(createEmptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [maintenanceStatusResult, setMaintenanceStatusResult] = useState({
    vehicles: null,
    records: null,
    statuses: {},
  });

  useEffect(() => {
    let cancelled = false;

    Promise.all(
      vehicles.map(async (vehicle) => {
        try {
          const status = await getMaintenanceStatus(vehicle.id);
          return [String(vehicle.id), { status }];
        } catch (error) {
          return [
            String(vehicle.id),
            {
              error: getApiErrorMessage(
                error,
                'Bakım durumu alınırken bir hata oluştu.',
              ),
            },
          ];
        }
      }),
    ).then((entries) => {
      if (!cancelled) {
        setMaintenanceStatusResult({
          vehicles,
          records: maintenanceRecords,
          statuses: Object.fromEntries(entries),
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [vehicles, maintenanceRecords]);

  const selectedVehicle = vehicles.find(
    (vehicle) => String(vehicle.id) === selectedVehicleId,
  );
  const vehicleGroups = vehicles
    .map((vehicle) => {
      const records = maintenanceRecords
        .filter((record) => record.carID === vehicle.id)
        .filter((record) => filterType === 'all' || record.bakimTuru === filterType)
        .sort((first, second) => {
          if (sortBy === 'oldest') {
            return first.transaction_date.localeCompare(second.transaction_date);
          }
          return second.transaction_date.localeCompare(first.transaction_date);
        });

      return { ...vehicle, maintenanceRecords: records };
    })
    .filter((vehicle) => filterType === 'all' || vehicle.maintenanceRecords.length > 0)
    .sort((first, second) => {
      if (sortBy === 'vehicle') {
        return `${first.brand} ${first.model}`.localeCompare(`${second.brand} ${second.model}`, 'tr');
      }

      const firstDate = first.maintenanceRecords[0]?.transaction_date ?? '';
      const secondDate = second.maintenanceRecords[0]?.transaction_date ?? '';
      return sortBy === 'oldest'
        ? firstDate.localeCompare(secondDate)
        : secondDate.localeCompare(firstDate);
    });

  const maintenanceStatusIsCurrent =
    maintenanceStatusResult.vehicles === vehicles &&
    maintenanceStatusResult.records === maintenanceRecords;

  function getVehicleNextMaintenanceText(vehicleId) {
    if (!maintenanceStatusIsCurrent) return 'Bakım durumu yükleniyor...';

    const result = maintenanceStatusResult.statuses[String(vehicleId)];
    if (!result) return 'Bakım durumu alınamadı.';
    if (result.error) return result.error;

    const nextMaintenance = getNextMaintenance(result.status);
    if (!nextMaintenance) return 'Planlanmış bakım bulunmuyor.';
    if (nextMaintenance.durum === 'GECIKTI') {
      return `${nextMaintenance.ad}: ${formatMaintenanceTiming(nextMaintenance)}`;
    }

    return `${nextMaintenance.ad} için ${formatMaintenanceTiming(nextMaintenance)}`;
  }

  function handleFormChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
    setFormError('');
  }

  function handleFilterChange(value) {
    setFilterType(value);
    if (value === 'all') {
      refetchMaintenances();
    } else {
      onFilterMaintenance({ bakimTuru: value });
    }
  }

  function openAddDialog() {
    setFormStep(1);
    setSelectedVehicleId('');
    setForm(createEmptyForm());
    setFormError('');
    setIsAddDialogOpen(true);
  }

  function closeAddDialog() {
    setIsAddDialogOpen(false);
    setFormError('');
  }

  function closeEditDialog() {
    setEditingRecord(null);
    setFormError('');
  }

  function openEditDialog(record) {
    setForm({
      header: record.header ?? '',
      hkm: record.hkm == null ? '' : String(record.hkm),
      cost: record.cost == null ? '' : String(record.cost),
      transaction_date: String(record.transaction_date).slice(0, 10),
      bakimTuru: record.bakimTuru,
    });
    setFormError('');
    setEditingRecord(record);
  }

  function handleVehicleSubmit(event) {
    event.preventDefault();
    if (!selectedVehicle) {
      setFormError('Devam etmek için bir araç seç.');
      return;
    }

    setFormError('');
    setFormStep(2);
  }

  async function handleMaintenanceSubmit(event) {
    event.preventDefault();
    if (!selectedVehicle) {
      setFormStep(1);
      setFormError('Bakım eklemek için önce bir araç seç.');
      return;
    }

    setFormError('');
    setSubmitting(true);
    try {
      await onAddMaintenance({
        header: form.header.trim() || undefined,
        hkm: Number(form.hkm),
        cost: Number(form.cost),
        transaction_date: form.transaction_date,
        bakimTuru: form.bakimTuru,
        carID: Number(selectedVehicle.id),
      });
      closeAddDialog();
    } catch (error) {
      setFormError(getApiErrorMessage(error, 'Bakım kaydı eklenirken bir hata oluştu.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdateSubmit(event) {
    event.preventDefault();
    if (!editingRecord) return;

    setFormError('');
    setSubmitting(true);
    try {
      await onUpdateMaintenance(editingRecord.id, {
        header: form.header.trim() || undefined,
        hkm: Number(form.hkm),
        cost: Number(form.cost),
        transaction_date: form.transaction_date,
        bakimTuru: form.bakimTuru,
      });
      closeEditDialog();
    } catch (error) {
      setFormError(getApiErrorMessage(error, 'Bakım kaydı güncellenirken bir hata oluştu.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingRecord) return;

    setDeleteError('');
    setDeleteSubmitting(true);
    try {
      await onDeleteMaintenance(deletingRecord.id);
      setDeletingRecord(null);
    } catch (error) {
      setDeleteError(getApiErrorMessage(error, 'Bakım kaydı silinirken bir hata oluştu.'));
    } finally {
      setDeleteSubmitting(false);
    }
  }

  return (
    <div id="maintenance" className="maintenance-page">
      <div className="maintenance-page-heading">
        <h1>Bakım kayıtlarım</h1>
        <p>Araçlarının bakım geçmişini görüntüle ve yeni kayıt ekle.</p>
      </div>

      <div className="maintenance-toolbar">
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
                <DropdownMenuRadioItem value="newest">En yeni bakım</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="oldest">En eski bakım</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="vehicle">Araç adına göre</DropdownMenuRadioItem>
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
              <DropdownMenuLabel>Bakım türü</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuRadioGroup value={filterType} onValueChange={handleFilterChange}>
                <DropdownMenuRadioItem value="all">Tüm bakımlar</DropdownMenuRadioItem>
                {CARE_TYPES.map(({ value, label }) => (
                  <DropdownMenuRadioItem key={value} value={value}>
                    {label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Button type="button" className="vehicle-add-button" onClick={openAddDialog}>
          <Plus aria-hidden="true" />
          Bakım Ekle
        </Button>
      </div>

      {loadingMaintenances ? (
        <div className="vehicle-empty-state" role="status">
          <Wrench aria-hidden="true" />
          <p>Bakım kayıtları yükleniyor...</p>
        </div>
      ) : maintenancesError ? (
        <div className="vehicle-empty-state" role="alert">
          <Wrench aria-hidden="true" />
          <p>{maintenancesError}</p>
          <Button type="button" variant="outline" onClick={refetchMaintenances}>
            Tekrar Dene
          </Button>
        </div>
      ) : (
        <>
          <div className="maintenance-list-heading">
            <h2>Araçlarımın bakımları</h2>
            <span>{maintenanceRecords.length} bakım kaydı</span>
          </div>

          {vehicleGroups.length > 0 ? (
            <div className="maintenance-vehicle-list">
              {vehicleGroups.map((vehicle) => (
                <Card className="maintenance-vehicle-card" key={vehicle.id}>
                  <div className="maintenance-vehicle-heading">
                    <div className="maintenance-vehicle-identity">
                      <span className="maintenance-vehicle-icon">
                        <CarFront aria-hidden="true" />
                      </span>
                      <div className="maintenance-vehicle-copy">
                        <h3>{vehicle.brand} {vehicle.model}</h3>
                        <p>{vehicle.year} <span>·</span> {vehicle.license_plate}</p>
                      </div>
                    </div>
                    <span className="maintenance-count">
                      {vehicle.maintenanceRecords.length} kayıt
                    </span>
                  </div>

                  <p className="maintenance-vehicle-next-service">
                    <CalendarDays aria-hidden="true" />
                    <span>{getVehicleNextMaintenanceText(vehicle.id)}</span>
                  </p>

                  <Separator className="vehicle-card-separator" />

                  {vehicle.maintenanceRecords.length > 0 ? (
                    <div className="maintenance-record-list">
                      {vehicle.maintenanceRecords.map((record) => (
                        <article className="maintenance-record" key={record.id}>
                          <span className="maintenance-record-icon">
                            <Wrench aria-hidden="true" />
                          </span>
                          <div className="maintenance-record-copy">
                            <div className="maintenance-record-title">
                              <h4>{CARE_TYPE_LABELS[record.bakimTuru] || record.bakimTuru}</h4>
                            </div>
                            {record.header && <p>{record.header}</p>}
                          </div>
                          <div className="maintenance-record-meta">
                            <span>
                              <CalendarDays aria-hidden="true" />
                              {formatMaintenanceDate(record.transaction_date)}
                            </span>
                            <span>
                              <Gauge aria-hidden="true" />
                              {Number(record.hkm).toLocaleString('tr-TR')} km
                            </span>
                            <span>
                              <Banknote aria-hidden="true" />
                              {Number(record.cost).toLocaleString('tr-TR')} TL
                            </span>
                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-xs"
                                aria-label="Bakım kaydını düzenle"
                                title="Düzenle"
                                onClick={() => openEditDialog(record)}
                              >
                                <Pencil aria-hidden="true" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon-xs"
                                aria-label="Bakım kaydını sil"
                                title="Sil"
                                onClick={() => {
                                  setDeleteError('');
                                  setDeletingRecord(record);
                                }}
                              >
                                <Trash2 aria-hidden="true" />
                              </Button>
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <p className="maintenance-no-records">
                      Bu araç için henüz bakım kaydı eklenmemiş.
                    </p>
                  )}
                </Card>
              ))}
            </div>
          ) : (
            <div className="vehicle-empty-state">
              <Wrench aria-hidden="true" />
              <p>
                {filterType === 'all'
                  ? 'Henüz bakım kaydı bulunmuyor.'
                  : 'Bu bakım türünde kayıt bulunamadı.'}
              </p>
              {filterType !== 'all' && (
                <Button type="button" variant="ghost" onClick={() => handleFilterChange('all')}>
                  Filtreyi temizle
                </Button>
              )}
            </div>
          )}
        </>
      )}

      {isAddDialogOpen && (
        <AppModal
          open={isAddDialogOpen}
          onOpenChange={(open) => {
            if (!open && !submitting) closeAddDialog();
          }}
          title={formStep === 1 ? 'Hangi araca bakım ekleyelim?' : 'Hangi bakımı eklemek istiyorsun?'}
          description={
            formStep === 1
              ? 'Bakım kaydı oluşturmak istediğin aracı seç.'
              : `${selectedVehicle?.brand} ${selectedVehicle?.model} için bakım bilgilerini gir.`
          }
          stepLabel={`ADIM ${formStep} / 2`}
          contentClassName="maintenance-dialog"
          disableClose={submitting}
        >
          {formStep === 1 ? (
            <form className="vehicle-form" onSubmit={handleVehicleSubmit}>
              <label className="vehicle-form-full">
                Araçlarım
                <select
                  value={selectedVehicleId}
                  onChange={(event) => {
                    setSelectedVehicleId(event.target.value);
                    setFormError('');
                  }}
                  required
                >
                  <option value="" disabled>Araç seç</option>
                  {vehicles.map((vehicle) => (
                    <option key={vehicle.id} value={vehicle.id}>
                      {vehicle.brand} {vehicle.model} · {vehicle.license_plate}
                    </option>
                  ))}
                </select>
              </label>
              {formError && <p className="maintenance-form-error" role="alert">{formError}</p>}
              <div className="vehicle-form-actions">
                <Button type="button" variant="outline" onClick={closeAddDialog}>
                  Vazgeç
                </Button>
                <Button type="submit" className="vehicle-add-button">
                  Devam et
                </Button>
              </div>
            </form>
          ) : (
            <form className="vehicle-form" onSubmit={handleMaintenanceSubmit}>
              <MaintenanceFields form={form} onChange={handleFormChange} />
              {formError && <p className="maintenance-form-error" role="alert">{formError}</p>}
              <div className="vehicle-form-actions">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setFormStep(1)}
                  disabled={submitting}
                >
                  Geri
                </Button>
                <Button type="submit" className="vehicle-add-button" disabled={submitting}>
                  {submitting ? 'Kaydediliyor...' : 'Bakımı kaydet'}
                </Button>
              </div>
            </form>
          )}
        </AppModal>
      )}

      {editingRecord && (
        <AppModal
          open={Boolean(editingRecord)}
          onOpenChange={(open) => {
            if (!open && !submitting) closeEditDialog();
          }}
          title="Bakım kaydını düzenle"
          description={`${CARE_TYPE_LABELS[editingRecord.bakimTuru] || editingRecord.bakimTuru} bilgilerini güncelle.`}
          contentClassName="maintenance-dialog"
          disableClose={submitting}
        >
          <form className="vehicle-form" onSubmit={handleUpdateSubmit}>
            <MaintenanceFields form={form} onChange={handleFormChange} />
            {formError && <p className="maintenance-form-error" role="alert">{formError}</p>}
            <div className="vehicle-form-actions">
              <Button
                type="button"
                variant="outline"
                onClick={closeEditDialog}
                disabled={submitting}
              >
                Vazgeç
              </Button>
              <Button type="submit" className="vehicle-add-button" disabled={submitting}>
                {submitting ? 'Kaydediliyor...' : 'Değişiklikleri kaydet'}
              </Button>
            </div>
          </form>
        </AppModal>
      )}

      <ConfirmModal
        open={Boolean(deletingRecord)}
        onOpenChange={(open) => {
          if (!open) setDeletingRecord(null);
        }}
        title="Bakım kaydını sil"
        description={
          deletingRecord
            ? `${CARE_TYPE_LABELS[deletingRecord.bakimTuru] || deletingRecord.bakimTuru} kaydını silmek istediğine emin misin?`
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

export default MaintenancePage;
