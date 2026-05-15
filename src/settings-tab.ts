import { App, PluginSettingTab, Setting } from "obsidian";
import type SmartMovieScrapperPlugin from "./main";
import { DEFAULT_NOTE_TEMPLATE } from "./types";

export class SmartMovieScrapperSettingTab extends PluginSettingTab {
	plugin: SmartMovieScrapperPlugin;

	constructor(app: App, plugin: SmartMovieScrapperPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName("TMDB APIキー")
			.setDesc("https://www.themoviedb.org/settings/api でAPIキーを取得してください。映画検索に必須です。")
			.addText((text) =>
				text
					.setPlaceholder("例: a1b2c3d4e5f6...")
					.setValue(this.plugin.settings.tmdbApiKey)
					.onChange(async (value) => {
						this.plugin.settings.tmdbApiKey = value.trim();
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("ノート保存フォルダ")
			.setDesc("映画ノートを保存するフォルダ")
			.addText((text) =>
				text.setValue(this.plugin.settings.noteFolder).onChange(async (value) => {
					this.plugin.settings.noteFolder = value;
					await this.plugin.saveSettings();
				})
			);

		new Setting(containerEl)
			.setName("ファイル名テンプレート")
			.setDesc("ファイル名のテンプレート (例: {{title}}, {{releaseYear}} - {{title}})")
			.addText((text) =>
				text.setValue(this.plugin.settings.fileNameTemplate).onChange(async (value) => {
					this.plugin.settings.fileNameTemplate = value;
					await this.plugin.saveSettings();
				})
			);

		new Setting(containerEl)
			.setName("ポスターをダウンロード")
			.setDesc("映画のポスター画像をVault内にダウンロードする")
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.downloadPoster).onChange(async (value) => {
					this.plugin.settings.downloadPoster = value;
					await this.plugin.saveSettings();
				})
			);

		new Setting(containerEl)
			.setName("ポスター保存フォルダ")
			.setDesc("ポスター画像を保存するフォルダ")
			.addText((text) =>
				text.setValue(this.plugin.settings.posterFolder).onChange(async (value) => {
					this.plugin.settings.posterFolder = value;
					await this.plugin.saveSettings();
				})
			);

		new Setting(containerEl)
			.setName("作成後にノートを開く")
			.setDesc("ノート作成後に自動で開く")
			.addToggle((toggle) =>
				toggle.setValue(this.plugin.settings.openAfterCreate).onChange(async (value) => {
					this.plugin.settings.openAfterCreate = value;
					await this.plugin.saveSettings();
				})
			);

		new Setting(containerEl)
			.setName("最大検索結果数")
			.setDesc("TMDBから取得する最大件数 (1〜20)")
			.addSlider((slider) =>
				slider
					.setLimits(1, 20, 1)
					.setValue(this.plugin.settings.maxSearchResults)
					.setDynamicTooltip()
					.onChange(async (value) => {
						this.plugin.settings.maxSearchResults = value;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName("ノートテンプレート")
			.setDesc("映画ノートのテンプレート ({{placeholder}} で置換)")
			.addTextArea((text) => {
				text.inputEl.style.width = "100%";
				text.inputEl.style.height = "300px";
				text.inputEl.style.fontFamily = "monospace";
				text.setValue(this.plugin.settings.noteTemplate).onChange(async (value) => {
					this.plugin.settings.noteTemplate = value;
					await this.plugin.saveSettings();
				});
			});

		new Setting(containerEl)
			.addButton((btn) =>
				btn.setButtonText("テンプレートをリセット").onClick(async () => {
					this.plugin.settings.noteTemplate = DEFAULT_NOTE_TEMPLATE;
					await this.plugin.saveSettings();
					this.display();
				})
			);
	}
}
