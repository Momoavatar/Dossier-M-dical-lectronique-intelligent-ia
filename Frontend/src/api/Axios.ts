import axios from "axios";
import UnInterceptedAxios from "./UnInterceptedAxios";

let showSnackbar: ((msg: string) => void) | null = null;
export const registerSnackbarHandler = (fn: typeof showSnackbar) => {
  showSnackbar = fn;
};

const api = axios.create({
  baseURL: "http://localhost:3000/api-med/v1",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

let isRefreshing = false;
let failedQueue: { resolve: (value?: any) => void; reject: (reason?: any) => void }[] = [];

const processQueue = (error: any) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise(function (resolve, reject) {
          failedQueue.push({ resolve, reject });
        })
          .then(() => {
            return api(originalRequest);
          })
          .catch(err => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        await UnInterceptedAxios.post('/auth/refresh');
        processQueue(null);
        return api(originalRequest);
      } catch (err) {
        processQueue(err);
        if (showSnackbar)
          showSnackbar("Session expirée. Veuillez vous reconnecter.");

        localStorage.removeItem('email');
        localStorage.removeItem('roleId');
        try {
          api.post('/auth/logout');
        } catch (logoutError) {
          console.error("Erreur lors du logout", logoutError);
        }
        setTimeout(() => {
          window.location.href = "/login";
        }, 4000);
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    if (error.response?.status === 403) {
      if (showSnackbar)
        showSnackbar(
          "Action non autorisée. Veuillez contacter un administrateur"
        );
    }
    if (error.response?.status === 429) {
      if (showSnackbar)
        showSnackbar(
          "Trop de requêtes. Veuillez patienter quelques minutes"
        )
    }
    if (error.code === "ERR_NETWORK") {
      if (showSnackbar)
        showSnackbar(
          "La connexion avec le serveur a ete perdu. Veuillez contacter un administrateur"
        );
    }
    return Promise.reject(error);
  }
);

export default api;
