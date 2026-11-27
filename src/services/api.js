import axios from "axios";

const resolveApiBaseUrl = () => {
    if (import.meta.env.VITE_API_URL) {
        return import.meta.env.VITE_API_URL;
    }
    if (typeof window !== "undefined") {
        return `${window.location.origin}/api`;
    }
    return "/api";
};

const api = axios.create({
    baseURL: resolveApiBaseUrl(),
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
});

// CSRF TOKEN MANAGEMENT (IN-MEMORY ONLY)

let csrfToken = null;
let csrfTokenPromise = null;

export const clearCsrfToken = () => {
    csrfToken = null;
    csrfTokenPromise = null;
};

// Fetch CSRF token from backend and store only in memory
export const getCsrfToken = async (forceRefresh = false) => {
    if (forceRefresh) {
        clearCsrfToken();
    }

    if (csrfToken) {
        return csrfToken;
    }

    if (!csrfTokenPromise) {
        csrfTokenPromise = api
            .get("/users/csrf-token")
            .then((response) => {
                const token = response.data?.csrfToken;
                if (!token) {
                    throw new Error("CSRF token missing from server response");
                }
                csrfToken = token;
                return csrfToken;
            })
            .catch((err) => {
                clearCsrfToken();
                throw err;
            })
            .finally(() => {
                csrfTokenPromise = null;
            });
    }

    return csrfTokenPromise;
};

// Eagerly prefetch CSRF token on startup
if (typeof window !== "undefined") {
    getCsrfToken().catch(() => {});
}

// SESSION MANAGEMENT

let hasActiveSession = false;

export const setSessionActive = (active) => {
    hasActiveSession = Boolean(active);
};

export const getSessionActive = () => hasActiveSession;

// REQUEST INTERCEPTOR

// Attach CSRF token to state-changing requests.
api.interceptors.request.use(
    async (config) => {
        const method = (config.method || "get").toLowerCase();
        const requiresCsrf = ["post", "put", "patch", "delete"].includes(method);

        if (requiresCsrf) {
            const token = await getCsrfToken();
            config.headers = config.headers || {};
            config.headers["x-csrf-token"] = token;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// RESPONSE INTERCEPTOR (CSRF RETRY & REFRESH TOKEN ROTATION)

const excludedRefreshUrls = [
    "/users/login",
    "/users/register",
    "/users/refresh",
    "/users/csrf-token",
    "/users/logout",
    "/users/logout-all",
];

const shouldSkipRefresh = (url = "") =>
    excludedRefreshUrls.some((endpoint) => url.includes(endpoint));

let refreshPromise = null;

const refreshAccessToken = async () => {
    if (!refreshPromise) {
        refreshPromise = api
            .post(
                "/users/refresh",
                {},
                {
                    _skipAuthRefresh: true,
                }
            )
            .then((response) => response.data)
            .finally(() => {
                refreshPromise = null;
            });
    }

    return refreshPromise;
};

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (!originalRequest) {
            return Promise.reject(error);
        }

        // Refresh expired/rotated CSRF token once on CSRF validation failure
        if (
            error.response?.status === 403 &&
            error.response?.data?.message === "CSRF validation failed" &&
            !originalRequest._csrfRetry
        ) {
            originalRequest._csrfRetry = true;
            try {
                const freshToken = await getCsrfToken(true);
                originalRequest.headers = originalRequest.headers || {};
                originalRequest.headers["x-csrf-token"] = freshToken;
                return api(originalRequest);
            } catch (csrfError) {
                return Promise.reject(csrfError);
            }
        }

        if (error.response?.status !== 401) {
            return Promise.reject(error);
        }

        if (
            originalRequest._retry ||
            originalRequest._skipAuthRefresh ||
            shouldSkipRefresh(originalRequest.url)
        ) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        try {
            await refreshAccessToken();
            return api(originalRequest);
        } catch (refreshError) {
            clearCsrfToken();

            if (hasActiveSession) {
                hasActiveSession = false;
                if (typeof window !== "undefined") {
                    window.dispatchEvent(new CustomEvent("auth:session-expired"));
                }
            }

            return Promise.reject(refreshError);
        }
    }
);

export default api;
