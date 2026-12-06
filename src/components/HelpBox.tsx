import { ReactNode, useSyncExternalStore } from "react";
import { Button, Flex, Icon, Text } from "@chakra-ui/react";
import { FiInfo } from "react-icons/fi";

// Which help boxes this browser dismissed, kept in localStorage. Read through
// useSyncExternalStore so the server render (and hydration) treat every box as
// dismissed, and the client shows it right after if it wasn't.
const STORAGE_KEY = "ams_help_dismissed";
const listeners = new Set<() => void>();

function readDismissed(): string {
  try {
    return localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

function dismiss(id: string) {
  const ids = new Set(readDismissed().split(",").filter(Boolean));
  ids.add(id);
  try {
    localStorage.setItem(STORAGE_KEY, Array.from(ids).join(","));
  } catch {
    // Storage blocked: the box just comes back on the next visit
  }
  listeners.forEach((listener) => listener());
}

export function resetHelp() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage blocked: nothing was saved anyway
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

interface HelpBoxProps {
  id: string;
  title: string;
  children: ReactNode;
}

export function HelpBox({ id, title, children }: HelpBoxProps) {
  const dismissed = useSyncExternalStore(
    subscribe,
    () => readDismissed().split(",").includes(id),
    () => true
  );

  if (dismissed) return null;

  return (
    <Flex
      as="aside"
      p="4"
      gap="3"
      bg="bg.subtle"
      borderRadius="card"
      fontSize="15px"
      lineHeight="1.45"
    >
      <Icon boxSize="5" color="pine.600" flexShrink={0} mt="0.5">
        <FiInfo />
      </Icon>
      <Flex flexDir="column" gap="1.5" flex="1" minW="0">
        <Text fontWeight="800" fontSize="16px" color="fg">
          {title}
        </Text>
        <Flex flexDir="column" gap="1.5" color="fg.subtle">
          {children}
        </Flex>
        <Button
          alignSelf="flex-end"
          size="md"
          h="11"
          variant="plain"
          color="pine.600"
          mr="-3"
          mb="-2"
          onClick={() => dismiss(id)}
        >
          Entendi
        </Button>
      </Flex>
    </Flex>
  );
}
