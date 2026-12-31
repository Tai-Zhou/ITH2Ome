/// <reference lib="dom" />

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

function vote(data: DOMStringMap) {
	const article = data.action == 'voteArticle';
	const id = Number(data.id);
	const grade = Number(data.grade);
	if (id < 0 || (!article && grade == 0)) {
		send('voteConflict');
		return;
	}
	const cancel = grade < 0;
	send(article ? 'voteArticle' : 'voteComment', {
		id,
		type: article ? (cancel ? 'cancel' : 'create') : (cancel ? 'cancelvote' : 'vote'),
		grade: cancel ? (article ? grade + 3 : -grade) : grade,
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
	if (['refreshGrade', 'refreshVote', 'appendComments'].includes(message.command) && typeof message.text != 'string')
		return;
	const more = document.getElementById('commentmore');
	const link = more?.querySelector('a');
	switch (message.command) {
		case 'refreshGrade': {
			const grade = document.getElementById('grade');
			if (grade)
				grade.innerHTML = message.text;
			break;
		}
		case 'refreshVote':
			if (!Number.isSafeInteger(message.id))
				return;
			for (const prefix of ['top-', 'hot-', '']) {
				const target = document.getElementById('vote-' + prefix + message.id);
				if (target)
					target.innerHTML = message.text;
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
