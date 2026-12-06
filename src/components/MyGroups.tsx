import { useEffect, useState } from "react";
import NextLink from "next/link";
import { onValue, ref } from "firebase/database";
import { Flex, Link, Text } from "@chakra-ui/react";

import { database } from "../services/firebase";
import { useMyGroups } from "../hooks/useMyGroups";
import { GroupAmigoSecreto, UserGroup } from "../hooks/IGroup";
import { GiftIcon, SectionTitle } from "./ui";

// The group's public info (date, whether it was drawn). Undefined while loading.
function useGroupSummary(id: string) {
  const [group, setGroup] = useState<GroupAmigoSecreto | null>();
  useEffect(
    () =>
      onValue(
        ref(database, `groups/${id}`),
        (snapshot) => setGroup(snapshot.val()),
        () => setGroup(null)
      ),
    [id]
  );
  return group;
}

function GroupRow({ group }: { group: UserGroup }) {
  const summary = useGroupSummary(group.id);
  const drawn = !!summary?.drawnAt;
  const when = [summary?.date, summary?.time].filter(Boolean).join(" · ");
  const subtitle = [group.role === "owner" ? "Você organiza" : "Participante", when]
    .filter(Boolean)
    .join(" · ");

  return (
    <Link
      asChild
      minH="72px"
      display="flex"
      alignItems="center"
      gap="3"
      pl="4"
      pr="3.5"
      py="3"
      bg="bg.card"
      borderWidth="1px"
      borderColor="border"
      borderRadius="2xl"
      color="fg"
      textDecoration="none"
      _hover={{ bg: "sand.50", textDecoration: "none" }}
    >
      <NextLink href={`/grupo/${group.id}`}>
        <Flex
          w="11"
          h="11"
          flexShrink={0}
          borderRadius="xl"
          align="center"
          justify="center"
          bg={drawn ? "pine.100" : "berry.100"}
          color={drawn ? "pine.600" : "berry.600"}
        >
          <GiftIcon />
        </Flex>
        <Flex flex="1" minW="0" flexDir="column" gap="0.5">
          <Text fontWeight="800" fontSize="17px" truncate>
            {group.name}
          </Text>
          <Text fontSize="14px" color="fg.muted" truncate>
            {subtitle}
          </Text>
        </Flex>
        {summary && (
          <Text
            as="span"
            flexShrink={0}
            fontSize="13px"
            fontWeight="800"
            px="2.5"
            py="1"
            borderRadius="full"
            bg={drawn ? "pine.600" : "gold.200"}
            color={drawn ? "white" : "gold.700"}
          >
            {drawn ? "Sorteado" : "Aguardando"}
          </Text>
        )}
      </NextLink>
    </Link>
  );
}

export function MyGroups() {
  const groups = useMyGroups();

  if (!groups?.length) return null;

  return (
    <Flex as="section" flexDir="column" gap="2.5">
      <SectionTitle>Meus grupos</SectionTitle>
      {groups.map((group) => (
        <GroupRow key={group.id} group={group} />
      ))}
    </Flex>
  );
}
