import { PostStatus, PostType } from '../index';

describe('shared types', () => {
  it('defines every supported publication type', () => {
    expect(Object.values(PostType)).toEqual([
      'video',
      'text',
      'quote',
      'photo',
      'link',
    ]);
  });

  it('defines the two publication states from the specification', () => {
    expect(Object.values(PostStatus)).toEqual(['published', 'draft']);
  });
});
