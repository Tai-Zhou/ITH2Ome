/// <reference lib="dom" />

import { AVATAR_BASE, COMMENT_IMAGE_BASE, articleIdFromUrl, isMediaPath, type ArticleGrade, type CommentSections, type CommentView, type VoteState } from './view-model';

declare function acquireVsCodeApi(): { postMessage(message: unknown): void };

const ITHOME_EMOJI = ["爱你", "爱心", "挨揍", "暗中观察", "白鸡", "抱拳", "比心", "闭嘴", "不好惹的鸡", "不是吧", "不咋行", "不正经滑稽", "擦鼻血", "菜刀", "菜花", "超大的么么哒", "差强人意", "吃瓜", "吃惊", "呲牙笑", "大边框", "戴口罩", "大哭", "打脸", "大拇指", "弹出式摄像头", "蛋糕", "打你脸", "大眼卖萌", "对眼滑稽", "二哈", "烦", "非常惊讶", "愤怒", "佛系", "感兴趣", "给点吗", "狗头", "狗头不敢相信", "狗头斜眼", "害羞", "好的", "好的呀", "哈欠", "哈士奇", "嘿哈", "黑脸", "黑脸流汗", "红花", "坏笑", "滑稽", "滑稽鸡", "黄花", "惊讶", "囧", "拒绝", "考拉呆住", "可爱", "可爱滑稽", "酷", "苦脸", "骷髅", "苦中作乐", "蓝花", "老哥稳", "蜡烛", "流鼻血", "刘海屏", "流汗", "流汗滑稽", "路", "绿帽子", "马", "猫", "迷惑", "南", "南倒了", "念经", "你看我有在笑啊", "柠檬精", "你说啥", "牛", "哦吼", "胖次滑稽", "喷", "喷鼻血", "啤酒", "铺路", "强颜欢笑", "恰柠檬", "潜水", "庆祝", "拳头", "让我康康", "如花", "色", "胜利", "什么鬼", "手掌", "衰", "双挖孔屏", "水滴屏", "睡觉", "太阳", "摊手", "舔狗", "偷看", "吐", "托脸", "秃头", "兔子", "挖槽屏", "委屈", "委屈哭", "微笑", "握手", "我挺好的", "五瓣花", "捂脸笑哭", "相机", "小恶魔", "小黄鸡", "小鸡", "笑哭", "小拇指", "行吧行吧", "熊猫", "嘘", "药丸", "一本正经", "阴险笑", "幽灵", "右挖孔屏", "原谅他", "晕", "再见", "赞", "炸弹", "炸弹狂", "这个好这个好", "真服了", "猪", "专业团队", "左挖孔屏", "之家", "水库", "六六六", "发抖", "感谢", "期待"]; // 之家表情包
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
		case 'showContent':
			send('showContent', { title: link.textContent, id: link.dataset.id });
			break;
		case 'voteArticle':
		case 'voteComment':
			vote(link.dataset);
			break;
		case 'retryContent':
			delete link.dataset.action;
			send('retryContent');
			break;
		case 'retryComments':
			commentsRoot?.replaceChildren(element('hr'), element('h2', '', '评论区加载中'));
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
			const id = articleIdFromUrl(link.href);
			if (!id)
				return;
			event.preventDefault();
			send('showContent', { title: link.textContent, id });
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

const commentsRoot = document.getElementById('comments');
const images = commentsRoot?.dataset.images;
const emojiNames = new Map(ITHOME_EMOJI.map((name, index) => [name, index]));

function appendText(parent: HTMLElement, text: string) {
	for (const token of text.split(/(\n|\[[^[\]\n]+\])/)) {
		if (!token)
			continue;
		if (token == '\n') {
			parent.append(element('br'));
			continue;
		}
		const emoji = token.startsWith('[') && token.endsWith(']') ? emojiNames.get(token.slice(1, -1)) : undefined;
		if (emoji === undefined)
			parent.append(token);
		else {
			const image = element('img', 'emoji');
			image.src = `${images}/ithomEmoji/${emoji}.svg`;
			image.alt = token;
			parent.append(image);
		}
	}
}

function commentBody(comment: CommentView) {
	const body = element('div', comment.blur == 'content' ? 'blur' : '');
	if (comment.reply)
		body.append(`回复 ${comment.reply.floor} `, element('strong', '', comment.reply.name), '：');
	for (const part of comment.parts) {
		if (typeof part?.text != 'string')
			continue;
		if (typeof part.articleId == 'string' && /^\d+$/.test(part.articleId)) {
			const link = element('a');
			link.dataset.action = 'showContent';
			link.dataset.id = part.articleId;
			appendText(link, part.text);
			body.append(link);
		} else
			appendText(body, part.text);
	}
	if (comment.picturePaths.length) {
		const pictures = element('div', 'pictures');
		for (const path of comment.picturePaths) {
			if (isMediaPath(path, COMMENT_IMAGE_BASE)) {
				const picture = element('img', 'comment');
				picture.src = COMMENT_IMAGE_BASE + path;
				pictures.append(picture);
			} else
				pictures.append('#图片已屏蔽#');
		}
		body.append(pictures);
	}
	return body;
}

function commentItem(comment: CommentView, prefix: string) {
	const item = element('li', 'comment-item');
	const wrapper = element('div', comment.blur == 'item' ? 'blur' : '');
	if (comment.avatarPath !== undefined) {
		const avatar = element('img', 'avatar');
		const fallback = `${images}/noavatar.png`;
		if (isMediaPath(comment.avatarPath, AVATAR_BASE)) {
			avatar.dataset.fallback = fallback;
			avatar.src = AVATAR_BASE + comment.avatarPath;
		} else
			avatar.src = fallback;
		wrapper.append(avatar);
	}

	const info = element('div', 'comment-info');
	const name = element('strong', comment.isStaff ? 'nickname staff' : 'nickname', comment.nickname);
	name.title = `软媒通行证数字ID：${comment.userId}`;
	const meta = element('sup', '', `Lv.${comment.level}｜${comment.city ?? ''}`);
	for (const device of comment.devices) {
		const tail = element('span', '', device.name);
		if (/^#[\da-f]{6}$/i.test(device.color))
			tail.style.color = device.color;
		meta.append('｜', tail);
	}
	if (comment.aiHint)
		meta.append('｜' + comment.aiHint);
	info.append(name, ' ', meta, element('div', 'floor', comment.floor));
	info.append(comment.reference ? element('blockquote', '', comment.reference) : element('br'), commentBody(comment));

	const actions = element('div');
	if (prefix != 'hot-')
		actions.append(element('span', 'reply-count', `回复(${comment.children.length})`));
	const votes = element('span');
	votes.id = `vote-${prefix}${comment.vote.id}`;
	renderCommentVote(votes, comment.vote);
	actions.append(votes);
	info.append(actions);
	wrapper.append(info);
	item.append(wrapper);

	// 回复列表与模糊包裹层同级，避免黑名单影响其他人的回复。
	if (comment.children.length) {
		const replies = element('ul');
		replies.append(commentItems(comment.children, prefix));
		item.append(replies);
	}
	return item;
}

function commentItems(comments: CommentView[], prefix: string) {
	const items = document.createDocumentFragment();
	for (const comment of comments) {
		if (!validVote(comment?.vote) || !Array.isArray(comment.children) || !Array.isArray(comment.parts)
			|| !Array.isArray(comment.devices) || !Array.isArray(comment.picturePaths))
			continue;
		items.append(commentItem(comment, prefix));
	}
	return items;
}

function showComments(sections: CommentSections, done: boolean) {
	if (!commentsRoot || !Array.isArray(sections?.top) || !Array.isArray(sections.hot) || !Array.isArray(sections.comments))
		return;
	const content = document.createDocumentFragment();
	function section(title: string, comments: CommentView[], prefix: string) {
		if (!comments.length)
			return;
		const list = element('ul');
		list.append(commentItems(comments, prefix));
		if (!prefix && !done) {
			const more = element('li');
			more.id = 'commentmore';
			const link = element('a', '', '加载更多评论 ...');
			link.dataset.action = 'moreComments';
			more.append(link);
			list.append(more);
		}
		content.append(element('hr'), element('h2', '', title), list);
	}
	section('置顶评论', sections.top, 'top-');
	section('热门评论', sections.hot, 'hot-');
	section(sections.title, sections.comments, '');
	if (!content.childElementCount)
		content.append(element('hr'), element('h2', '', '暂无评论'));
	commentsRoot.replaceChildren(content);
	autoLoadComments();
}

function showCommentsError() {
	const title = element('h2', '', '评论加载失败，');
	const retry = element('a', '', '点击重试');
	retry.dataset.action = 'retryComments';
	title.append(retry);
	commentsRoot?.replaceChildren(element('hr'), title);
}

window.addEventListener('message', event => {
	const message = event.data;
	if (message?.session !== session)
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
		case 'showComments':
			showComments(message.sections, message.done);
			break;
		case 'appendComments':
			if (more && link && Array.isArray(message.comments)) {
				more.before(commentItems(message.comments, ''));
				delete link.dataset.loading;
				link.textContent = '加载更多评论 ...';
				autoLoadComments();
			}
			break;
		case 'commentsDone':
			more?.remove();
			break;
		case 'commentsError':
			if (message.initial) {
				showCommentsError();
				break;
			}
			if (link) {
				delete link.dataset.loading;
				link.textContent = '加载失败，点击重试';
			}
			break;
	}
});

window.addEventListener('scroll', autoLoadComments);
if (document.getElementById('grade'))
	send('ready');
