const getApiBase = () => {
	if (typeof window === "undefined") return "/api/data";
	const host = window.location.hostname;
	const isLocal = host === "localhost" || host === "127.0.0.1";
	// In development, backend runs on http://localhost:4000
	if (isLocal && process.env.NODE_ENV === "development") {
		return "http://localhost:4000/api/data";
	}
	// In production (or when served statically), use relative API path
	return "/api/data";
};

const API_BASE = getApiBase();

const server = {
	// returns the stored string value (same shape as localStorage.getItem)
	getItem: async (key: string): Promise<string | null> => {
		try {
			const res = await fetch(`${API_BASE}/${encodeURIComponent(key)}`);
			if (res.status === 404) return null;
			if (!res.ok) throw new Error(`getItem failed: ${res.status}`);
			const payload = await res.json();
			// server returns { key, value }
			return typeof payload.value === "string"
				? payload.value
				: JSON.stringify(payload.value);
		} catch (e) {
			console.error(
				"server.getItem error",
				e instanceof Error ? e.message : e
			);
			return null;
		}
	},

	// stores a string value (like localStorage.setItem)
	setItem: async (key: string, value: string): Promise<void> => {
		try {
			await fetch(API_BASE, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ key, value }),
			});
		} catch (e) {
			console.error(
				"server.setItem error",
				e instanceof Error ? e.message : e
			);
			throw e;
		}
	},

	// removes a key
	removeItem: async (key: string): Promise<void> => {
		try {
			await fetch(`${API_BASE}/${encodeURIComponent(key)}`, {
				method: "DELETE",
			});
		} catch (e) {
			console.error(
				"server.removeItem error",
				e instanceof Error ? e.message : e
			);
			throw e;
		}
	},
};

export default server;
