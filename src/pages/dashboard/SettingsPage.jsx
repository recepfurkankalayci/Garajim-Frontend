import { KeyRound, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

function SettingsPage() {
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
            <Button type="button" className="profile-edit-button" disabled>
              Şifreyi değiştir
            </Button>
          </div>
          <p className="settings-demo-notice">
            Şifre değiştirme şu anda kullanılamıyor. Backend'de aktif bir şifre değiştirme endpoint'i bulunmuyor.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default SettingsPage;
