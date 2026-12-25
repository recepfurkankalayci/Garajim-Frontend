import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom'; 
import { useAuth } from '@/context/AuthContext';
import { DASHBOARD_ROUTES } from '@/constants/routes';
import './Login.css';

function Login() {
  const navigate = useNavigate();
  const { login, register, isAuthenticated } = useAuth()
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (isAuthenticated) {
    return <Navigate to={DASHBOARD_ROUTES.overview} replace />;
  }

  const handleModeToggle = () => {
    setIsRegistering((prev) => !prev);
    setError('');
    setSuccessMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setLoading(true);

    try {
      if (isRegistering) {
        const res = await register({
          name,
          email,
          telephone: phoneNumber,
          password,
        });

        setSuccessMessage(res.mesaj || 'Hesabınız oluşturuldu. Şimdi giriş yapabilirsiniz.');
        setIsRegistering(false);
        setName('');
        setPhoneNumber('');
        setPassword('');
        return;
      }

      await login({ email, password });
      navigate(DASHBOARD_ROUTES.overview, { replace: true }); 
    } catch (err) {
      if (!err.response) {
        setError('Sunucuya ulaşılamıyor. Backend çalışıyor mu kontrol edin.');
      } else {
        const backendError =
          err.response.data?.mesaj ||
          err.response.data?.message ||
          err.response.data?.error ||
          'İşlem sırasında bir hata oluştu.';
        setError(backendError);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card" aria-label="Garajım giriş">
        <div className="login-brand-panel">
          <div className="login-brand">
            <span className="login-brand-mark" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none">
                <path d="M8 27.5h32l-3.2-9.2a4 4 0 0 0-3.8-2.7H15a4 4 0 0 0-3.8 2.7L8 27.5Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
                <path d="M6.5 27.5h35v9h-35v-9Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
                <circle cx="14" cy="36.5" r="3.5" fill="currentColor" />
                <circle cx="34" cy="36.5" r="3.5" fill="currentColor" />
                <path d="M15 23h18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </span>
            <span>GARAJIM</span>
          </div>

          <div className="login-brand-copy">
            <span className="login-eyebrow">ARACINIZ İÇİN HER ŞEY</span>
            <h1>Yolculuğunuz<br />buradan başlar.</h1>
            <p>Aracınızın bakımını, servis işlemlerini ve ihtiyaçlarını tek bir yerden kolayca yönetin.</p>
          </div>
          <span className="login-panel-decoration" aria-hidden="true">G</span>
          <div className="login-brand-footer">
            <span className="login-status-dot" />
            <span>Aracınız emin ellerde</span>
          </div>
        </div>

        <div className="login-form-panel">
          <div className="login-form-content">
            <span className="login-form-eyebrow">
              {isRegistering ? 'GARAJIM’A KATILIN' : 'HESABINIZA ERİŞİN'}
            </span>
            <h2>{isRegistering ? 'Hesabınızı oluşturun' : 'Tekrar hoş geldiniz'}</h2>
            <p className="login-form-description">
              {isRegistering
                ? 'Garajım’a katılmak için bilgilerinizi girin.'
                : 'Devam etmek için giriş bilgilerinizi girin.'}
            </p>

            {error && (
              <p className="login-feedback login-feedback-error" role="alert">
                {error}
              </p>
            )}
            {successMessage && (
              <p className="login-feedback login-feedback-success" role="status">
                {successMessage}
              </p>
            )}

            <form className="login-form" onSubmit={handleSubmit}>
              {isRegistering && (
                <div className="login-field">
                  <label htmlFor="login-name">Ad soyad</label>
                  <input
                    id="login-name"
                    type="text"
                    placeholder="Adınız ve soyadınız"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              )}
              {isRegistering && (
                <div className="login-field">
                  <label htmlFor="login-phone">Telefon numarası</label>
                  <input
                    id="login-phone"
                    type="tel"
                    placeholder="05xx xxx xx xx"
                    autoComplete="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                  />
                </div>
              )}
              <div className="login-field">
                <label htmlFor="login-email">E-posta adresi</label>
                <input
                  id="login-email"
                  type="email"
                  placeholder="ornek@email.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="login-field">
                <label htmlFor="login-password">Şifre</label>
                <input
                  id="login-password"
                  type="password"
                  placeholder="Şifrenizi girin"
                  autoComplete={isRegistering ? 'new-password' : 'current-password'}
                  minLength={isRegistering ? 8 : undefined}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <button className="login-submit" type="submit" disabled={loading}>
                <span>
                  {loading
                    ? isRegistering
                      ? 'Kayıt yapılıyor...'
                      : 'Giriş yapılıyor...'
                    : isRegistering
                      ? 'Kayıt Ol'
                      : 'Giriş Yap'}
                </span>
                <span className="login-submit-arrow" aria-hidden="true">→</span>
              </button>
            </form>
            <p className="login-mode-toggle">
              {isRegistering ? 'Zaten hesabınız var mı?' : 'Henüz hesabınız yok mu?'}
              <button type="button" onClick={handleModeToggle}>
                {isRegistering ? 'Giriş Yap' : 'Kayıt Ol'}
              </button>
            </p>
            <p className="login-security-note">
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M10 2.5 4 5v4.4c0 4 2.5 6.8 6 8.1 3.5-1.3 6-4.1 6-8.1V5l-6-2.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="m7.5 9.8 1.7 1.7 3.5-3.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Bilgileriniz güvenli bağlantıyla korunur.
            </p>
          </div>
          <span className="login-copyright">© 2026 Garajım · Tüm hakları saklıdır</span>
        </div>
      </section>
    </main>
  );
}

export default Login;