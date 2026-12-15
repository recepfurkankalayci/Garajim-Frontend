import { Button } from '@/components/ui/button';
import { AppModal } from '@/components/ui/app-modal';

function ConfirmModal({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Evet, sil',
  loadingLabel = 'Siliniyor...',
  loading = false,
  error = '',
  onConfirm,
}) {
  return (
    <AppModal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      disableClose={loading}
    >
      {error && <p className="maintenance-form-error" role="alert">{error}</p>}
      <div className="vehicle-form-actions">
        <Button
          type="button"
          variant="outline"
          onClick={() => onOpenChange(false)}
          disabled={loading}
        >
          Vazgeç
        </Button>
        <Button
          type="button"
          variant="destructive"
          onClick={onConfirm}
          disabled={loading}
        >
          {loading ? loadingLabel : confirmLabel}
        </Button>
      </div>
    </AppModal>
  );
}

export { ConfirmModal };
