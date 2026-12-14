import type { UserSubscription } from '@project/shared-types';

export abstract class SubscriptionRepository {
  abstract create(subscription: UserSubscription): Promise<boolean>;
  abstract delete(
    subscriberId: string,
    followedUserId: string,
  ): Promise<boolean>;
  abstract findBySubscriberId(
    subscriberId: string,
  ): Promise<UserSubscription[]>;
  abstract countByFollowedUserId(followedUserId: string): Promise<number>;
}

export class InMemorySubscriptionRepository implements SubscriptionRepository {
  private readonly subscriptions = new Map<string, UserSubscription>();

  async create(subscription: UserSubscription): Promise<boolean> {
    const key = this.getKey(
      subscription.subscriberId,
      subscription.followedUserId,
    );
    if (this.subscriptions.has(key)) {
      return false;
    }
    this.subscriptions.set(key, { ...subscription });
    return true;
  }

  async delete(subscriberId: string, followedUserId: string): Promise<boolean> {
    return this.subscriptions.delete(this.getKey(subscriberId, followedUserId));
  }

  async findBySubscriberId(subscriberId: string): Promise<UserSubscription[]> {
    return [...this.subscriptions.values()]
      .filter((item) => item.subscriberId === subscriberId)
      .map((item) => ({ ...item }));
  }

  async countByFollowedUserId(followedUserId: string): Promise<number> {
    return [...this.subscriptions.values()].filter(
      (item) => item.followedUserId === followedUserId,
    ).length;
  }

  private getKey(subscriberId: string, followedUserId: string): string {
    return `${subscriberId}:${followedUserId}`;
  }
}
