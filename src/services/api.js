
import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
});

// Request interceptor per aggiungere il token ad ogni richiesta
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response interceptor per gestire il refresh del token
api.interceptors.response.use(
  (response) => response, // Se la risposta è ok, non fare nulla
  async (error) => {
    const originalRequest = error.config;
    
    // Se l'errore è 401 e non è una richiesta di refresh token
    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true; // Marca la richiesta per evitare loop infiniti
      
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_URL}/token/refresh/`, {
            refresh: refreshToken,
          });
          
          const { access } = response.data;
          localStorage.setItem('accessToken', access);
          
          // Aggiorna l'header della richiesta originale e rieseguila
          originalRequest.headers.Authorization = `Bearer ${access}`;
          return api(originalRequest);

        } catch (refreshError) {
          console.error("Refresh token failed", refreshError);
          // Se il refresh fallisce, pulisci lo storage e reindirizza al login
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      }
    }
    
    // Per tutti gli altri errori, rigetta la promise
    return Promise.reject(error);
  }
);

export default api;
