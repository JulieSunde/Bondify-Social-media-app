export const API_BASE = "https://v2.api.noroff.dev";
export const API_AUTH = "/auth";
export const API_REGISTER = "/register";
export const API_LOGIN = "/login";
export const API_KEY_URL = "/create-api-key";

export function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

export function load(key) {
    const item = localStorage.getItem(key);

    if (!item) return null;

    try {
        return JSON.parse(item);
    } catch {
        return item;
    }
}

async function readResponse(response) {
    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const message =
            data?.errors?.[0]?.message ||
            data?.message ||
            `Request failed (${response.status})`;

        throw new Error(message);
    }

    return data;
}

export async function getPosts() {
    const token = load("token");
    const apiKey = load("apiKey");

    if (!token || !apiKey) {
        throw new Error("Missing authentication token or API key.");
    }

    const response = await fetch(`${API_BASE}/social/posts`, {
        headers: {
            Authorization: `Bearer ${token}`,
            "X-Noroff-API-Key": apiKey,
        },
    });

    return readResponse(response);
}

export async function getAPIKey() {
    const existingKey = load("apiKey");

    if (existingKey) return existingKey;

    const token = load("token");

    if (!token) {
        throw new Error("Token is missing.");
    }

    const response = await fetch(
        `${API_BASE}${API_AUTH}${API_KEY_URL}`,
        {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }
    );

    const result = await readResponse(response);
    const apiKey = result.data?.key;

    if (!apiKey) {
        throw new Error("API key was not returned.");
    }

    save("apiKey", apiKey);

    return apiKey;
}

export async function register(
    name,
    email,
    password,
    bio = "",
    avatarUrl = "",
    avatarAlt = "",
    bannerUrl = "",
    bannerAlt = "",
    venueManager = false
) {
    const payload = {
        name,
        email,
        password,
    };

    if (bio) payload.bio = bio;

    if (avatarUrl) {
        payload.avatar = {
            url: avatarUrl,
            alt: avatarAlt,
        };
    }

    if (bannerUrl) {
        payload.banner = {
            url: bannerUrl,
            alt: bannerAlt,
        };
    }

    if (venueManager) {
        payload.venueManager = true;
    }

    const response = await fetch(
        `${API_BASE}${API_AUTH}${API_REGISTER}`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
        }
    );

    return readResponse(response);
}

export async function login(email, password) {
    const response = await fetch(
        `${API_BASE}${API_AUTH}${API_LOGIN}`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ email, password }),
        }
    );

    const result = await readResponse(response);
    const loginData = result.data;

    if (!loginData?.accessToken) {
        throw new Error("Login response did not contain an access token.");
    }

    const accessToken = loginData.accessToken;
    const profile = loginData;

    save("token", accessToken);
    save("profile", profile);

    const apiKey = await getAPIKey();

    return {
        accessToken,
        apiKey,
        profile,
    };
}
