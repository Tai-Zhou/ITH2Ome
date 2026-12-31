/// <reference lib="dom" />

import type { ArticleGrade, VoteState } from './view-model';

declare function acquireVsCodeApi(): { postMessage(message: unknown): void };

const vscode = acquireVsCodeApi();
const session = Number(document.body.dataset.session);
const clickZoom = document.body.dataset.clickZoom == 'true';

function send(command: string, args: Record<string, unknown> = {}) {
	vscode.postMessage({ command, session, ...args });
}

function loadMoreComments() {
	const more = document.querySelector<HTMLAnchorElement>('#commentmore a');
	if (!more || more.dataset.loading)
		return;
	more.dataset.loading = '1';
	more.textContent = '评论加载中 ...';
	send('moreComments');
}

function autoLoadComments() {
	const more = document.getElementById('commentmore');
	if (more && more.getBoundingClientRect().top <= window.innerHeight + 200)
		loadMoreComments();
}

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') {
	const node = document.createElement(tag);
	if (className)
		node.className = className;
	if (text)
		node.textContent = text;
	return node;
}

function validVote(state: VoteState) {
	return Number.isSafeInteger(state?.id) && state.id > 0 && Number.isSafeInteger(state.status)
		&& Number.isSafeInteger(state.support) && state.support >= 0
		&& Number.isSafeInteger(state.against) && state.against >= 0;
}

function voteLink(action: 'voteArticle' | 'voteComment', state: VoteState, isSupport: boolean) {
	const article = action == 'voteArticle';
	const positive = state.status == (article ? 2 : 1);
	const negative = state.status == (article ? 0 : 2);
	const selected = isSupport ? positive : negative;
	const label = article ? (isSupport ? '有价值' : '无价值') : (isSupport ? '支持' : '反对');
	const count = isSupport ? state.support : state.against;
	const link = element('a', (selected ? 'voted ' : '') + (isSupport ? 'support' : 'against'),
		article && !positive && !negative ? label : `${label}(${count})`);
	const grade = article ? (isSupport ? 2 : 0) : (isSupport ? 1 : 2);
	Object.assign(link.dataset, {
		action, id: state.id, grade, support: state.support, against: state.against,
		voted: selected ? 'yes' : positive || negative ? 'other' : 'no'
	});
	return link;
}

function renderGrade(grade: ArticleGrade) {
	const target = document.getElementById('grade');
	if (!target || !validVote(grade) || !Number.isFinite(grade.score))
		return;
	const summary = element('p');
	const total = `${grade.support + grade.against} 人打分`;
	if (grade.status == 2 || grade.status == 0)
		summary.append('文章价值：', element('strong', '', String(grade.score)), ' 分， ' + total);
	else
		summary.textContent = '打分后显示文章质量得分，当前 ' + total;
	target.replaceChildren(summary, voteLink('voteArticle', grade, true), voteLink('voteArticle', grade, false));
}

function renderCommentVote(target: HTMLElement, vote: VoteState) {
	target.replaceChildren(voteLink('voteComment', vote, true), voteLink('voteComment', vote, false));
}

function vote(data: DOMStringMap) {
	if (data.voted == 'other') {
		send('voteConflict');
		return;
	}
	const article = data.action == 'voteArticle';
	const cancel = data.voted == 'yes';
	send(article ? 'voteArticle' : 'voteComment', {
		id: Number(data.id),
		type: article ? (cancel ? 'cancel' : 'create') : (cancel ? 'cancelvote' : 'vote'),
		grade: Number(data.grade),
		support: Number(data.support),
		against: Number(data.against)
	});
}

document.addEventListener('click', event => {
	if (!(event.target instanceof Element))
		return;
	const link = event.target.closest('a');
	if (!link) {
		if (clickZoom && event.target.matches('img:not(.avatar,.emoji,.video-avatar)'))
			event.target.classList.toggle(event.target.classList.contains('comment') ? 'img-comment-zoom' : 'img-zoom');
		return;
	}
	switch (link.dataset.action) {
		case 'voteArticle':
		case 'voteComment':
			vote(link.dataset);
			break;
		case 'retryContent':
			delete link.dataset.action;
			send('retryContent');
			break;
		case 'retryComments':
			send('retryComments');
			break;
		case 'moreComments':
			loadMoreComments();
			break;
		case 'scrollTop':
			window.scrollTo({ top: 0, behavior: 'smooth' });
			break;
		default: {
			// 仅在插件内打开之家文章，专题及其他链接交给浏览器。
			if (link.origin != 'https://www.ithome.com')
				return;
			const article = link.pathname.match(/^\/(\d+)\/(\d+)\/(\d+)\.htm$/);
			if (!article)
				return;
			event.preventDefault();
			send('showContent', { title: link.textContent, id: String(Number(article.slice(1).join(''))) });
		}
	}
});

function replaceAvatar(image: HTMLImageElement) {
	if (image.dataset.fallback) {
		image.src = image.dataset.fallback;
		delete image.dataset.fallback;
	}
}

document.addEventListener('error', event => {
	if (event.target instanceof HTMLImageElement)
		replaceAvatar(event.target);
}, true);

function formatComments() {
	for (const target of document.querySelectorAll<HTMLElement>('[data-vote]')) {
		const { vote, status, support, against } = target.dataset;
		renderCommentVote(target, { id: Number(vote), status: Number(status), support: Number(support), against: Number(against) });
		delete target.dataset.vote;
	}
	for (const image of document.querySelectorAll<HTMLImageElement>('img[data-fallback]'))
		if (image.complete && !image.naturalWidth)
			replaceAvatar(image);
	for (const tail of document.querySelectorAll<HTMLElement>('[data-color]')) {
		tail.style.color = tail.dataset.color!;
		delete tail.dataset.color;
	}
}

window.addEventListener('message', event => {
	const message = event.data;
	if (message?.session !== session)
		return;
	if (message.command == 'appendComments' && typeof message.text != 'string')
		return;
	const more = document.getElementById('commentmore');
	const link = more?.querySelector('a');
	switch (message.command) {
		case 'refreshGrade':
			renderGrade(message.grade);
			break;
		case 'refreshVote':
			if (!validVote(message.vote))
				return;
			for (const prefix of ['top-', 'hot-', '']) {
				const target = document.getElementById('vote-' + prefix + message.vote.id);
				if (target)
					renderCommentVote(target, message.vote);
			}
			break;
		case 'appendComments':
			if (more && link) {
				more.insertAdjacentHTML('beforebegin', message.text);
				formatComments();
				delete link.dataset.loading;
				link.textContent = '加载更多评论 ...';
				autoLoadComments();
			}
			break;
		case 'commentsDone':
			more?.remove();
			break;
		case 'commentsError':
			if (link) {
				delete link.dataset.loading;
				link.textContent = '加载失败，点击重试';
			}
			break;
	}
});

formatComments();
autoLoadComments();
window.addEventListener('scroll', autoLoadComments);
if (document.getElementById('grade'))
	send('ready');
