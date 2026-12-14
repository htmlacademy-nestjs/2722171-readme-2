import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { UserEntity } from '../domain/user.entity';
import { UserModel } from '../schemas/user.schema';
import { UserRepository } from './user.repository';

@Injectable()
export class MongoUserRepository implements UserRepository {
  constructor(
    @InjectModel(UserModel.name)
    private readonly userModel: Model<UserModel>,
  ) {}

  async findByEmail(email: string): Promise<UserEntity | null> {
    const user = await this.userModel.findOne({ email }).lean().exec();

    return user ? UserEntity.restore(user) : null;
  }

  async findById(id: string): Promise<UserEntity | null> {
    const user = await this.userModel.findOne({ id }).lean().exec();

    return user ? UserEntity.restore(user) : null;
  }

  async save(user: UserEntity): Promise<void> {
    const persistedUser = user.toPersistence();
    await this.userModel
      .updateOne(
        { id: persistedUser.id },
        { $set: persistedUser },
        { upsert: true },
      )
      .exec();
  }
}
