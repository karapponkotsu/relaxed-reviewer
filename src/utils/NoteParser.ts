export type ParsedNote = {
	frontside: string;
	backside: string | null;
	extraside: string | null;
};

export default class NoteParser {
	static parse(content: string): ParsedNote {
		const parts = content.split(/%%\?\?%%/);

		return {
			frontside: parts[0] ?? '',
			backside: parts.length > 1 ? (parts[1] ?? '') : null,
			extraside: parts.length > 2 ? parts.slice(2).join('%%??%%') : null,
		};
	}
}
