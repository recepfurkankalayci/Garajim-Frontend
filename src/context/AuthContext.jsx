import {createContext, useState, useContext} from 'react';
import {login as loginService,
    register as registerService,
    logout as logoutService,
    getStoredUser,
} from '../services/authService';

const AuthContext = createContext(null);

function loadInitialAuth() {
    const token = localStorage.getItem('token');
    if(!token){
        return {token:null,user:null};
    }

    try{
        const user = getStoredUser();
        return {token,user};
    }catch{
        logoutService();
        return{token:null,user:null};
    }
};

export function AuthProvider({children}){
    const [auth, setAuth] = useState(loadInitialAuth);

    async function login(credentials) {
    const data = await loginService(credentials);
    setAuth({
      token: data?.token ?? localStorage.getItem('token'),
      user: data?.kullanici ?? null,
    });
    return data;
  }

  async function register(userData) {
    return await registerService(userData);
  }

  function logout(){
    logoutService();
    setAuth({token:null, user:null})
  }

  function updateUser(updatedFields) {
    setAuth((prev) => {
        if(!prev.user) return prev;
        const nextUser = {...prev.user, ...updatedFields};
        localStorage.setItem('user',JSON.stringify(nextUser));
        return {...prev,user:nextUser};
    });
  }

  const value = {
    user: auth.user,
    token: auth.token,
    isAuthenticated: Boolean(auth.token && auth.user),
    login,
    register,
    logout,
    updateUser,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(){
    const context = useContext(AuthContext);
    if(!context){
        throw new Error('useAuth yalnızca AuthProvider içinde kullanılabilir.');
    }
    return context;
}




