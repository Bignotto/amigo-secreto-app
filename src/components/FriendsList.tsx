import { Button, Flex, Text } from "@chakra-ui/react";

import { Member } from "../hooks/IGroup";
import { callApi } from "../services/api";
import { Avatar, SectionTitle } from "./ui";

interface FriendsListProps {
  groupId: string;
  members: Member[];
  ownerUid: string;
  meUid?: string;
  canRemove: boolean;
  flagged?: Set<string>; // uids with a name similar to someone else's
}

function XIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function FriendsList({
  groupId,
  members,
  ownerUid,
  meUid,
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

  const count = members.length === 1 ? "1 pessoa" : `${members.length} pessoas`;

  return (
    <Flex as="section" flexDir="column" gap="2.5">
      <SectionTitle aside={count}>Quem já entrou</SectionTitle>
      <Flex
        as="ul"
        listStyleType="none"
        flexDir="column"
        bg="bg.card"
        borderWidth="1px"
        borderColor="border"
        borderRadius="18px"
        overflow="hidden"
      >
        {members.map((member, index) => {
          const isOwner = member.uid === ownerUid;
          const isMe = member.uid === meUid;
          const isFlagged = flagged?.has(member.uid);
          const note = isFlagged
            ? "Nome repetido?"
            : isOwner
              ? isMe ? "Você · organiza" : "Organiza"
              : isMe ? "Você" : "";

          return (
            <Flex
              as="li"
              key={member.uid}
              minH="60px"
              align="center"
              gap="3"
              pl="3.5"
              pr={canRemove && !isOwner ? "1.5" : "4"}
              py="1.5"
              borderTopWidth={index ? "1px" : "0"}
              borderColor="sand.200"
            >
              <Avatar name={member.name} index={index} />
              <Flex flex="1" minW="0" flexDir="column">
                <Text fontWeight="700" fontSize="17px" truncate>
                  {member.name}
                </Text>
                {note && (
                  <Text fontSize="13px" fontWeight="800" color={isFlagged ? "gold.700" : "fg.muted"}>
                    {note}
                  </Text>
                )}
              </Flex>
              {canRemove && !isOwner && (
                <Button
                  variant="ghost"
                  w="12"
                  h="12"
                  minW="12"
                  p="0"
                  color="sand.500"
                  _hover={{ bg: "berry.50", color: "berry.700" }}
                  aria-label={`Remover ${member.name}`}
                  onClick={() => handleRemoveFriend(member)}
                >
                  <XIcon />
                </Button>
              )}
            </Flex>
          );
        })}
      </Flex>
    </Flex>
  );
}
