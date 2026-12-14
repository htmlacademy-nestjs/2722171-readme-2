import type { StoredFile } from '@project/shared-types';

export abstract class FileRepository {
  public abstract save(file: StoredFile): Promise<StoredFile>;

  public abstract findById(id: string): Promise<StoredFile | null>;

  public abstract deleteById(id: string): Promise<boolean>;
}
