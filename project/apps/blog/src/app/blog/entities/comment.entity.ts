import { Comment } from '@project/shared-types';

export class CommentEntity {
  constructor(private readonly state: Comment) {}

  toObject(): Comment {
    return { ...this.state };
  }
}
