import { App, Component, MarkdownRenderer, TFile, setIcon } from 'obsidian';
import { CentralView } from '../views/CentralView';
import NoteParser from '../utils/NoteParser';
import { VIEW_TYPE_CENTRAL } from '../views/CentralView';
import FileInfo from '../utils/FileInfo';
import RelaxedReviewerPlugin from '../main';

export default class NoteViewer {
	private plugin: RelaxedReviewerPlugin;
	private app: App;
	private component: Component | null = null;
	private fileInfo: FileInfo;

	constructor(
		plugin: RelaxedReviewerPlugin,
		private getSessionId: () => string | null,
		private onNextNote: () => void,
		private onPreviousNote: () => void,
	) {
		this.plugin = plugin;
		this.app = plugin.app;
		this.fileInfo = new FileInfo(this.plugin);
	}

	async openNote(path: string, noteNumber: number, totalNotes: number) {
		// Clean up the previous rendering.
		this.component?.unload();
		this.component = null;

		await this.plugin.activateCentralView();

		const view = this.getCentralView();
		if (view) {
			const contentEl = view.contentEl;
			contentEl.empty();

			const file = this.app.vault.getFileByPath(path);

			if (!file) return;

			/*const sessionId = this.getSessionId();

			if (sessionId !== null && this.plugin.settings.saveSession) {
				await this.fileInfo.setSessionId(file, sessionId);
			}*/

			const lastModified = file.stat.mtime;
			const daysAgo = Math.floor(
				(Date.now() - lastModified) / (1000 * 60 * 60 * 24),
			);

			if (this.plugin.settings.showTitle) {
				this.updateTitle(file);
			}

			const content = await this.app.vault.read(file);
			const note = NoteParser.parse(content);

			contentEl.addClass('markdown-preview-view');

			const frontsideContainer = contentEl.createDiv();
			frontsideContainer.dataset.sourcePath = file.path;

			const separatorContainer1 = contentEl.createEl('hr', {
				cls: 'reviewer-divider',
			});
			separatorContainer1.style.display = 'none';

			const backsideContainer = contentEl.createDiv();
			backsideContainer.dataset.sourcePath = file.path;

			const separatorContainer2 = contentEl.createEl('hr', {
				cls: 'reviewer-divider',
			});
			separatorContainer2.style.display = 'none';

			const extrasideContainer = contentEl.createDiv();
			extrasideContainer.dataset.sourcePath = file.path;

			if (note.backside !== null && note.backside !== '') {
				if (this.plugin.settings.flipNote) {
					frontsideContainer.style.display = 'none';
				} else {
					backsideContainer.style.display = 'none';
				}
			}

			if (note.extraside !== null && note.extraside !== '') {
				extrasideContainer.style.display = 'none';
			}

			this.component = new Component();
			this.component.load();

			await MarkdownRenderer.render(
				this.app,
				note.frontside,
				frontsideContainer,
				file.path,
				this.component,
			);

			if (note.backside !== null) {
				await MarkdownRenderer.render(
					this.app,
					note.backside,
					backsideContainer,
					file.path,
					this.component,
				);
			}

			if (note.extraside !== null) {
				await MarkdownRenderer.render(
					this.app,
					note.extraside,
					extrasideContainer,
					file.path,
					this.component,
				);
			}

			const buttonsContainer = contentEl.createDiv({
				cls: 'reviewer-buttons',
			});

			const previousButton = buttonsContainer.createEl('button', {
				text: 'Previous',
			});

			previousButton.addEventListener('click', () => {
				void (async () => {
					await this.saveSessionId(file);
					this.onPreviousNote();
				})();
			});

			const gradeButtonsContainer = buttonsContainer.createDiv({
				cls: 'reviewer-grade-buttons',
			});

			if (note.backside !== null && note.backside !== '') {
				const button = buttonsContainer.createEl('button', {
					text: 'Show Answer',
				});

				button.addEventListener('click', () => {
					frontsideContainer.style.display = 'block';
					separatorContainer1.style.display = 'block';
					backsideContainer.style.display = 'block';
					separatorContainer2.style.display = 'block';
					extrasideContainer.style.display = 'block';
					button.remove();

					this.createGradeButtons(file, gradeButtonsContainer);
				});
			}

			if (note.backside === null || note.backside === '') {
				this.createGradeButtons(file, gradeButtonsContainer);
			}

			const nextButton = buttonsContainer.createEl('button', {
				text: 'Next',
			});

			nextButton.addEventListener('click', () => {
				void (async () => {
					await this.saveSessionId(file);
					this.onNextNote();
				})();
			});

			const editButton = buttonsContainer.createEl('button', {
				text: 'Edit',
			});

			editButton.addEventListener('click', () => {
				void this.app.workspace.getLeaf(true).openFile(file);
			});

			const markButton = buttonsContainer.createEl('button');
			setIcon(markButton, 'star');

			const isMarked = this.fileInfo.hasTag(
				file,
				this.plugin.settings.frontmatterName + '/marked',
			);

			markButton.toggleClass('is-marked', isMarked);

			markButton.addEventListener('click', () => {
				void this.fileInfo.toggleTag(
					file,
					this.plugin.settings.frontmatterName + '/marked',
				);
				markButton.toggleClass('is-marked', !markButton.hasClass('is-marked'));
			});

			const suspendButton = buttonsContainer.createEl('button');
			setIcon(suspendButton, 'pause-circle');

			const isSuspended = this.fileInfo.hasTag(
				file,
				this.plugin.settings.frontmatterName + '/suspended',
			);

			suspendButton.toggleClass('is-suspended', isSuspended);

			suspendButton.addEventListener('click', () => {
				void this.fileInfo.toggleTag(
					file,
					this.plugin.settings.frontmatterName + '/suspended',
				);
				suspendButton.toggleClass(
					'is-suspended',
					!suspendButton.hasClass('is-suspended'),
				);
			});

			contentEl.createDiv({
				cls: 'note-info',
				text: `${noteNumber}/${totalNotes} | Last modified ${daysAgo} days ago ${this.plugin.settings.flipNote ? '| REVERSED' : ''}`,
			});
		}
	}

	private async saveSessionId(file: TFile) {
		const sessionId = this.getSessionId();

		if (sessionId !== null && this.plugin.settings.saveSession) {
			await this.fileInfo.setSessionId(file, sessionId);
		}
	}

	private updateTitle(file: TFile) {
		const view = this.getCentralView();
		if (view) {
			const container = view.containerEl;

			const leafTitle = container.querySelector('.view-header-title');

			if (leafTitle) {
				leafTitle.textContent = file.basename;
			}

			const tabTitle = document.querySelector(
				`.workspace-tab-header[data-type="${VIEW_TYPE_CENTRAL}"] .workspace-tab-header-inner-title`,
			);

			if (tabTitle) {
				tabTitle.textContent = file.basename;
			}
		}
	}

	private createGradeButtons(file: TFile, container: HTMLElement) {
		const grade = this.fileInfo.getGrade(file);

		const buttonsContainer = container;

		let maxGrade =
			this.plugin.settings.maxGrade.trim() === ''
				? NaN
				: Number(this.plugin.settings.maxGrade);

		if (!Number.isInteger(maxGrade)) {
			maxGrade = 7;
		}

		for (let i = 0; i <= maxGrade; i++) {
			const button = buttonsContainer.createEl('button', {
				text: String(i),
			});

			if (i === grade) {
				button.addClass('mod-cta');
			}

			button.addEventListener('click', () => {
				void this.fileInfo.setGrade(file, i).then(async () => {
					await this.saveSessionId(file);

					buttonsContainer.querySelectorAll('button').forEach((btn) => {
						btn.removeClass('mod-cta');
					});

					button.addClass('mod-cta');

					this.onNextNote();
				});
			});
		}
	}

	getCentralView(): CentralView | null {
		const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_CENTRAL);
		return leaves[0]?.view instanceof CentralView ? leaves[0].view : null;
	}
}
