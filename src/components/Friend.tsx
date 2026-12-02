import { Text, Flex, Center } from "@chakra-ui/react";
import { Member } from "../hooks/IGroup";

interface FriendProps {
  member: Member;
}

export function FriendInfo({ member }: FriendProps) {
  const { name } = member;
  const { shoeSize, size, like, dontLike } = member.profile ?? {};

  return (
    <Flex
      w="100%"
      mt="3"
      mb="3"
      p="5"
      borderRadius="8"
      bg="orange.300"
      flexDir="column"
      color="black"
    >
      <Center flexDir="column">
        <Text fontSize="18px">Seu Amigo Secreto é</Text>
        <Text fontWeight="bold" fontSize="5xl" mt="-3">
          {name.toUpperCase()}
        </Text>
      </Center>
      <Flex flexDir="row" justify="space-between">
        <Center flexDir="column">
          <Text fontWeight="bold">Eu calço:</Text>
          <Text
            fontFamily="Roboto Mono"
            fontWeight="bold"
            fontSize="4xl"
            mt="-3"
          >
            {shoeSize}
          </Text>
        </Center>
        <Center flexDir="column">
          <Text fontWeight="bold">Eu uso:</Text>
          <Text fontWeight="bold" fontSize="4xl" mt="-3">
            {size}
          </Text>
        </Center>
      </Flex>
      <Flex mt="2" mb="3">
        <Text fontSize="18px">
          <strong>Eu gosto: </strong>
          {like}
        </Text>
      </Flex>
      <Flex>
        <Text fontSize="18px">
          <strong>Eu não gosto: </strong>
          {dontLike}
        </Text>
      </Flex>
    </Flex>
  );
}
