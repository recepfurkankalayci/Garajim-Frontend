import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  CalendarDays,
  CarFront,
  ClipboardList,
  Fuel,
  Gauge,
  Plus,
  ShieldCheck,
  UserRound,
  Wrench,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FUEL_LABELS } from '@/constants/carLabels';
import { DASHBOARD_ROUTES } from '@/constants/routes';
import MaintenanceCalendar from '@/components/features/MaintenanceCalendar';
import { getMaintenanceStatus } from '@/services/careService';
import { Link, useOutletContext } from 'react-router-dom';

const quickActions = [
  { id: 'vehicles', label: 'Araçlarımı Görüntüle', icon: CarFront },
  { id: 'maintenance', label: 'Bakım Kaydı Ekle', icon: ClipboardList },
  { id: 'profile', label: 'Profilimi Düzenle', icon: UserRound },
];

function getNextMaintenance(status) {
  if (!Array.isArray(status?.bakimlar)) return null;

  return status.bakimlar.find((maintenance) => maintenance.durum !== 'KAYIT_YOK') ?? null;
}

function formatMaintenanceTiming(maintenance) {
  if (maintenance.durum === 'GECIKTI') return 'Bakım zamanı geçti';

  const remaining = [];
  if (maintenance.kalanKm != null) {
    remaining.push(`${Number(maintenance.kalanKm).toLocaleString('tr-TR')} km`);
  }
  if (maintenance.kalanGun != null) {
    remaining.push(`${Number(maintenance.kalanGun).toLocaleString('tr-TR')} gün`);
  }

  if (remaining.length > 0) return `${remaining.join(' / ')} sonra`;
  return maintenance.durum === 'YAKLASTI' ? 'Bakım yaklaşıyor' : 'Güncel';
}

function getErrorMessage(error) {
  return error.response?.data?.mesaj ||
    error.response?.data?.message ||
    'Bakım durumu alınırken bir hata oluştu.';
}

function OverviewPage() {
  const {
    user,
    vehicles,
    loadingVehicles,
    vehiclesError,
    maintenanceRecords,
    loadingMaintenances,
    maintenancesError,
    onNavigate,
  } = useOutletContext();
  const activeVehicle = vehicles[0] || null;
  const activeVehicleId = activeVehicle?.id;
  const [maintenanceStatusResult, setMaintenanceStatusResult] = useState({
    vehicleId: null,
    records: null,
    data: null,
    error: '',
  });

  useEffect(() => {
    if (activeVehicleId == null) return undefined;

    let cancelled = false;
    const vehicleId = activeVehicleId;

    getMaintenanceStatus(vehicleId)
      .then((data) => {
        if (!cancelled) {
          setMaintenanceStatusResult({
            vehicleId,
            records: maintenanceRecords,
            data,
            error: '',
          });
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setMaintenanceStatusResult({
            vehicleId,
            records: maintenanceRecords,
            data: null,
            error: getErrorMessage(error),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeVehicleId, maintenanceRecords]);

  const maintenanceStatusIsCurrent =
    Boolean(activeVehicle) &&
    maintenanceStatusResult.vehicleId === activeVehicle.id &&
    maintenanceStatusResult.records === maintenanceRecords;
  const maintenanceStatusLoading = Boolean(activeVehicle) && !maintenanceStatusIsCurrent;
  const maintenanceStatus = maintenanceStatusIsCurrent ? maintenanceStatusResult.data : null;
  const maintenanceStatusError = maintenanceStatusIsCurrent
    ? maintenanceStatusResult.error
    : '';
  const nextMaintenance = getNextMaintenance(maintenanceStatus);
  const maintenanceInfoLoading =
    loadingVehicles || loadingMaintenances || maintenanceStatusLoading;
  const maintenanceInfoError =
    vehiclesError || maintenancesError || maintenanceStatusError;
  const nextMaintenanceText = maintenanceInfoLoading
    ? 'Yükleniyor...'
    : maintenanceInfoError
      ? 'Bilgi alınamadı'
      : nextMaintenance
        ? formatMaintenanceTiming(nextMaintenance)
        : 'Planlanmadı';
  const reminderText = maintenanceInfoLoading
    ? 'Bakım bilgileri yükleniyor...'
    : vehiclesError
      ? 'Araç bilgisi alınamadığı için bakım hatırlatması gösterilemiyor.'
      : maintenancesError || maintenanceStatusError
        ? 'Bakım bilgisi şu anda görüntülenemiyor.'
        : nextMaintenance
          ? nextMaintenance.durum === 'GECIKTI'
            ? `${nextMaintenance.ad}: bakım zamanı geçti.`
            : `${nextMaintenance.ad} için ${formatMaintenanceTiming(nextMaintenance)}.`
          : 'Planlanmadı. Bakım kayıtlarını Bakımlar sekmesinden yönetebilirsin.';

  return (
    <>
      <div className="dashboard-welcome">
        <div className="dashboard-welcome-copy">
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--home-foreground)] md:text-4xl">
            Hoş geldin, {user.firstName}
          </h1>
          <p className="mt-2 text-sm text-[var(--home-muted)]">
            Garajındaki araç ve bakım bilgilerine hızlıca göz at.
          </p>
        </div>
      </div>

      <Card className="dashboard-summary-card gap-0 overflow-hidden rounded-2xl border-[var(--home-border)] bg-[var(--home-surface)] py-0 text-[var(--home-foreground)] shadow-[var(--home-shadow)]">
        <CardHeader className="dashboard-summary-header gap-2 border-b border-[var(--home-border)] px-6 py-6 md:px-8">
          <CardTitle className="text-xl font-semibold">Özet</CardTitle>
          <CardDescription className="text-[var(--home-muted)]">
            Araçların ve yaklaşan bakımın tek bakışta.
          </CardDescription>
        </CardHeader>
        <CardContent className="dashboard-summary-content grid gap-6 px-6 py-6 md:px-8 md:py-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="dashboard-summary-stat rounded-xl border border-[var(--home-border)] bg-[var(--home-soft)] p-4">
              <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-[var(--home-accent-soft)] text-[var(--home-accent)]">
                <CarFront className="size-5" aria-hidden="true" />
              </div>
              <p className="text-sm text-[var(--home-muted)]">Garajımdaki araç</p>
              <p className="mt-1 text-lg font-semibold">
                {loadingVehicles
                  ? '...'
                  : vehiclesError
                    ? 'Bilgi alınamadı'
                    : `${vehicles.length} araç`}
              </p>
            </div>
            <div className="dashboard-summary-stat rounded-xl border border-[var(--home-border)] bg-[var(--home-soft)] p-4">
              <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-amber-500/10 text-[var(--home-warning)]">
                <Wrench className="size-5" aria-hidden="true" />
              </div>
              <p className="text-sm text-[var(--home-muted)]">Sonraki bakım</p>
              <p className="mt-1 text-lg font-semibold">
                {nextMaintenanceText}
              </p>
            </div>
            <div className="dashboard-summary-stat rounded-xl border border-[var(--home-border)] bg-[var(--home-soft)] p-4">
              <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-emerald-500/10 text-[var(--home-success)]">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </div>
              <p className="text-sm text-[var(--home-muted)]">Araç durumu</p>
              <p className="mt-1 text-lg font-semibold">
                {activeVehicle ? activeVehicle.condition || 'Aktif' : '—'}
              </p>
            </div>
          </div>

          {(loadingVehicles || loadingMaintenances || maintenanceStatusLoading) && (
            <div
              role="status"
              className="rounded-xl border border-[var(--home-border)] p-5 text-sm text-[var(--home-muted)]"
            >
              {loadingVehicles && <p>Araçlar yükleniyor...</p>}
              {loadingMaintenances && <p>Bakım kayıtları yükleniyor...</p>}
              {maintenanceStatusLoading && <p>Sonraki bakım bilgisi yükleniyor...</p>}
            </div>
          )}
          {vehiclesError && (
            <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-400">
              {vehiclesError}
            </div>
          )}
          {maintenancesError && (
            <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-400">
              {maintenancesError}
            </div>
          )}
          {maintenanceStatusError && (
            <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-400">
              {maintenanceStatusError}
            </div>
          )}

          {vehiclesError ? (
            null
          ) : loadingVehicles ? (
            null
          ) : activeVehicle ? (
            <div
              id="vehicles"
              className="dashboard-vehicle-panel flex flex-col gap-5 rounded-xl border border-[var(--home-border)] p-5 sm:flex-row sm:items-center sm:justify-between md:p-6"
            >
              <div className="flex items-center gap-4">
                <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-[var(--home-accent-soft)] text-[var(--home-accent)]">
                  <CarFront className="size-7" aria-hidden="true" />
                </div>
                <div className="dashboard-vehicle-copy">
                  <p className="text-xs font-medium uppercase tracking-wide text-[var(--home-muted)]">
                    Öne çıkan araç
                  </p>
                  <h2 className="mt-1 text-lg font-semibold">
                    {activeVehicle.brand} {activeVehicle.model}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--home-muted)]">
                    {activeVehicle.year} <span className="mx-1">·</span> {activeVehicle.license_plate}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-[var(--home-muted)]">
                <span className="inline-flex items-center gap-2">
                  <Fuel className="size-4 text-[var(--home-accent)]" aria-hidden="true" />
                  {FUEL_LABELS[activeVehicle.fuelType] || activeVehicle.fuelType}
                </span>
                <span className="inline-flex items-center gap-2">
                  <Gauge className="size-4 text-[var(--home-accent)]" aria-hidden="true" />
                  {(activeVehicle.gkm ?? 0).toLocaleString('tr-TR')} km
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4 rounded-xl border border-[var(--home-border)] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium">Garajında henüz araç yok</p>
                <p className="mt-1 text-sm text-[var(--home-muted)]">
                  İlk aracını ekleyerek takip etmeye başla.
                </p>
              </div>
              <Button type="button" variant="outline" onClick={() => onNavigate('vehicles')}>
                <Plus className="size-4" aria-hidden="true" />
                Araç Ekle
              </Button>
            </div>
          )}

          <div
            id="maintenance"
            className="dashboard-maintenance-banner flex flex-col gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <CalendarDays className="mt-0.5 size-5 shrink-0 text-[var(--home-warning)]" aria-hidden="true" />
              <div className="dashboard-maintenance-copy">
                <p className="text-sm font-medium">Periyodik bakımını planlamayı unutma</p>
                <p className="mt-1 text-sm text-[var(--home-muted)]">
                  {reminderText}
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => onNavigate('maintenance')}
              className="dashboard-maintenance-action w-fit border-[var(--home-border)] bg-[var(--home-surface)] text-[var(--home-foreground)] hover:bg-[var(--home-soft)]"
            >
              Bakımları görüntüle <ArrowUpRight />
            </Button>
          </div>
        </CardContent>
      </Card>

      <section id="quick-actions" className="dashboard-quick-actions mt-9" aria-labelledby="quick-actions-heading">
        <div className="dashboard-section-heading mb-4">
          <h2 id="quick-actions-heading" className="text-xl font-semibold text-[var(--home-foreground)]">
            Hızlı İşlemler
          </h2>
          <p className="mt-1 text-sm text-[var(--home-muted)]">Sık kullandığın işlemlere kolayca ulaş.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map(({ id, label, icon: Icon }) => (
            <Button
              key={label}
              asChild
              variant="outline"
              className="dashboard-action-button h-auto min-h-[76px] justify-between rounded-xl border-[var(--home-border)] bg-[var(--home-surface)] px-4 py-4 text-left text-[var(--home-foreground)] shadow-sm hover:border-[var(--home-accent)]/30 hover:bg-[var(--home-soft)]"
            >
              <Link to={DASHBOARD_ROUTES[id]}>
                <span className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-lg bg-[var(--home-accent-soft)] text-[var(--home-accent)]">
                    <Icon className="size-[18px]" aria-hidden="true" />
                  </span>
                  <span className="whitespace-normal">{label}</span>
                </span>
                <ArrowUpRight className="size-4 shrink-0 text-[var(--home-muted)]" aria-hidden="true" />
              </Link>
            </Button>
          ))}
        </div>
      </section>

      <MaintenanceCalendar vehicles={vehicles} maintenanceRecords={maintenanceRecords} />
    </>
  );
}

export default OverviewPage;