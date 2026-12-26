export interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  author: string;
}

export interface ReviewFormValues {
  rating: number;
  comment: string;
}

export interface ReviewSummary {
  summary: string;
}
