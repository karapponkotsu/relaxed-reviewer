import { PluginSettingTab, SettingDefinitionItem } from 'obsidian';
import RelaxedReviewerPlugin from '../../main';

export class MySettingTab extends PluginSettingTab {
	plugin: RelaxedReviewerPlugin;

	constructor(plugin: RelaxedReviewerPlugin) {
		super(plugin.app, plugin);
		this.plugin = plugin;
	}

	getSettingDefinitions(): SettingDefinitionItem[] {
		return [
			{
				name: 'Note title',
				desc: 'Show note title',
				control: {
					type: 'toggle',
					key: 'showTitle',
				},
			},
			{
				name: 'Flip note',
				desc: 'Flips question & answer',
				control: {
					type: 'toggle',
					key: 'flipNote',
				},
			},
			{
				name: 'Save session',
				desc: 'Save session starting date into the note opened within that session',
				control: {
					type: 'toggle',
					key: 'saveSession',
				},
			},
			{
				name: 'Max grade',
				desc: 'The highest grade value (0 to n)',
				control: {
					type: 'text',
					key: 'maxGrade',
				},
			},
			{
				name: 'Front Matter name',
				desc: 'The name to use for frontmatter grade and tags',
				control: {
					type: 'text',
					key: 'frontmatterName',
				},
			},
			{
				name: 'Default Dataview query',
				desc: 'Query to use when no query is provided',
				control: {
					type: 'text',
					key: 'defaultDataviewQuery',
				},
			},
		];
	}
}
