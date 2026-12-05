import { useState } from 'react';
import {
  ArrowUpDown,
  CalendarDays,
  CarFront,
  ChevronDown,
  Filter,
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

const maintenanceTypes = [
  'Periyodik bakım',
  'Yağ ve filtre değişimi',
  'Fren bakımı',
  'Lastik kontrolü',
  'Akü kontrolü',
  'Diğer',
];

function formatMaintenanceDate(date) {
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00`));
}

function MaintenancePage({ vehicles, maintenanceRecords, onAddMaintenance }) {
  const [sortBy, setSortBy] = useState('newest');
  const [filterType, setFilterType] = useState('all');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [formStep, setFormStep] = useState(1);
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [maintenanceType, setMaintenanceType] = useState(maintenanceTypes[0]);
  const [serviceDate, setServiceDate] = useState(new Date().toISOString().slice(0, 10));
  const [mileage, setMileage] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  const maintenanceCategories = [...new Set(maintenanceRecords.map((record) => record.maintenanceType))];
  const vehicleGroups = vehicles
    .map((vehicle) => {
      const records = maintenanceRecords
        .filter((record) => record.vehicleId === vehicle.id)
        .filter((record) => filterType === 'all' || record.maintenanceType === filterType)
        .sort((first, second) => {
          if (sortBy === 'oldest') return first.date.localeCompare(second.date);
          return second.date.localeCompare(first.date);
        });

      return { ...vehicle, maintenanceRecords: records };
    })
    .filter((vehicle) => filterType === 'all' || vehicle.maintenanceRecords.length > 0)
    .sort((first, second) => {
      if (sortBy === 'vehicle') {
        return `${first.brand} ${first.model}`.localeCompare(`${second.brand} ${second.model}`, 'tr');
      }

      const firstDate = first.maintenanceRecords[0]?.date ?? '';
      const secondDate = second.maintenanceRecords[0]?.date ?? '';
      return sortBy === 'oldest'
        ? firstDate.localeCompare(secondDate)
        : secondDate.localeCompare(firstDate);
    });

  const selectedVehicle = vehicles.find((vehicle) => vehicle.id === selectedVehicleId);

  function openAddDialog() {
    setFormStep(1);
    setSelectedVehicleId('');
    setMaintenanceType(maintenanceTypes[0]);
    setServiceDate(new Date().toISOString().slice(0, 10));
    setMileage('');
    setDescription('');
    setFormError('');
    setIsAddDialogOpen(true);
  }

  function closeAddDialog() {
    setIsAddDialogOpen(false);
    setFormError('');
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

  function handleMaintenanceSubmit(event) {
    event.preventDefault();
    if (!selectedVehicle) {
      setFormStep(1);
      setFormError('Bakım eklemek için önce bir araç seç.');
      return;
    }

    onAddMaintenance({
      id: `maintenance-${Date.now()}`,
      vehicleId: selectedVehicle.id,
      maintenanceType,
      date: serviceDate,
      mileage: mileage ? Number(mileage) : null,
      description: description.trim(),
      status: 'Kaydedildi',
    });
    closeAddDialog();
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
              <DropdownMenuRadioGroup value={filterType} onValueChange={setFilterType}>
                <DropdownMenuRadioItem value="all">Tüm bakımlar</DropdownMenuRadioItem>
                {maintenanceCategories.map((category) => (
                  <DropdownMenuRadioItem key={category} value={category}>
                    {category}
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
                    <p>{vehicle.year} <span>·</span> {vehicle.licensePlate}</p>
                  </div>
                </div>
                <span className="maintenance-count">
                  {vehicle.maintenanceRecords.length} kayıt
                </span>
              </div>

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
                          <h4>{record.maintenanceType}</h4>
                          <span
                            className={`maintenance-record-status ${
                              record.status === 'Planlandı' ? 'maintenance-record-status-planned' : ''
                            }`}
                          >
                            {record.status}
                          </span>
                        </div>
                        {record.description && <p>{record.description}</p>}
                      </div>
                      <div className="maintenance-record-meta">
                        <span>
                          <CalendarDays aria-hidden="true" />
                          {formatMaintenanceDate(record.date)}
                        </span>
                        {record.mileage != null && (
                          <span>
                            <Gauge aria-hidden="true" />
                            {record.mileage.toLocaleString('tr-TR')} km
                          </span>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="maintenance-no-records">Bu araç için henüz bakım kaydı eklenmemiş.</p>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <div className="vehicle-empty-state">
          <Wrench aria-hidden="true" />
          <p>Bu bakım türünde kayıt bulunamadı.</p>
          <Button type="button" variant="ghost" onClick={() => setFilterType('all')}>
            Filtreyi temizle
          </Button>
        </div>
      )}

      {isAddDialogOpen && (
        <div
          className="vehicle-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeAddDialog();
          }}
        >
          <section
            className="vehicle-dialog maintenance-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="maintenance-dialog-title"
          >
            <div className="vehicle-dialog-heading">
              <div>
                <span className="maintenance-step-label">ADIM {formStep} / 2</span>
                <h2 id="maintenance-dialog-title">
                  {formStep === 1 ? 'Hangi araca bakım ekleyelim?' : 'Hangi bakımı eklemek istiyorsun?'}
                </h2>
                <p>
                  {formStep === 1
                    ? 'Bakım kaydı oluşturmak istediğin aracı seç.'
                    : `${selectedVehicle?.brand} ${selectedVehicle?.model} için bakım bilgilerini gir.`}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Pencereyi kapat"
                onClick={closeAddDialog}
              >
                <X />
              </Button>
            </div>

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
                        {vehicle.brand} {vehicle.model} · {vehicle.licensePlate}
                      </option>
                    ))}
                  </select>
                </label>
                {formError && <p className="maintenance-form-error">{formError}</p>}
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
                <label className="vehicle-form-full">
                  Bakım türü
                  <select
                    value={maintenanceType}
                    onChange={(event) => setMaintenanceType(event.target.value)}
                  >
                    {maintenanceTypes.map((type) => (
                      <option key={type}>{type}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Bakım tarihi
                  <input
                    type="date"
                    value={serviceDate}
                    onChange={(event) => setServiceDate(event.target.value)}
                    required
                  />
                </label>
                <label>
                  Kilometre
                  <input
                    type="number"
                    min="0"
                    value={mileage}
                    onChange={(event) => setMileage(event.target.value)}
                    placeholder="İsteğe bağlı"
                  />
                </label>
                <label className="vehicle-form-full">
                  Açıklama
                  <input
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="İsteğe bağlı bakım notu"
                  />
                </label>
                {formError && <p className="maintenance-form-error">{formError}</p>}
                <div className="vehicle-form-actions">
                  <Button type="button" variant="outline" onClick={() => setFormStep(1)}>
                    Geri
                  </Button>
                  <Button type="submit" className="vehicle-add-button">
                    Bakımı kaydet
                  </Button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default MaintenancePage;
