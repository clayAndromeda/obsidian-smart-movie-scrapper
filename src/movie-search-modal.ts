import { App, Modal, SuggestModal, Notice, Setting } from "obsidian";
import { MovieSearchResult } from "./types";
import { searchMovies } from "./tmdb-api";

export class MovieSearchModal extends Modal {
	private query: string = "";
	private maxResults: number;
	private apiKey: string;
	private onSelect: (movie: MovieSearchResult) => void;

	constructor(app: App, maxResults: number, apiKey: string, onSelect: (movie: MovieSearchResult) => void) {
		super(app);
		this.maxResults = maxResults;
		this.apiKey = apiKey;
		this.onSelect = onSelect;
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.createEl("h3", { text: "映画を検索" });

		new Setting(contentEl)
			.setName("映画タイトル")
			.addText((text) => {
				text.setPlaceholder("例: 君の名は。/ Inception");
				text.inputEl.style.width = "100%";
				text.onChange((value) => {
					this.query = value;
				});
				// Enterでは検索せず、フォーム送信やModalの既定動作も抑止する
				text.inputEl.addEventListener("keydown", (e: KeyboardEvent) => {
					if (e.key === "Enter") {
						e.preventDefault();
					}
				});
				setTimeout(() => text.inputEl.focus(), 10);
			});

		new Setting(contentEl)
			.addButton((btn) => {
				btn.setButtonText("検索").setCta().onClick(() => this.performSearch());
			});
	}

	private async performSearch() {
		const query = this.query.trim();
		if (!query) {
			new Notice("検索キーワードを入力してください");
			return;
		}

		if (!this.apiKey) {
			new Notice("TMDB APIキーを設定してください");
			return;
		}

		new Notice("検索中...");
		try {
			const results = await searchMovies(query, this.apiKey, this.maxResults);
			this.close();

			if (results.length === 0) {
				new Notice("映画が見つかりませんでした");
				return;
			}

			new MovieSelectModal(this.app, results, this.onSelect).open();
		} catch (e) {
			new Notice(`検索エラー: ${e instanceof Error ? e.message : "不明なエラー"}`);
		}
	}

	onClose() {
		this.contentEl.empty();
	}
}

class MovieSelectModal extends SuggestModal<MovieSearchResult> {
	private movies: MovieSearchResult[];
	private onSelect: (movie: MovieSearchResult) => void;

	constructor(app: App, movies: MovieSearchResult[], onSelect: (movie: MovieSearchResult) => void) {
		super(app);
		this.movies = movies;
		this.onSelect = onSelect;
		this.setPlaceholder("映画を選択してください");
	}

	getSuggestions(query: string): MovieSearchResult[] {
		if (!query) return this.movies;
		const lower = query.toLowerCase();
		return this.movies.filter(
			(movie) =>
				movie.title.toLowerCase().includes(lower) ||
				movie.originalTitle.toLowerCase().includes(lower)
		);
	}

	renderSuggestion(movie: MovieSearchResult, el: HTMLElement) {
		const container = el.createDiv({ cls: "movie-scrapper-suggestion" });

		if (movie.posterUrl) {
			const img = container.createEl("img", {
				cls: "movie-scrapper-poster",
			});
			img.src = movie.posterUrl;
			img.alt = movie.title;
		}

		const textDiv = container.createDiv({ cls: "movie-scrapper-suggestion-text" });
		textDiv.createDiv({ cls: "movie-scrapper-suggestion-title", text: movie.title });
		const releaseYear = movie.releaseDate ? movie.releaseDate.slice(0, 4) : "";
		const meta = [releaseYear, movie.originalTitle].filter(Boolean).join(" · ");
		if (meta) {
			textDiv.createDiv({ cls: "movie-scrapper-suggestion-meta", text: meta });
		}
	}

	onChooseSuggestion(movie: MovieSearchResult) {
		this.onSelect(movie);
	}
}
