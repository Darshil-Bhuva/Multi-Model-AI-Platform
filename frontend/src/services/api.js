import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5005/api',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // ← send cookies cross-origin (port 3000 → port 5005)
});

// Interceptor to attach auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to handle global 401s (Token Expiry)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If the error is 401 and the message is "TokenExpired", try to refresh
    if (error.response && error.response.status === 401 && error.response.data.message === "TokenExpired" && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        console.log("🔄 Access token expired. Attempting silent refresh...");

        // We use direct axios here to avoid infinite loops if this call fails
        const { data } = await axios.post(
          `${process.env.REACT_APP_API_URL || 'http://localhost:5005/api'}/auth/refresh-token`,
          {},
          { withCredentials: true }
        );

        const newToken = data.token;
        localStorage.setItem('token', newToken);

        // Update the header for the original request and retry it
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        console.log("✅ Token refreshed successfully. Retrying request...");
        return api(originalRequest);
      } catch (refreshError) {
        console.error("❌ Refresh token failed or expired. Logging out...");
        localStorage.removeItem('token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
