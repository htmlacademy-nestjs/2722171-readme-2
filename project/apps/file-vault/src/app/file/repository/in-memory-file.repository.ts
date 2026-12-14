import { Injectable } from '@nestjs/common';
import type { StoredFile } from '@project/shared-types';
import { FileRepository } from './file.repository';

@Injectable()
export class InMemoryFileRepository implements FileRepository {
  private readonly files = new Map<string, StoredFile>();

  public async save(file: StoredFile): Promise<StoredFile> {
    const storedFile = structuredClone(file);
    this.files.set(storedFile.id, storedFile);
    return structuredClone(storedFile);
  }

  public async findById(id: string): Promise<StoredFile | null> {
    const file = this.files.get(id);
    return file ? structuredClone(file) : null;
  }

  public async deleteById(id: string): Promise<boolean> {
    return this.files.delete(id);
  }
}
