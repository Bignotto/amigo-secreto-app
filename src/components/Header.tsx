import NextLink from "next/link";
import { useRouter } from "next/router";
import { Button, Flex, Link, Text } from "@chakra-ui/react";

interface HeaderProps {
  // Where "back" goes. Without it, the browser's history.
  backHref?: string;
  backLabel?: string;
}

function ChevronLeft() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
}

const navItem = {
  h: "12",
  px: "3",
  display: "flex",
  alignItems: "center",
  gap: "1",
  color: "pine.600",
  fontWeight: "700",
  fontSize: "16px",
  textDecoration: "none",
  borderRadius: "control",
  _hover: { bg: "sand.200", textDecoration: "none" },
};

export function Header({ backHref, backLabel = "Voltar" }: HeaderProps) {
  const router = useRouter();

  return (
    <Flex as="nav" w="100%" maxW="440px" mx="auto" h="16" px="2" align="center" justify="space-between">
      {backHref ? (
        <Link asChild {...navItem}>
          <NextLink href={backHref}>
            <ChevronLeft />
            {backLabel}
          </NextLink>
        </Link>
      ) : (
        <Button variant="plain" onClick={() => router.back()} {...navItem}>
          <ChevronLeft />
          {backLabel}
        </Button>
      )}
      <Text fontFamily="heading" fontWeight="700" fontSize="19px" color="pine.600" whiteSpace="nowrap">
        Amigo Secreto
      </Text>
      <Link asChild {...navItem}>
        <NextLink href="/instructions">Ajuda</NextLink>
      </Link>
    </Flex>
  );
}
