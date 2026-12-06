import { Text, Flex, Button, Icon } from "@chakra-ui/react";
import { FiAward, FiXCircle } from "react-icons/fi";

import { Member } from "../hooks/IGroup";
import { callApi } from "../services/api";

interface FriendsListProps {
  groupId: string;
  groupName: string;
  members: Member[];
  ownerUid: string;
  canRemove: boolean;
  flagged?: Set<string>; // uids with a name similar to someone else's
}

export function FriendsList({
  groupId,
  groupName,
  members,
  ownerUid,
  canRemove,
  flagged,
}: FriendsListProps) {
  const handleRemoveFriend = async (member: Member) => {
    if (!confirm(`Remover ${member.name} do grupo?`)) return;
    try {
      await callApi(`/api/groups/${groupId}/members/${member.uid}`, "DELETE");
    } catch (e) {
      alert((e as Error).message);
    }
  };

  return (
    <Flex flexDir="column" mt="3">
      <Text>
        {members.length} Participantes do grupo {groupName}
      </Text>
      {members.map((member) => (
        <Flex
          key={member.uid}
          bg="bg.card" borderWidth="1px" borderColor="border"
          mt="2"
          p="1"
          align="center"
          pl="3"
          justify="space-between"
        >
          <Flex align="center" gap="2" minW="0">
            <Text truncate>{member.name}</Text>
            {flagged?.has(member.uid) && (
              <Text fontSize="xs" color="gold.700" flexShrink={0}>
                nome repetido?
              </Text>
            )}
          </Flex>
          {member.uid === ownerUid ? (
            <Icon boxSize="4" mr="3">
              <FiAward />
            </Icon>
          ) : (
            canRemove && (
              <Flex>
                <Button
                  variant="plain"
                  aria-label={`Remover ${member.name}`}
                  onClick={() => handleRemoveFriend(member)}
                >
                  <Icon boxSize="5" color="berry.700">
                    <FiXCircle />
                  </Icon>
                </Button>
              </Flex>
            )
          )}
        </Flex>
      ))}
    </Flex>
  );
}
