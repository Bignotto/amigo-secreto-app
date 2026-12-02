import { useEffect, useState } from "react";
import { database } from "../services/firebase";
import { ref, onValue, set } from "firebase/database";
import { GroupAmigoSecreto } from "./IGroup";
import { Friend } from "./IFriend";

export function useGroup(groupId: string) {
  const [group, setGroup] = useState<GroupAmigoSecreto>(
    {} as GroupAmigoSecreto
  );
  const [friends, setFriends] = useState<Friend[]>([]);
  const [result, setResult] = useState<Friend[]>([]);

  useEffect(() => {
    if (groupId === "AAAAAA") return () => {};

    const groupRef = ref(database, `groups/${groupId}`);

    // onValue's unsubscribe only removes this listener; off(groupRef) would
    // also remove other components' listeners on the same group
    return onValue(groupRef, (group) => {
      const databaseGroup: GroupAmigoSecreto = group.val();

      setGroup(databaseGroup || { name: "Not Found" });
      setFriends(databaseGroup?.friends || []);
      setResult(databaseGroup?.result || []);
    });
  }, [groupId]);

  async function removeFriend(friendId: string) {
    const newFriendsList = friends.filter((f) => f.id !== friendId);

    //TODO: fix multiple requests to firebase
    await set(ref(database, `groups/${groupId}`), {
      ...group,
      friends: newFriendsList,
    });
    await set(ref(database, `users/${friendId}`), null);
  }

  return { group, friends, result, removeFriend };
}
