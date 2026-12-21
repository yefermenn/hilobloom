export const API_BASE_URL = (import.meta.env.PUBLIC_API_URL || 'https://hiloimages.cuenta.dpdns.org').replace(/\/+$/, '');
export const TOKEN_STORAGE_KEY = 'hilobloom_admin_token';

export interface Category {
	id: number;
	nombre: string;
	slug: string;
	orden: number;
}

export interface ImagenProducto {
	id: string;
	thumb: string;
	medium: string;
	large: string;
	srcset: string;
	orden: number;
}

export type ProductImage = ImagenProducto;

export interface Product {
	id: string;
	nombre: string;
	descripcion: string;
	categoria: Pick<Category, 'nombre' | 'slug'>;
	imagen: ImagenProducto | null;
	imagenes: ImagenProducto[];
	activo: boolean;
	orden: number;
	creadoEn: string;
	actualizadoEn: string;
}

type ApiRecord = Record<string, unknown>;

export interface ProductInput {
	nombre: string;
	descripcion: string;
	categoria: string;
	activo: boolean;
	orden: number;
}

export interface LoginResponse {
	access_token: string;
	token_type: string;
	expires_in: string;
}

export class ApiError extends Error {
	constructor(
		message: string,
		public readonly status: number,
	) {
		super(message);
		this.name = 'ApiError';
	}
}

function decodeJwtPayload(token: string): { exp?: number } | null {
	const payload = token.split('.')[1];
	if (!payload) return null;

	try {
		const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
		const decoded = atob(normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '='));
		return JSON.parse(decoded) as { exp?: number };
	} catch {
		return null;
	}
}

export function isValidToken(token: string): boolean {
	const payload = decodeJwtPayload(token);
	return typeof payload?.exp === 'number' && payload.exp * 1000 > Date.now();
}

export function clearSession(reason?: 'expired' | 'unauthorized'): void {
	if (typeof window === 'undefined') return;
	window.localStorage.removeItem(TOKEN_STORAGE_KEY);
	if (reason) {
		window.sessionStorage.setItem('hilobloom_session_notice', 'Tu sesión terminó. Inicia sesión nuevamente para continuar.');
		window.dispatchEvent(new CustomEvent('hilobloom:session-ended', { detail: { reason } }));
	}
}

export function getToken(): string | null {
	if (typeof window === 'undefined') return null;
	const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
	if (!token) return null;
	if (!isValidToken(token)) {
		clearSession('expired');
		return null;
	}
	return token;
}

export function watchTokenExpiry(): () => void {
	if (typeof window === 'undefined') return () => undefined;
	const token = getToken();
	if (!token) return () => undefined;
	const payload = decodeJwtPayload(token);
	if (typeof payload?.exp !== 'number') return () => undefined;

	const expiresAt = payload.exp * 1000;
	let timeout = 0;
	const checkExpiry = () => {
		const remaining = expiresAt - Date.now();
		if (remaining <= 0) {
			getToken();
			return;
		}
		timeout = window.setTimeout(checkExpiry, Math.min(remaining, 2_147_000_000));
	};
	checkExpiry();
	return () => window.clearTimeout(timeout);
}

export function saveToken(token: string): void {
	if (!isValidToken(token)) throw new Error('El servidor devolvió un token inválido o vencido.');
	window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
	const headers = new Headers(init.headers);
	const token = getToken();
	if (token) headers.set('Authorization', `Bearer ${token}`);
	if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
		headers.set('Content-Type', 'application/json');
	}

	const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
	if (response.status === 401) {
		clearSession('unauthorized');
		throw new ApiError('Tu sesión ya no es válida. Inicia sesión nuevamente.', response.status);
	}
	if (!response.ok) {
		let message = `No se pudo completar la solicitud (${response.status}).`;
		try {
			const body = (await response.json()) as { message?: string; error?: string };
			message = body.message || body.error || message;
		} catch {
			// Keep the status-based message when the server does not return JSON.
		}
		throw new ApiError(message, response.status);
	}
	if (response.status === 204) return undefined as T;
	return (await response.json()) as T;
}

function asRecord(value: unknown, label: string): ApiRecord {
	if (!value || typeof value !== 'object' || Array.isArray(value)) {
		throw new Error(`La API devolvió un ${label} inválido.`);
	}
	return value as ApiRecord;
}

function absoluteImageUrl(value: unknown): string {
	if (typeof value !== 'string' || !value.trim()) return '';
	try {
		const apiBase = new URL(API_BASE_URL);
		const url = new URL(value.trim(), apiBase);
		if (url.hostname === apiBase.hostname) {
			url.protocol = apiBase.protocol;
		}
		return url.href;
	} catch {
		return '';
	}
}

function imageVariant(url: string, width: 400 | 800 | 1200): string {
	return url.replace(/-(400|800|1200)(?=\.webp(?:$|[?#]))/, `-${width}`);
}

function normalizeImage(value: unknown): ImagenProducto | null {
	if (typeof value === 'string') {
		const base = value.trim();
		if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(base)) return null;
		const root = `${API_BASE_URL}/uploads/products/${base}`;
		return {
			id: base,
			thumb: `${root}-400.webp`,
			medium: `${root}-800.webp`,
			large: `${root}-1200.webp`,
			srcset: `${root}-400.webp 400w, ${root}-800.webp 800w, ${root}-1200.webp 1200w`,
			orden: 0,
		};
	}

	if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
	const record = value as ApiRecord;
	const sourceUrls = [record.thumb, record.medium, record.large]
		.map(absoluteImageUrl)
		.filter(Boolean);
	const source = sourceUrls[0];
	if (!source) return null;

	const thumb = absoluteImageUrl(record.thumb) || imageVariant(source, 400);
	const medium = absoluteImageUrl(record.medium) || imageVariant(source, 800);
	const large = absoluteImageUrl(record.large) || imageVariant(source, 1200);
	const order = Number(record.orden);
	return {
		id: typeof record.id === 'string' ? record.id : '',
		thumb,
		medium,
		large,
		srcset: `${thumb} 400w, ${medium} 800w, ${large} 1200w`,
		orden: Number.isFinite(order) ? order : 0,
	};
}

export function normalizeProduct(value: unknown): Product {
	const record = asRecord(value, 'producto');
	const category = asRecord(record.categoria, 'categoría del producto');
	const gallery = Array.isArray(record.imagenes)
		? record.imagenes.map(normalizeImage).filter((image): image is ImagenProducto => image !== null)
		: [];
	const fallbackImage = normalizeImage(record.imagen);
	const images = gallery.length ? gallery : fallbackImage ? [fallbackImage] : [];
	const primaryImage = images[0] ?? null;

	if (typeof record.id !== 'string' || typeof record.nombre !== 'string') {
		throw new Error('La API devolvió un producto sin identificador o nombre válido.');
	}

	return {
		id: record.id,
		nombre: record.nombre,
		descripcion: typeof record.descripcion === 'string' ? record.descripcion : '',
		categoria: {
			nombre: typeof category.nombre === 'string' ? category.nombre : '',
			slug: typeof category.slug === 'string' ? category.slug : '',
		},
		imagenes: images,
		imagen: primaryImage,
		activo: record.activo === true,
		orden: Number.isFinite(Number(record.orden)) ? Number(record.orden) : 0,
		creadoEn: typeof record.creadoEn === 'string' ? record.creadoEn : '',
		actualizadoEn: typeof record.actualizadoEn === 'string' ? record.actualizadoEn : '',
	};
}

export function login(username: string, password: string): Promise<LoginResponse> {
	return request<LoginResponse>('/api/auth/login', {
		method: 'POST',
		body: JSON.stringify({ username, password }),
	});
}

export function getCategories(): Promise<Category[]> {
	return request<Category[]>('/api/categorias');
}

export function getProducts(category?: string): Promise<Product[]> {
	const query = category ? `?categoria=${encodeURIComponent(category)}` : '';
	return request<unknown>(`/api/productos${query}`, { cache: 'no-store' }).then((response) => {
		if (!Array.isArray(response)) throw new Error('La API devolvió un catálogo inválido.');
		return response.map(normalizeProduct);
	});
}

export async function createProduct(product: ProductInput): Promise<Product> {
	return normalizeProduct(await request<unknown>('/api/productos', {
		method: 'POST',
		body: JSON.stringify(product),
	}));
}

export async function updateProduct(id: string, patch: Partial<ProductInput>): Promise<Product> {
	return normalizeProduct(await request<unknown>(`/api/productos/${encodeURIComponent(id)}`, {
		method: 'PATCH',
		body: JSON.stringify(patch),
	}));
}

export function deleteProduct(id: string): Promise<{ id: string; eliminado: boolean }> {
	return request<{ id: string; eliminado: boolean }>(`/api/productos/${encodeURIComponent(id)}`, {
		method: 'DELETE',
	});
}

export async function subirImagenesProducto(id: string, files: File[]): Promise<Product> {
	if (files.length === 0) throw new Error('Selecciona al menos una imagen antes de subirla.');
	if (files.length > 10) throw new Error('Se permiten hasta 10 imágenes por carga.');
	const formData = new FormData();
	for (const file of files) formData.append('files', file);
	const product = normalizeProduct(await request<unknown>(`/api/productos/${encodeURIComponent(id)}/imagenes`, {
		method: 'POST',
		body: formData,
	}));
	if (product.imagenes.length < files.length) {
		throw new Error(
			'El servidor aceptó la carga, pero no devolvió las imágenes vinculadas al producto. Verifica la persistencia de la galería en el backend.',
		);
	}
	return product;
}

export function eliminarImagenProducto(productoId: string, imagenId: string): Promise<void> {
	return request<void>(`/api/productos/${encodeURIComponent(productoId)}/imagenes/${encodeURIComponent(imagenId)}`, {
		method: 'DELETE',
	});
}
