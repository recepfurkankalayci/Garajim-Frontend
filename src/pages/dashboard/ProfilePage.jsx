import { useState } from 'react';
import {
  Bell,
  CarFront,
  Mail,
  MapPin,
  MessageCircle,
  Pencil,
  Phone,
  Save,
  UserRound,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useOutletContext } from 'react-router-dom';

function ProfilePage() {
  const { user, vehicles, onProfileSave: onSave } = useOutletContext();
  const vehicleCount = vehicles.length
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    name: user.name,
    phoneNumber: user.phoneNumber,
    email: user.email,
    city: user.city,
    preferredContact: user.preferredContact,
    maintenanceReminders: user.maintenanceReminders,
  });

  const profileItems = [
    { label: 'Ad Soyad', value: user.name, icon: UserRound },
    { label: 'Telefon numarası', value: user.phoneNumber || 'Belirtilmedi', icon: Phone },
    { label: 'E-posta adresi', value: user.email || 'Belirtilmedi', icon: Mail },
    { label: 'Araç sayısı', value: `${vehicleCount} araç`, icon: CarFront },
    { label: 'Şehir', value: user.city || 'Belirtilmedi', icon: MapPin },
    { label: 'Tercih edilen iletişim', value: user.preferredContact, icon: MessageCircle },
    {
      label: 'Bakım hatırlatmaları',
      value: user.maintenanceReminders ? 'Açık' : 'Kapalı',
      icon: Bell,
    },
  ];

  function startEditing() {
    setForm({
      name: user.name,
      phoneNumber: user.phoneNumber,
      email: user.email,
      city: user.city,
      preferredContact: user.preferredContact,
      maintenanceReminders: user.maintenanceReminders,
    });
    setIsEditing(true);
  }

  function handleFieldChange(event) {
    const { name, value, checked, type } = event.target;
    setForm((currentForm) => ({
      ...currentForm,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSave(form);
    setIsEditing(false);
  }

  return (
    <div id="profile" className="profile-page">
      <div className="profile-page-heading">
        <h1>Profilim</h1>
        <p>Kişisel bilgilerini ve Garajım tercihlerini buradan yönetebilirsin.</p>
      </div>

      <Card className="profile-hero-card">
        <div className="profile-hero">
          <Avatar className="profile-avatar">
            {user.avatarUrl && <AvatarImage src={user.avatarUrl} alt={user.name} />}
            <AvatarFallback>{user.initials}</AvatarFallback>
          </Avatar>
          <div className="profile-hero-copy">
            <span className="profile-eyebrow">GARAJIM ÜYESİ</span>
            <h2>{user.name}</h2>
            <p>Araç sahibi</p>
          </div>
          {!isEditing && (
            <Button type="button" className="profile-edit-button" onClick={startEditing}>
              <Pencil aria-hidden="true" />
              Bilgileri düzenle
            </Button>
          )}
        </div>
      </Card>

      <Card className="profile-information-card">
        <CardHeader className="profile-information-header">
          <div>
            <CardTitle>Profil bilgilerim</CardTitle>
            <CardDescription>
              İletişim bilgilerin ve garaj hesabına ait detaylar.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <form className="profile-edit-form" onSubmit={handleSubmit}>
              <label>
                Ad Soyad
                <input
                  name="name"
                  value={form.name}
                  onChange={handleFieldChange}
                  autoComplete="name"
                  required
                />
              </label>
              <label>
                Telefon numarası
                <input
                  name="phoneNumber"
                  type="tel"
                  value={form.phoneNumber}
                  onChange={handleFieldChange}
                  autoComplete="tel"
                  placeholder="05xx xxx xx xx"
                />
              </label>
              <label>
                E-posta adresi
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleFieldChange}
                  autoComplete="email"
                  placeholder="ornek@email.com"
                />
              </label>
              <label>
                Şehir
                <input
                  name="city"
                  value={form.city}
                  onChange={handleFieldChange}
                  autoComplete="address-level2"
                  placeholder="İstanbul"
                />
              </label>
              <label>
                Tercih edilen iletişim
                <select
                  name="preferredContact"
                  value={form.preferredContact}
                  onChange={handleFieldChange}
                >
                  <option>E-posta</option>
                  <option>Telefon</option>
                </select>
              </label>
              <label className="profile-reminder-option">
                <input
                  name="maintenanceReminders"
                  type="checkbox"
                  checked={form.maintenanceReminders}
                  onChange={handleFieldChange}
                />
                <span>
                  <strong>Bakım hatırlatmaları</strong>
                  <small>Aracının yaklaşan bakımlarını hatırlat.</small>
                </span>
              </label>
              <div className="profile-form-actions">
                <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                  Vazgeç
                </Button>
                <Button type="submit" className="profile-edit-button">
                  <Save aria-hidden="true" />
                  Değişiklikleri kaydet
                </Button>
              </div>
            </form>
          ) : (
            <div className="profile-information-grid">
              {profileItems.map(({ label, value, icon: Icon }) => (
                <div className="profile-information-item" key={label}>
                  <span className="profile-information-icon">
                    <Icon aria-hidden="true" />
                  </span>
                  <div>
                    <span className="profile-information-label">{label}</span>
                    <strong>{value}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default ProfilePage;
