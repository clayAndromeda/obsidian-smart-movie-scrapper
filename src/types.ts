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
	writers: string[];
	composers: string[];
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
date: "{{date}}"
title: "{{title}}"
originalTitle: "{{originalTitle}}"
releaseDate: "{{releaseDate}}"
releaseYear: {{releaseYear}}
runtime: {{runtime}}
genres: [{{genres}}]
director: "{{director}}"
writers: [{{writers}}]
composers: [{{composers}}]
cast: [{{cast}}]
---

# {{title}}

{{poster}}

#movies #moviesIn2026

## 作品情報
- **原題**: {{originalTitle}}
- **監督**: {{directorLink}}
- **脚本**: {{writerLinks}}
- **音楽**: {{composerLinks}}
- **出演**: {{castLinks}}
- **公開日**: {{releaseDate}}
- **上映時間**: {{runtime}}分
- **ジャンル**: {{genres}}
- **TMDB**: [リンク]({{tmdbUrl}})

## あらすじ
{{overview}}

## メモ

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
