export interface MySettings {
	showTitle: boolean;
	flipNote: boolean;
	saveSession: boolean;
	maxGrade: string;
	frontmatterName: string;
	defaultDataviewQuery: string;
	currentSessionId: string | null;
}

export const DEFAULT_MYSETTINGS: MySettings = {
	showTitle: true,
	flipNote: false,
	saveSession: true,
	maxGrade: '7',
	frontmatterName: 'relaxed_reviewer',
	defaultDataviewQuery: 'LIST',
	currentSessionId: null,
};
