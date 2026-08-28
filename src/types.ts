export interface MovieSearchResult {
	id: number;
	title: string;
	originalTitle: string;
	releaseDate: string;
	posterUrl: string;
	overview: string;
}

export interface MovieInfo extends MovieSearchResult {
	runtime: number;
	genres: string[];
	director: string;
	cast: string[];
	voteAverage: number;
	tmdbId: number;
	imdbId: string;
	tmdbUrl: string;
}

export interface SmartMovieScrapperSettings {
	tmdbApiKey: string;
	noteFolder: string;
	fileNameTemplate: string;
	noteTemplate: string;
	downloadPoster: boolean;
	posterFolder: string;
	openAfterCreate: boolean;
	maxSearchResults: number;
}

export const DEFAULT_NOTE_TEMPLATE = `---
title: "{{title}}"
originalTitle: "{{originalTitle}}"
releaseDate: "{{releaseDate}}"
releaseYear: {{releaseYear}}
runtime: {{runtime}}
genres: [{{genres}}]
director: "{{director}}"
cast: [{{castYamlLinks}}]
voteAverage: {{voteAverage}}
tmdbId: {{tmdbId}}
imdbId: "{{imdbId}}"
status: unwatched
rating:
date: "{{date}}"
---

# {{title}}

{{poster}}

## 作品情報
- **原題**: {{originalTitle}}
- **監督**: {{director}}
- **出演**: {{castLinks}}
- **公開日**: {{releaseDate}}
- **上映時間**: {{runtime}}分
- **ジャンル**: {{genres}}
- **TMDB**: [リンク]({{tmdbUrl}})

## あらすじ
{{overview}}

## メモ


## 感想

`;

export const DEFAULT_SETTINGS: SmartMovieScrapperSettings = {
	tmdbApiKey: "",
	noteFolder: "Movies",
	fileNameTemplate: "{{title}}",
	noteTemplate: DEFAULT_NOTE_TEMPLATE,
	downloadPoster: true,
	posterFolder: "Movies/posters",
	openAfterCreate: true,
	maxSearchResults: 10,
};
