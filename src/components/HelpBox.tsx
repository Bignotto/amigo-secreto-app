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
      my="3"
      p="3"
      gap="3"
      bg="blue.950"
      borderWidth="1px"
      borderColor="blue.800"
      borderRadius="6"
      fontSize="sm"
    >
      <Icon boxSize="5" color="blue.300" flexShrink={0} mt="0.5">
        <FiInfo />
      </Icon>
      <Flex flexDir="column" gap="1" flex="1">
        <Text fontWeight="bold" color="blue.100">
          {title}
        </Text>
        <Flex flexDir="column" gap="1" color="gray.200">
          {children}
        </Flex>
        <Button
          alignSelf="flex-end"
          size="xs"
          variant="plain"
          color="blue.300"
          onClick={() => dismiss(id)}
        >
          Entendi
        </Button>
      </Flex>
    </Flex>
  );
}
