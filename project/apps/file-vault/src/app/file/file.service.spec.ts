import { NotFoundException } from '@nestjs/common';
import { FileService } from './file.service';
import { InMemoryFileRepository } from './repository/in-memory-file.repository';

describe('FileService', () => {
  let service: FileService;

  beforeEach(() => {
    service = new FileService(new InMemoryFileRepository());
  });

  it('stores and returns file metadata', async () => {
    const created = await service.create({
      originalName: 'avatar.png',
      fileName: 'generated-avatar.png',
      mimeType: 'image/png',
      size: 1024,
      path: '/uploads/generated-avatar.png',
    });

    await expect(service.getById(created.id)).resolves.toEqual(created);
  });

  it('deletes metadata and reports a missing resource afterwards', async () => {
    const created = await service.create({
      originalName: 'post.jpg',
      fileName: 'generated-post.jpg',
      mimeType: 'image/jpeg',
      size: 2048,
      path: '/uploads/generated-post.jpg',
    });

    await service.deleteById(created.id);

    await expect(service.getById(created.id)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('rejects deletion of unknown metadata', async () => {
    await expect(service.deleteById('missing')).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });
});
