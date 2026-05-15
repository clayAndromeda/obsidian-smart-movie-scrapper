import { Plugin, Notice } from "obsidian";
import { SmartMovieScrapperSettings, DEFAULT_SETTINGS } from "./types";
import { SmartMovieScrapperSettingTab } from "./settings-tab";
import { MovieSearchModal } from "./movie-search-modal";
import { createMovieNote } from "./movie-note-creator";
import { getMovieDetails } from "./tmdb-api";

export default class SmartMovieScrapperPlugin extends Plugin {
	settings: SmartMovieScrapperSettings;

	async onload() {
		await this.loadSettings();

		this.addRibbonIcon("film", "Smart Movie Scrapper: 映画を検索", () => {
			this.openMovieSearch();
		});

		this.addCommand({
			id: "search-movie",
			name: "映画を検索してノートを作成",
			callback: () => {
				this.openMovieSearch();
			},
		});

		this.addSettingTab(new SmartMovieScrapperSettingTab(this.app, this));
	}

	private openMovieSearch() {
		new MovieSearchModal(this.app, this.settings.maxSearchResults, this.settings.tmdbApiKey, async (result) => {
			try {
				new Notice("詳細取得中...");
				const movie = await getMovieDetails(result.id, this.settings.tmdbApiKey);
				const file = await createMovieNote(this.app, movie, this.settings);
				if (this.settings.openAfterCreate) {
					await this.app.workspace.getLeaf().openFile(file);
				}
			} catch (e) {
				new Notice(`エラー: ${e instanceof Error ? e.message : "不明なエラー"}`);
			}
		}).open();
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
