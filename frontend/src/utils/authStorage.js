const AUTH_KEYS = ['token', 'name', 'userId'];

export const getAuthItem = (key) => {
  return sessionStorage.getItem(key) || localStorage.getItem(key);
};

export const saveAuthSession = ({ token, name, userId }) => {
  const values = { token, name, userId };

  AUTH_KEYS.forEach((key) => {
    localStorage.removeItem(key);
    if (values[key]) {
      sessionStorage.setItem(key, values[key]);
    }
  });

  window.dispatchEvent(new Event('auth:changed'));
};

export const clearAuthSession = () => {
  AUTH_KEYS.forEach((key) => {
    sessionStorage.removeItem(key);
    localStorage.removeItem(key);
  });

  window.dispatchEvent(new Event('auth:changed'));
};

export const getToken = () => getAuthItem('token');
export const getUserId = () => getAuthItem('userId');
export const getUserName = () => getAuthItem('name');
