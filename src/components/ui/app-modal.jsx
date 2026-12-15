import { X } from 'lucide-react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { Button } from '@/components/ui/button';

function AppModal({
  open,
  onOpenChange,
  title,
  description,
  stepLabel,
  contentClassName = '',
  disableClose = false,
  children,
}) {
  function handleOpenChange(nextOpen) {
    if (!disableClose || nextOpen) {
      onOpenChange(nextOpen);
    }
  }

  function preventClose(event) {
    if (disableClose) {
      event.preventDefault();
    }
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="vehicle-dialog-backdrop" />
        <DialogPrimitive.Content
          className={`vehicle-dialog ${contentClassName}`}
          onEscapeKeyDown={preventClose}
          onPointerDownOutside={preventClose}
        >
          <div className="vehicle-dialog-heading">
            <div>
              {stepLabel && <span className="maintenance-step-label">{stepLabel}</span>}
              <DialogPrimitive.Title>{title}</DialogPrimitive.Title>
              {description && (
                <DialogPrimitive.Description>{description}</DialogPrimitive.Description>
              )}
            </div>
            <DialogPrimitive.Close asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Pencereyi kapat"
                disabled={disableClose}
              >
                <X />
              </Button>
            </DialogPrimitive.Close>
          </div>
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export { AppModal };
