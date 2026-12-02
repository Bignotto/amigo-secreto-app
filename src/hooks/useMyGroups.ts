import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";

import { database } from "../services/firebase";
import { useAuth } from "../contexts/AuthContext";
import { UserGroup } from "./IGroup";

// Groups the current user created or joined, newest first.
// undefined while loading.
export function useMyGroups() {
  const { user } = useAuth();
  const uid = user?.uid;
  const [groups, setGroups] = useState<UserGroup[]>();

  useEffect(() => {
    if (!uid) return;
    return onValue(ref(database, `userGroups/${uid}`), (snapshot) => {
      const value: Record<string, Omit<UserGroup, "id">> = snapshot.val() ?? {};
      setGroups(
        Object.entries(value)
          .map(([id, group]) => ({ id, ...group }))
          .sort((a, b) => b.joinedAt - a.joinedAt)
      );
    });
  }, [uid]);

  return groups;
}
