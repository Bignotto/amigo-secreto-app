import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";

import { database } from "../services/firebase";
import { useAuth } from "../contexts/AuthContext";
import { GroupAmigoSecreto, Member } from "./IGroup";

// undefined = still loading, null = not found / not allowed
export function useGroup(groupId: string | undefined) {
  const { user } = useAuth();
  const uid = user?.uid;

  const [group, setGroup] = useState<GroupAmigoSecreto | null>();
  const [members, setMembers] = useState<Member[] | null>();
  const [password, setPassword] = useState<string>();
  const [drawnUid, setDrawnUid] = useState<string | null>();

  // Public group info
  useEffect(() => {
    if (!groupId) return;
    return onValue(ref(database, `groups/${groupId}`), (snapshot) =>
      setGroup(snapshot.exists() ? snapshot.val() : null)
    );
  }, [groupId]);

  // Members-only data; the listeners are cancelled with permission denied
  // when the user is not (or stops being) a member.
  useEffect(() => {
    if (!groupId || !uid) return;
    return onValue(
      ref(database, `members/${groupId}`),
      (snapshot) => {
        const value: Record<string, Omit<Member, "uid">> = snapshot.val() ?? {};
        setMembers(
          Object.entries(value)
            .map(([memberUid, member]) => ({ uid: memberUid, ...member }))
            .sort((a, b) => a.joinedAt - b.joinedAt)
        );
      },
      () => setMembers(null)
    );
  }, [groupId, uid]);

  useEffect(() => {
    if (!groupId || !uid) return;
    return onValue(
      ref(database, `groupSecrets/${groupId}/password`),
      (snapshot) => setPassword(snapshot.val() ?? ""),
      () => setPassword(undefined)
    );
  }, [groupId, uid]);

  useEffect(() => {
    if (!groupId || !uid) return;
    return onValue(
      ref(database, `draws/${groupId}/${uid}`),
      (snapshot) => setDrawnUid(snapshot.val()),
      () => setDrawnUid(null)
    );
  }, [groupId, uid]);

  const me = members?.find((member) => member.uid === uid);
  const drawnMember = members?.find((member) => member.uid === drawnUid);

  return {
    uid,
    group,
    members,
    password,
    me,
    drawnMember,
    isOwner: !!uid && group?.ownerUid === uid,
    isDrawn: !!group?.drawnAt,
  };
}
