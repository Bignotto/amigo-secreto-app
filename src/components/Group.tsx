import { Text, Flex, Icon } from "@chakra-ui/react";
import { FiGift, FiCalendar, FiClock, FiMapPin } from "react-icons/fi";

interface GroupProps {
  name: string;
  value?: string;
  date?: string;
  time?: string;
  place?: string;
}

export function Group({ name, value, date, time, place }: GroupProps) {
  return (
    <Flex
      mb="3"
      p="10"
      borderRadius="card"
      bg="pine.600"
      flexDir="column"
      color="white"
    >
      <Flex flexDir="row" align="center">
        <Icon boxSize="6">
          <FiGift />
        </Icon>
        <Text fontSize="22px" mt="1" ml="3" truncate>
          {name}
        </Text>
      </Flex>
      {value && (
        <Flex flexDir="row" align="center" mt="3">
          <Text fontSize="22px">R$</Text>
          <Text fontSize="22px" mt="1" ml="3">
            {value}
          </Text>
        </Flex>
      )}
      {date && (
        <Flex flexDir="row" align="center" mt="3">
          <Icon boxSize="6">
            <FiCalendar />
          </Icon>
          <Text fontSize="22px" mt="1" ml="3">
            {date}
          </Text>
        </Flex>
      )}
      {time && (
        <Flex flexDir="row" align="center" mt="3">
          <Icon boxSize="6">
            <FiClock />
          </Icon>
          <Text fontSize="22px" mt="1" ml="3">
            {time}
          </Text>
        </Flex>
      )}
      {place && (
        <Flex flexDir="row" align="center" mt="3">
          <Icon boxSize="6">
            <FiMapPin />
          </Icon>
          <Text fontSize="22px" mt="1" ml="3">
            {place}
          </Text>
        </Flex>
      )}
    </Flex>
  );
}
