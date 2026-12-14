export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  avatarUrl?: string;
  createdAt: string;
}

export type PublicUser = Omit<User, 'passwordHash'> & {
  postCount?: number;
  subscriberCount?: number;
};

export interface UserSubscription {
  subscriberId: string;
  followedUserId: string;
  createdAt: string;
}
