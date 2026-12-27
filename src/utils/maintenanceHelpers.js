export function getNextMaintenance(status) {
  if (!Array.isArray(status?.bakimlar)) return null;

  return status.bakimlar.find((maintenance) => maintenance.durum !== 'KAYIT_YOK') ?? null;
}

export function formatMaintenanceTiming(maintenance) {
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
