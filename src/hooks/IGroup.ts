// groups/{groupId}: public, so the invite page can show it before joining
export interface GroupAmigoSecreto {
  name: string;
  ownerUid: string;
  date?: string;
  time?: string;
  where?: string;
  value?: string;
  createdAt: number;
  drawnAt?: number;
}

export interface Profile {
  size?: string;
  shoeSize?: string;
  like?: string;
  dontLike?: string;
}

// members/{groupId}/{uid}: readable by the group's members
export interface Member {
  uid: string;
  name: string;
  joinedAt: number;
  profile?: Profile;
}

// userGroups/{uid}/{groupId}: readable only by that user
export interface UserGroup {
  id: string;
  name: string;
  role: "owner" | "member";
  joinedAt: number;
}

export const PROFILE_FIELDS = ["size", "shoeSize", "like", "dontLike"] as const;
