import { Injectable } from '@nestjs/common';
import { Post, PostContent, PostQuery, PostType } from '@project/shared-types';
import { PostEntity, PostUpdate } from '../entities/post.entity';
import { PostRepository } from './post.repository';

@Injectable()
export class InMemoryPostRepository implements PostRepository {
  private readonly posts = new Map<string, PostEntity>();

  async create(post: Post): Promise<Post> {
    const entity = new PostEntity(post);
    this.posts.set(post.id, entity);
    return entity.toObject();
  }

  async findById(id: string): Promise<Post | null> {
    return this.posts.get(id)?.toObject() ?? null;
  }

  async findRepost(
    authorId: string,
    originalPostId: string,
  ): Promise<Post | null> {
    return (
      [...this.posts.values()]
        .map((post) => post.toObject())
        .find(
          (post) =>
            post.isRepost &&
            post.authorId === authorId &&
            post.originalPostId === originalPostId,
        ) ?? null
    );
  }

  async findMany(query: PostQuery): Promise<Post[]> {
    const search = query.search?.trim().toLowerCase();
    const normalizedTag = query.tag?.trim().toLowerCase();

    let posts = [...this.posts.values()]
      .map((post) => post.toObject())
      .filter((post) => !query.authorId || post.authorId === query.authorId)
      .filter((post) => !query.type || post.content.type === query.type)
      .filter((post) => !query.status || post.status === query.status)
      .filter((post) => !normalizedTag || post.tags.includes(normalizedTag))
      .filter((post) => {
        if (!search) {
          return true;
        }
        return this.getSearchableTitle(post.content)
          .toLowerCase()
          .includes(search);
      });

    const sortBy = query.sortBy ?? 'publishedAt';
    posts = posts.sort((left, right) => {
      if (sortBy === 'publishedAt') {
        return right.publishedAt.localeCompare(left.publishedAt);
      }
      return right[sortBy] - left[sortBy];
    });

    const maximum = search ? 20 : 25;
    const limit = Math.min(
      maximum,
      Math.max(1, Number(query.limit) || maximum),
    );
    const page = Math.max(1, Number(query.page) || 1);
    const offset = (page - 1) * limit;
    return posts.slice(offset, offset + limit);
  }

  async count(query: PostQuery): Promise<number> {
    const search = query.search?.trim().toLowerCase();
    const normalizedTag = query.tag?.trim().toLowerCase();
    return [...this.posts.values()]
      .map((post) => post.toObject())
      .filter((post) => !query.authorId || post.authorId === query.authorId)
      .filter((post) => !query.type || post.content.type === query.type)
      .filter((post) => !query.status || post.status === query.status)
      .filter((post) => !normalizedTag || post.tags.includes(normalizedTag))
      .filter(
        (post) =>
          !search ||
          this.getSearchableTitle(post.content).toLowerCase().includes(search),
      ).length;
  }

  async update(id: string, update: PostUpdate): Promise<Post | null> {
    const entity = this.posts.get(id);
    if (!entity) {
      return null;
    }
    entity.update(update);
    return entity.toObject();
  }

  async delete(id: string): Promise<boolean> {
    return this.posts.delete(id);
  }

  async setCommentCount(id: string, count: number): Promise<Post | null> {
    const entity = this.posts.get(id);
    if (!entity) {
      return null;
    }
    entity.setCommentCount(count);
    return entity.toObject();
  }

  async setLikeCount(id: string, count: number): Promise<Post | null> {
    const entity = this.posts.get(id);
    if (!entity) {
      return null;
    }
    entity.setLikeCount(count);
    return entity.toObject();
  }

  private getSearchableTitle(content: PostContent): string {
    if (content.type === PostType.Video || content.type === PostType.Text) {
      return content.title;
    }
    return '';
  }
}
