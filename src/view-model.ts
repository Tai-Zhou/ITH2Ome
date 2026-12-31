export interface VoteState {
	id: number;
	status: number;
	support: number;
	against: number;
}

export interface ArticleGrade extends VoteState {
	score: number;
}

// 正文和评论共用文章地址规则，专题等链接由各自的调用方处理。
export function articleIdFromUrl(href: string): string | undefined {
	const url = URL.parse(href);
	if (!url || url.protocol != 'https:' || url.username || url.password || url.port)
		return;
	const match = url.hostname == 'www.ithome.com' ? url.pathname.match(/^\/(\d+)\/(\d{3})\/(\d{3})\.htm$/)
		: url.hostname == 'm.ithome.com' ? url.pathname.match(/^\/html\/(\d+)\.htm$/) : null;
	if (!match)
		return;
	const id = Number(match.slice(1).join(''));
	return Number.isSafeInteger(id) && id > 0 ? String(id) : undefined;
}

export const AVATAR_BASE = 'https://avatar.ithome.com/';
export const COMMENT_IMAGE_BASE = 'https://img.ithome.com/';
export type MediaBase = typeof AVATAR_BASE | typeof COMMENT_IMAGE_BASE;

// 消息只传站内资源路径，Webview 使用固定来源拼接地址。
export function isMediaPath(path: unknown, base: MediaBase): path is string {
	return typeof path == 'string' && /^[^/?#\\]/.test(path) && !path.includes('#')
		&& URL.parse(path, base)?.href === base + path;
}

export interface CommentPart {
	text: string;
	articleId?: string;
}

export interface CommentView {
	vote: VoteState;
	userId: number;
	nickname: string;
	isStaff: boolean;
	avatarPath?: string;
	level: number;
	city: string;
	devices: { name: string, color: string }[];
	aiHint: string;
	floor: string;
	reference: string;
	reply?: { floor: string, name: string };
	parts: CommentPart[];
	picturePaths: string[];
	blur?: 'item' | 'content';
	children: CommentView[];
}

export interface CommentSections {
	top: CommentView[];
	hot: CommentView[];
	comments: CommentView[];
	title: string;
}
