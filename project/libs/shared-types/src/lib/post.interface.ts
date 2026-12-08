export enum PostType {
  Video = 'video',
  Text = 'text',
  Quote = 'quote',
  Photo = 'photo',
  Link = 'link',
}

export enum PostStatus {
  Published = 'published',
  Draft = 'draft',
}

export interface VideoPostContent {
  type: PostType.Video;
  title: string;
  videoUrl: string;
}

export interface TextPostContent {
  type: PostType.Text;
  title: string;
  announcement: string;
  text: string;
}

export interface QuotePostContent {
  type: PostType.Quote;
  quote: string;
  quoteAuthor: string;
}

export interface PhotoPostContent {
  type: PostType.Photo;
  photoUrl: string;
}

export interface LinkPostContent {
  type: PostType.Link;
  url: string;
  description?: string;
}

export type PostContent =
  | VideoPostContent
  | TextPostContent
  | QuotePostContent
  | PhotoPostContent
  | LinkPostContent;

export interface Post {
  id: string;
  authorId: string;
  originalAuthorId?: string;
  originalPostId?: string;
  isRepost: boolean;
  content: PostContent;
  tags: string[];
  status: PostStatus;
  createdAt: string;
  publishedAt: string;
  likeCount: number;
  commentCount: number;
}

export interface PostQuery {
  authorId?: string;
  type?: PostType;
  tag?: string;
  status?: PostStatus;
  search?: string;
  limit?: number;
  page?: number;
  sortBy?: 'publishedAt' | 'likeCount' | 'commentCount';
}
