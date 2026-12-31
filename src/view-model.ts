export interface VoteState {
	id: number;
	status: number;
	support: number;
	against: number;
}

export interface ArticleGrade extends VoteState {
	score: number;
}
