import sanitizeHtml from 'sanitize-html';
import { articleIdFromUrl, isMediaPath, type CommentPart, type MediaBase } from './view-model';

export function escapeHtml(value: unknown): string {
	return String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

export function httpsUrl(value: unknown): string {
	if (typeof value != 'string' || !value.trim())
		return '';
	const url = URL.parse(value, 'https://www.ithome.com/');
	if (!url || url.username || url.password || (url.protocol != 'http:' && url.protocol != 'https:'))
		return '';
	url.protocol = 'https:';
	return url.href;
}

function cleanLink(tagName: string, attribs: Record<string, string>) {
	return { tagName, attribs: { ...attribs, href: httpsUrl(attribs.href) } };
}

export function mediaPath(value: unknown, base: MediaBase): string {
	const url = typeof value == 'string' ? URL.parse(value) : null;
	if (!url || url.protocol != 'https:' || url.origin + '/' != base || url.username || url.password)
		return '';
	const path = url.pathname.slice(1) + url.search;
	return isMediaPath(path, base) ? path : '';
}

function appendCommentText(parts: CommentPart[], text: string) {
	let start = 0;
	// 先取完整网址，再判断域名，避免把站外链接参数中的地址识别为独立链接。
	for (const match of text.matchAll(/(?<![\w+.-])https?:\/\/[^\s<>"'，。！？、；：（）【】《》“”‘’]+/gi)) {
		let end = match[0].length;
		while (end && '.,;!?)]'.includes(match[0][end - 1]))
			end--;
		const label = match[0].slice(0, end);
		const articleId = articleIdFromUrl(label);
		if (!articleId)
			continue;
		if (match.index > start)
			parts.push({ text: text.slice(start, match.index) });
		parts.push({ text: label, articleId });
		start = match.index + label.length;
	}
	if (start < text.length)
		parts.push({ text: text.slice(start) });
}

export function commentParts(elements: { content: string, link?: unknown }[]): CommentPart[] {
	const parts: CommentPart[] = [];
	for (const element of elements) {
		const link = typeof element.link == 'string' && element.link ? element.link : undefined;
		let href = link;
		let text = '';
		function flush() {
			if (!text)
				return;
			if (href === undefined)
				appendCommentText(parts, text);
			else // 站外链接和专题只保留原标签的文字。
				parts.push({ text, articleId: articleIdFromUrl(href) });
			text = '';
		}
		sanitizeHtml(element.content, {
			allowedTags: [],
			onOpenTag(tag, attrs) {
				if (tag == 'a') {
					flush();
					href = attrs.href ?? '';
				} else if (tag == 'br')
					text += '\n';
			},
			onCloseTag(tag) {
				if (tag == 'a') {
					flush();
					href = link;
				}
			},
			textFilter(escaped) {
				text += escaped.replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
				return '';
			}
		});
		flush();
	}
	return parts;
}

export function articleHtml(text: string, showImages: boolean, showVideo: boolean, hideAdTips: boolean) {
	const videos = new Map<string, string>();
	const embeds: string[] = [];
	function media(tagName: string, attribs: Record<string, string>) {
		if (tagName == 'img' ? !showImages : !showVideo)
			return { tagName: 'span', attribs: {}, text: tagName == 'source' ? '' : tagName == 'img' ? '#图片已屏蔽#' : '#视频已屏蔽#' };
		return { tagName, attribs: { ...attribs, src: httpsUrl(attribs.src), poster: showImages ? httpsUrl(attribs.poster) : '' } };
	}

	// 不保留远端 iframe，只根据已知的视频地址生成本地模板。
	function embed(_tag: string, attribs: Record<string, string>) {
		const url = URL.parse(httpsUrl(attribs.src));
		const bvid = url?.searchParams.get('bvid');
		const scid = url?.searchParams.get('scid');
		let html = '';
		if (url?.hostname == 'player.bilibili.com' && bvid && /^[a-z0-9]+$/i.test(bvid)) {
			html = `<div id="bili-${bvid}" align="center"><h4><a href="https://www.bilibili.com/video/${bvid}">哔哩哔哩视频：信息加载中</a></h4></div>`;
			videos.set(bvid, html);
		} else if (url?.hostname == 'v.miaopai.com' && scid && /^[\w~-]+$/.test(scid)) {
			html = `<div class="miaopai"><h4><a href="${escapeHtml(url.href)}">秒拍视频</a></h4>`
				+ (showVideo ? `<video controls poster="https://imgaliyuncdn.miaopai.com/stream/${scid}_m.jpg" src="https://gslb.miaopai.com/stream/${scid}.mp4"></video>` : '#视频已屏蔽#') + '</div>';
		}
		const index = embeds.push(html) - 1;
		return { tagName: 'span', attribs: { 'data-video': String(index) } };
	}

	const html = sanitizeHtml(text, {
		allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'video', 'source', 'audio'],
		allowedAttributes: {
			a: ['href', 'title'], img: ['src', 'alt', 'title'], video: ['src', 'poster', 'controls'],
			audio: ['src', 'controls'], source: ['src', 'type'], span: ['data-video'],
			td: ['colspan', 'rowspan'], th: ['colspan', 'rowspan']
		},
		allowedClasses: {
			a: ['ithome_super_player'], p: ['ad-tips', 'article-center'],
			div: ['tougao-user', 'product-card']
		},
		allowedSchemes: ['https'],
		allowProtocolRelative: false,
		nonTextTags: ['script', 'style', 'textarea', 'option', 'noscript', 'object', 'template', 'svg', 'math'],
		transformTags: {
			a: cleanLink, img: media, video: media, audio: media, source: media, iframe: embed,
			dir: () => ({ tagName: 'div', attribs: { class: 'product-card' } }),
			p(tagName, attribs) {
				// 图片和图注的居中标记转为本地样式，不保留原文的内联 CSS。
				if (attribs.align == 'center' || /(?:^|;)\s*text-align\s*:\s*center\s*(?:;|$)/i.test(attribs.style ?? ''))
					attribs.class = ((attribs.class ?? '') + ' article-center').trim();
				return { tagName, attribs };
			},
			span: () => ({ tagName: 'span', attribs: {} }) // 禁止原文提供视频占位符
		},
		exclusiveFilter(frame) {
			const classes = frame.attribs.class?.split(/\s+/);
			if (frame.tag == 'div' && classes?.includes('tougao-user'))
				return true;
			// AI 风险提示也使用 ad-tips，只隐藏广告声明。
			return hideAdTips && frame.tag == 'p' && classes?.includes('ad-tips') && frame.text.trimStart().startsWith('广告声明');
		}
	});
	return {
		html: html.replace(/<span data-video="(\d+)"><\/span>/g, (_, index) => embeds[Number(index)] ?? ''),
		videos
	};
}
