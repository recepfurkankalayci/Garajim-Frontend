import { useState } from 'react';
import { KeyRound, ShieldCheck, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function SettingsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formStep, setFormStep] = useState(1);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [message, setMessage] = useState('');

  function resetForm() {
    setFormStep(1);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setFormError('');
  }

  function openDialog() {
    resetForm();
    setMessage('');
    setIsDialogOpen(true);
  }

  function closeDialog() {
    setIsDialogOpen(false);
    resetForm();
  }

  function handleCurrentPasswordSubmit(event) {
    event.preventDefault();
    setFormError('');
    setFormStep(2);
  }

  function handleNewPasswordSubmit(event) {
    event.preventDefault();
    if (newPassword.length < 8) {
      setFormError('Yeni şifren en az 8 karakter olmalı.');
      return;
    }
    if (newPassword === currentPassword) {
      setFormError('Yeni şifren mevcut şifrenle aynı olamaz.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setFormError('Yeni şifreler birbiriyle eşleşmiyor.');
      return;
    }

    closeDialog();
    setMessage('Demo akışı tamamlandı. Gerçek şifren backend bağlantısı olmadan değiştirilmedi.');
  }

  return (
    <div id="settings" className="settings-page">
      <div className="settings-page-heading">
        <h1>Ayarlar</h1>
        <p>Hesap güvenliği ayarlarını buradan yönetebilirsin.</p>
      </div>

      <Card className="settings-security-card">
        <CardHeader className="settings-security-header">
          <div className="settings-security-icon">
            <ShieldCheck aria-hidden="true" />
          </div>
          <div>
            <CardTitle>Güvenlik</CardTitle>
            <CardDescription>Hesabının giriş bilgilerini yönet.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="settings-security-content">
          <div className="settings-password-row">
            <div className="settings-password-copy">
              <span className="settings-password-icon">
                <KeyRound aria-hidden="true" />
              </span>
              <div>
                <h2>Şifre değişimi</h2>
                <p>Hesabın için yeni bir şifre belirle.</p>
              </div>
            </div>
            <Button type="button" className="profile-edit-button" onClick={openDialog}>
              Şifreyi değiştir
            </Button>
          </div>
          <p className="settings-demo-notice">
            Bu demo uygulama backend’e bağlı değildir. Girilen mevcut şifre doğrulanmaz ve yeni şifre kaydedilmez.
          </p>
          {message && (
            <p className="settings-result-message" role="status">
              {message}
            </p>
          )}
        </CardContent>
      </Card>

      {isDialogOpen && (
        <div
          className="vehicle-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDialog();
          }}
        >
          <section
            className="vehicle-dialog settings-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="settings-dialog-title"
          >
            <div className="vehicle-dialog-heading">
              <div>
                <span className="maintenance-step-label">ADIM {formStep} / 2</span>
                <h2 id="settings-dialog-title">
                  {formStep === 1 ? 'Mevcut şifreni gir' : 'Yeni şifreni belirle'}
                </h2>
                <p>
                  {formStep === 1
                    ? 'Devam etmek için mevcut şifreni yaz.'
                    : 'Yeni şifren en az 8 karakter olmalı.'}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Pencereyi kapat"
                onClick={closeDialog}
              >
                <X />
              </Button>
            </div>

            {formStep === 1 ? (
              <form className="settings-password-form" onSubmit={handleCurrentPasswordSubmit}>
                <label>
                  Mevcut şifre
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    autoComplete="current-password"
                    required
                  />
                </label>
                <div className="vehicle-form-actions">
                  <Button type="button" variant="outline" onClick={closeDialog}>
                    Vazgeç
                  </Button>
                  <Button type="submit" className="profile-edit-button">
                    Devam et
                  </Button>
                </div>
              </form>
            ) : (
              <form className="settings-password-form" onSubmit={handleNewPasswordSubmit}>
                <label>
                  Yeni şifre
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(event) => {
                      setNewPassword(event.target.value);
                      setFormError('');
                    }}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </label>
                <label>
                  Yeni şifreyi tekrar gir
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value);
                      setFormError('');
                    }}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </label>
                {formError && <p className="settings-form-error" role="alert">{formError}</p>}
                <div className="vehicle-form-actions">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setFormStep(1);
                      setFormError('');
                    }}
                  >
                    Geri
                  </Button>
                  <Button type="submit" className="profile-edit-button">
                    Şifreyi güncelle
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

export default SettingsPage;
