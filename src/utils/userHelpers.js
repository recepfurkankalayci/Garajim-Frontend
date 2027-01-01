import { getStoredUser } from '../services/authService';
export function buildUserProfile(rawUser) {
  const storedUser = rawUser || getStoredUser() || {};
  const name =
    typeof storedUser.name === 'string' && storedUser.name.trim()
      ? storedUser.name.trim()
      : 'Kullanıcı';
  const nameParts = name.split(/\s+/);
  const initials =
    nameParts.length > 1
      ? `${nameParts[0][0]}${nameParts[nameParts.length - 1][0]}`
      : nameParts[0].slice(0, 2);

  return {
    name,
    firstName: nameParts[0],
    initials: initials.toLocaleUpperCase('tr-TR'),
    avatarUrl:
      typeof storedUser.avatarUrl === 'string' && storedUser.avatarUrl.trim()
        ? storedUser.avatarUrl
        : null,
    phoneNumber: storedUser.telephone || storedUser.phoneNumber || '',
    email: typeof storedUser.email === 'string' ? storedUser.email : '',
    city: typeof storedUser.city === 'string' ? storedUser.city : '',
    preferredContact:
      typeof storedUser.preferredContact === 'string'
        ? storedUser.preferredContact
        : 'E-posta',
    maintenanceReminders:
      typeof storedUser.maintenanceReminders === 'boolean'
        ? storedUser.maintenanceReminders
        : true,
  };
}