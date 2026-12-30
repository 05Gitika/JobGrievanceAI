// Central place for talking to the backend.
// Automatically attaches the JWT token to every request.
export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function apiFetch(path, options = {}) {
    const { auth = true, headers: extraHeaders, ...fetchOptions } = options;

    const token = localStorage.getItem("token");

    const headers = {
        "Content-Type": "application/json",
        ...(extraHeaders || {})
    };

    // Send the token unless this is a login/register call
    if (auth && token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${path}`, {
        ...fetchOptions,
        headers
    });

    let data = null;
    try {
        data = await response.json();
    } catch {
        // response had no JSON body
    }

    // Token missing, invalid or expired -> clear it and go to login
    if (response.status === 401 && auth && token) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
    }

    if (!response.ok) {
        throw new Error(data?.error || "Something went wrong. Please try again.");
    }

    return data;
}