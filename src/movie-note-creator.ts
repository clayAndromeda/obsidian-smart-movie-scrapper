import { App, Notice, TFile, requestUrl, normalizePath } from "obsidian";
import { MovieInfo, SmartMovieScrapperSettings } from "./types";

function formatDate(): string {
	const now = new Date();
	const y = now.getFullYear();
	const m = String(now.getMonth() + 1).padStart(2, "0");
	const d = String(now.getDate()).padStart(2, "0");
	return `${y}-${m}-${d}`;
}

function replacePlaceholders(template: string, movie: MovieInfo, posterEmbed: string): string {
	const releaseYear = movie.releaseDate ? movie.releaseDate.slice(0, 4) : "";
	const replacements: Record<string, string> = {
		title: movie.title,
		originalTitle: movie.originalTitle,
		releaseDate: movie.releaseDate,
		releaseYear,
		runtime: String(movie.runtime),
		genres: movie.genres.join(", "),
		director: movie.director,
		directorLink: movie.director ? `[[${movie.director}]]` : "",
		writers: movie.writers.join(", "),
		writerLinks: movie.writers.map((name) => `[[${name}]]`).join(", "),
		composers: movie.composers.join(", "),
		composerLinks: movie.composers.map((name) => `[[${name}]]`).join(", "),
		cast: movie.cast.join(", "),
		castLinks: movie.cast.map((name) => `[[${name}]]`).join(", "),
		voteAverage: movie.voteAverage.toFixed(1),
		overview: movie.overview,
		tmdbId: String(movie.tmdbId),
		imdbId: movie.imdbId,
		posterUrl: movie.posterUrl,
		poster: posterEmbed,
		tmdbUrl: movie.tmdbUrl,
		date: formatDate(),
	};

	return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
		return replacements[key] ?? "";
	});
}

async function ensureFolder(app: App, folderPath: string): Promise<void> {
	const normalized = normalizePath(folderPath);
	if (normalized === "" || normalized === ".") return;
	const existing = app.vault.getAbstractFileByPath(normalized);
	if (!existing) {
		await app.vault.createFolder(normalized);
	}
}

async function downloadPoster(app: App, movie: MovieInfo, settings: SmartMovieScrapperSettings): Promise<string> {
	if (!movie.posterUrl || !settings.downloadPoster) return "";

	const safeName = movie.title.replace(/[\\/:*?"<>|]/g, "_");
	const fileName = `${safeName}.jpg`;
	const filePath = normalizePath(`${settings.posterFolder}/${fileName}`);

	await ensureFolder(app, settings.posterFolder);

	const existing = app.vault.getAbstractFileByPath(filePath);
	if (!existing) {
		const response = await requestUrl({ url: movie.posterUrl });
		await app.vault.createBinary(filePath, response.arrayBuffer);
	}

	return `![[${filePath}]]`;
}

export async function createMovieNote(app: App, movie: MovieInfo, settings: SmartMovieScrapperSettings): Promise<TFile> {
	let posterEmbed = "";
	try {
		posterEmbed = await downloadPoster(app, movie, settings);
	} catch (e) {
		new Notice(`ポスターのダウンロードに失敗しました: ${e instanceof Error ? e.message : "不明なエラー"}`);
	}

	const content = replacePlaceholders(settings.noteTemplate, movie, posterEmbed);

	const fileNameTemplate = settings.fileNameTemplate || "{{title}}";
	const fileName = replacePlaceholders(fileNameTemplate, movie, posterEmbed).replace(/[\\/:*?"<>|]/g, "_");
	const filePath = normalizePath(`${settings.noteFolder}/${fileName}.md`);

	await ensureFolder(app, settings.noteFolder);

	const existing = app.vault.getAbstractFileByPath(filePath);
	if (existing instanceof TFile) {
		new Notice(`ノートは既に存在します: ${filePath}`);
		return existing;
	}

	const file = await app.vault.create(filePath, content);
	new Notice(`ノートを作成しました: ${filePath}`);
	return file;
}
