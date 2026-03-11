import { CreateUserParams, GetMenuParams, SignInParams } from "@/type";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE = Platform.OS === 'web' ? '/api' : 'https://food.rgbpos.com/api';
const isNative = Platform.OS !== 'web';

async function getStoredToken(): Promise<string | null> {
    if (!isNative) return null;
    try {
        return await AsyncStorage.getItem('auth_token');
    } catch {
        return null;
    }
}

async function storeToken(token: string | null) {
    if (!isNative) return;
    try {
        if (token) await AsyncStorage.setItem('auth_token', token);
        else await AsyncStorage.removeItem('auth_token');
    } catch {}
}

async function request(url: string, options?: RequestInit) {
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...options?.headers as Record<string, string>,
    };

    if (isNative) {
        const token = await getStoredToken();
        if (token) headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE}${url}`, {
        credentials: isNative ? 'omit' : 'include',
        ...options,
        headers,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
}

export const createUser = async ({ email, password, name }: CreateUserParams) => {
    const data = await request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password, name }),
    });
    if (data.token) await storeToken(data.token);
    return data;
};

export const signIn = async ({ email, password }: SignInParams) => {
    const data = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
    if (data.token) await storeToken(data.token);
    return data;
};

export const signOut = async () => {
    await storeToken(null);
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
