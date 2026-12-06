import { ReactNode } from "react";
import { Box, Flex, Heading, Text } from "@chakra-ui/react";

interface GroupProps {
  name: string;
  value?: string;
  date?: string;
  time?: string;
  place?: string;
  // "header": title on the page background (group page).
  // "hero": green card that introduces the group (invite page).
  variant?: "header" | "hero";
  // Status badge shown above the name in the header variant
  badge?: ReactNode;
}

function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

// "24/12 · 20h", "24/12", "20h" or nothing
function when(date?: string, time?: string) {
  return [date, time].filter(Boolean).join(" · ");
}

// Shows "R$ 100" when the organizer typed only the number
function price(value: string) {
  return /^\s*r\$/i.test(value) ? value : `R$ ${value}`;
}

export function Group({ name, value, date, time, place, variant = "header", badge }: GroupProps) {
  const hero = variant === "hero";
  const chips = [
    when(date, time) && { key: "when", icon: <CalendarIcon />, text: when(date, time) },
    place && { key: "place", icon: <PinIcon />, text: place },
    value && { key: "value", icon: null, text: price(value) },
  ].filter(Boolean) as { key: string; icon: ReactNode; text: string }[];

  const chipList = chips.length > 0 && (
    <Flex wrap="wrap" gap="2" mt={hero ? "2.5" : "0"}>
      {chips.map((chip) => (
        <Flex
          key={chip.key}
          align="center"
          gap="1.5"
          px="3"
          py="1.5"
          borderRadius="full"
          fontSize="15px"
          fontWeight="700"
          minW="0"
          maxW="100%"
          {...(hero
            ? { bg: "whiteAlpha.200", color: "white" }
            : { bg: "bg.card", borderWidth: "1px", borderColor: "border", color: "fg" })}
        >
          {chip.icon && (
            <Box color={hero ? "pine.200" : "pine.600"} flexShrink={0}>
              {chip.icon}
            </Box>
          )}
          <Text truncate>{chip.text}</Text>
        </Flex>
      ))}
    </Flex>
  );

  if (hero) {
    return (
      <Flex
        as="section"
        position="relative"
        overflow="hidden"
        bg="pine.600"
        color="white"
        borderRadius="24px"
        px="22px"
        py="26px"
        flexDir="column"
        gap="2"
      >
        <Box position="absolute" right="-18px" top="-14px" opacity="0.12" aria-hidden="true">
          <svg width="120" height="120" viewBox="0 0 48 48" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round">
            <path d="M24 4v40M6.7 14l34.6 20M6.7 34l34.6-20M24 10l-4-4m4 4l4-4M24 38l-4 4m4-4l4 4" />
          </svg>
        </Box>
        <Text fontSize="15px" fontWeight="700" color="pine.200">
          Você foi convidado para
        </Text>
        <Heading as="h1" fontFamily="heading" fontWeight="700" fontSize="32px" lineHeight="1.1" wordBreak="break-word">
          {name}
        </Heading>
        {chipList}
      </Flex>
    );
  }

  return (
    <Flex as="header" flexDir="column" gap="2.5">
      {badge}
      <Heading
        as="h1"
        fontFamily="heading"
        fontWeight="700"
        fontSize="32px"
        lineHeight="1.1"
        color="pine.600"
        wordBreak="break-word"
      >
        {name}
      </Heading>
      {chipList}
    </Flex>
  );
}
