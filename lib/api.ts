import { CreateUserParams, GetMenuParams, SignInParams } from "@/type";

const API_BASE = '/api';

async function request(url: string, options?: RequestInit) {
    const res = await fetch(`${API_BASE}${url}`, {
        credentials: 'include',
        ...options,
        headers: { 'Content-Type': 'application/json', ...options?.headers },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
}

export const createUser = async ({ email, password, name }: CreateUserParams) => {
    return request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, name }),
    });
};

export const signIn = async ({ email, password }: SignInParams) => {
    return request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
};

export const signOut = async () => {
    return request('/auth/logout', { method: 'POST' });
};

export const getCurrentUser = async () => {
    try {
        return await request('/auth/me');
    } catch {
        return null;
    }
};

export const getMenu = async ({ category, query }: GetMenuParams) => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (query) params.set('query', query);
    const qs = params.toString();
    return request(`/menu${qs ? `?${qs}` : ''}`);
};

export const getCategories = async () => {
    return request('/categories');
};
