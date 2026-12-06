import { ReactNode } from "react";
import { Box, chakra, Flex, FlexProps, Heading, Text } from "@chakra-ui/react";

// Small building blocks shared by the redesigned screens ("Ceia em família").

// Phone-width column with the page's side padding. Wider screens just center it.
export function Page({ children, ...props }: FlexProps) {
  return (
    <Flex
      w="100%"
      maxW="440px"
      mx="auto"
      px="5"
      pt="1"
      pb="12"
      flexDir="column"
      gap="5"
      {...props}
    >
      {children}
    </Flex>
  );
}

// White card with the warm border
export function Card({ children, ...props }: FlexProps) {
  return (
    <Flex
      bg="bg.card"
      borderWidth="1px"
      borderColor="border"
      borderRadius="card"
      p="5"
      flexDir="column"
      gap="3"
      {...props}
    >
      {children}
    </Flex>
  );
}

type Tone = "gold" | "pine" | "berry";

const badgeTones: Record<Tone, { bg: string; color: string }> = {
  gold: { bg: "gold.200", color: "gold.700" },
  pine: { bg: "pine.600", color: "white" },
  berry: { bg: "berry.100", color: "berry.700" },
};

// Rounded status label: "Aguardando o sorteio", "Sorteado"...
export function Badge({ tone = "gold", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <Text
      as="span"
      alignSelf="flex-start"
      fontSize="13px"
      fontWeight="800"
      px="2.5"
      py="1"
      borderRadius="full"
      {...badgeTones[tone]}
    >
      {children}
    </Text>
  );
}

// Serif section title ("Quem já entrou", "Meus grupos")
export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <Flex align="baseline" justify="space-between" px="1" gap="3">
      <Heading as="h2" fontFamily="heading" fontWeight="600" fontSize="22px" lineHeight="1.2">
        {children}
      </Heading>
      {aside && (
        <Text fontSize="15px" fontWeight="800" color="pine.600" flexShrink={0}>
          {aside}
        </Text>
      )}
    </Flex>
  );
}

// Yellow warning box with a triangle icon
export function Notice({ title, children, ...props }: { title?: ReactNode } & FlexProps) {
  return (
    <Flex
      gap="3"
      align="flex-start"
      bg="gold.100"
      borderWidth="1px"
      borderColor="gold.300"
      borderRadius="2xl"
      px="4"
      py="3.5"
      color="gold.900"
      {...props}
    >
      <Box flexShrink={0} mt="0.5">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8A5A12" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3l10 18H2z" />
          <path d="M12 10v5M12 18v.5" />
        </svg>
      </Box>
      <Flex flexDir="column" gap="1" fontSize="15px" lineHeight="1.45" minW="0">
        {title && <Text fontWeight="800">{title}</Text>}
        {children}
      </Flex>
    </Flex>
  );
}

// Initial in a soft colored circle. The palette cycles by position.
const avatarTones = [
  { bg: "berry.100", color: "berry.700" },
  { bg: "pine.100", color: "pine.600" },
  { bg: "gold.200", color: "gold.700" },
];

export function initialOf(name: string) {
  return name.replace(/^(vó|vô|vovó|vovô|tio|tia)\s+/i, "").trim().charAt(0).toUpperCase() || "?";
}

export function Avatar({ name, index = 0, size = "38px" }: { name: string; index?: number; size?: string }) {
  return (
    <Flex
      w={size}
      h={size}
      flexShrink={0}
      borderRadius="full"
      align="center"
      justify="center"
      fontWeight="800"
      fontSize="16px"
      aria-hidden="true"
      {...avatarTones[index % avatarTones.length]}
    >
      {initialOf(name)}
    </Flex>
  );
}

// Field label + control + optional hint, stacked
export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: ReactNode;
  htmlFor: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Flex flexDir="column" gap="2">
      <chakra.label htmlFor={htmlFor} fontWeight="800" fontSize="17px">
        {label}
      </chakra.label>
      {children}
      {hint && (
        <Text fontSize="15px" color="fg.muted">
          {hint}
        </Text>
      )}
    </Flex>
  );
}

export function GiftIcon({ color = "currentColor", size = 22 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="8" width="18" height="13" rx="2" />
      <path d="M12 8v13M3 12h18M12 8c-2-4-6-4-6-1.5S10 8 12 8zm0 0c2-4 6-4 6-1.5S14 8 12 8z" />
    </svg>
  );
}

export function ChevronRight() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}
