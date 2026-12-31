export interface VoteState {
	id: number;
	status: number;
	support: number;
	against: number;
}

export interface ArticleGrade extends VoteState {
	score: number;
}

export interface CommentPart {
	text: string;
	href?: string;
}

export interface CommentView {
	vote: VoteState;
	userId: number;
	nickname: string;
	isStaff: boolean;
	avatar?: string;
	level: number;
	city: string;
	devices: { name: string, color: string }[];
	aiHint: string;
	floor: string;
	reference: string;
	reply?: { floor: string, name: string };
	parts: CommentPart[];
	pictures: string[];
	blur?: 'item' | 'content';
	children: CommentView[];
}

export interface CommentSections {
	top: CommentView[];
	hot: CommentView[];
	comments: CommentView[];
	title: string;
}
