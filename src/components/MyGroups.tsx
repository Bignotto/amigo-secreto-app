import NextLink from "next/link";
import { Flex, Icon, Link, Text } from "@chakra-ui/react";
import { FiAward, FiChevronRight } from "react-icons/fi";

import { useMyGroups } from "../hooks/useMyGroups";

export function MyGroups() {
  const groups = useMyGroups();

  if (!groups?.length) return null;

  return (
    <Flex flexDir="column" mt="8">
      <Text fontWeight="bold">
        Meus grupos
      </Text>
      {groups.map((group) => (
        <Link
          asChild
          key={group.id}
          mt="2"
          p="3"
          minH="16"
          bg="bg.card"
          borderWidth="1px"
          borderColor="border"
          borderRadius="2xl"
          color="fg"
          fontWeight="bold"
          _hover={{ bg: "sand.50", textDecoration: "none" }}
        >
          <NextLink href={`/grupo/${group.id}`}>
            <Flex w="100%" align="center" justify="space-between">
              <Flex align="center" gap="2" minW="0">
                {group.role === "owner" && (
                  <Icon boxSize="4">
                    <FiAward />
                  </Icon>
                )}
                <Text truncate>{group.name}</Text>
              </Flex>
              <Flex align="center" gap="2" flexShrink={0}>
                <Text fontFamily="mono" fontSize="sm" color="fg.muted">
                  {group.id}
                </Text>
                <Icon boxSize="4">
                  <FiChevronRight />
                </Icon>
              </Flex>
            </Flex>
          </NextLink>
        </Link>
      ))}
    </Flex>
  );
}
