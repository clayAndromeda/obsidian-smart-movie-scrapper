import { requestUrl } from "obsidian";
import { MovieSearchResult, MovieInfo } from "./types";

const API_BASE = "https://api.themoviedb.org/3";
const POSTER_BASE = "https://image.tmdb.org/t/p/w500";

interface TmdbSearchMovie {
	id: number;
	title: string;
	original_title: string;
	release_date: string;
	poster_path: string | null;
	overview: string;
}

interface TmdbMovieDetail {
	id: number;
	title: string;
	original_title: string;
	release_date: string;
	poster_path: string | null;
	overview: string;
	runtime: number | null;
	genres: Array<{ id: number; name: string }>;
	imdb_id: string | null;
	vote_average: number;
	credits: {
		crew: Array<{ id: number; name: string; job: string }>;
		cast: Array<{ id: number; name: string; order: number }>;
	};
}

function parseApiError(e: unknown): { status?: number; message: string } {
	const status = (e as { status?: number }).status;
	const responseText = (e as { responseText?: string }).responseText;
	let detail = "";
	if (status) {
		detail += `HTTP ${status}`;
	}
	if (responseText) {
		try {
			const body = JSON.parse(responseText);
			const apiMessage = body?.status_message;
			if (apiMessage) {
				detail += `: ${apiMessage}`;
			}
		} catch {
			if (responseText.length <= 200) {
				detail += `: ${responseText}`;
			}
		}
	}
	return { status, message: detail || (e instanceof Error ? e.message : "APIリクエスト失敗") };
}

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

async function requestWithRetry(url: string): Promise<unknown> {
	const MAX_RETRIES = 2;
	let lastError: { status?: number; message: string } | undefined;

	for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
		try {
			const response = await requestUrl({ url });
			return response.json;
		} catch (e: unknown) {
			lastError = parseApiError(e);

			if (lastError.status === 429 && attempt < MAX_RETRIES) {
				const waitMs = 1000 * Math.pow(2, attempt); // 1s, 2s
				await sleep(waitMs);
				continue;
			}

			break;
		}
	}

	throw new Error(lastError?.message || "APIリクエスト失敗");
}

export async function searchMovies(query: string, apiKey: string, maxResults: number): Promise<MovieSearchResult[]> {
	const url = `${API_BASE}/search/movie?api_key=${encodeURIComponent(apiKey)}&query=${encodeURIComponent(query)}&language=ja-JP&include_adult=false`;

	const data = await requestWithRetry(url) as { results?: TmdbSearchMovie[] };

	if (!data.results || data.results.length === 0) {
		return [];
	}

	return data.results.slice(0, maxResults).map((movie) => ({
		id: movie.id,
		title: movie.title || movie.original_title || "Unknown Title",
		originalTitle: movie.original_title || "",
		releaseDate: movie.release_date || "",
		posterUrl: movie.poster_path ? `${POSTER_BASE}${movie.poster_path}` : "",
		overview: movie.overview || "",
	}));
}

export async function getMovieDetails(id: number, apiKey: string): Promise<MovieInfo> {
	const url = `${API_BASE}/movie/${id}?api_key=${encodeURIComponent(apiKey)}&language=ja-JP&append_to_response=credits`;

	const movie = await requestWithRetry(url) as TmdbMovieDetail;

	const director = movie.credits.crew.find((c) => c.job === "Director")?.name || "";
	const cast = movie.credits.cast.slice(0, 10).map((c) => c.name);
	const genres = movie.genres.map((g) => g.name);

	return {
		id: movie.id,
		title: movie.title || movie.original_title || "Unknown Title",
		originalTitle: movie.original_title || "",
		releaseDate: movie.release_date || "",
		posterUrl: movie.poster_path ? `${POSTER_BASE}${movie.poster_path}` : "",
		overview: movie.overview || "",
		runtime: movie.runtime || 0,
		genres,
		director,
		cast,
		voteAverage: movie.vote_average,
		tmdbId: movie.id,
		imdbId: movie.imdb_id || "",
		tmdbUrl: `https://www.themoviedb.org/movie/${movie.id}`,
	};
}
