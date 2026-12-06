import { FormEvent, ReactNode, useState } from "react";
import type { NextPage } from "next";
import NextLink from "next/link";
import { useRouter } from "next/router";
import { Flex, Button, Heading, Input, Text, Link } from "@chakra-ui/react";

import HomeLogo from "../components/HomeLogo";
import { MyGroups } from "../components/MyGroups";
import { AccountBox } from "../components/AccountBox";
import { Card, Page } from "../components/ui";

function EntryCard({
  title,
  subtitle,
  onSubmit,
  children,
}: {
  title: string;
  subtitle: string;
  onSubmit: (event: FormEvent) => void;
  children: ReactNode;
}) {
  return (
    <Card as="form" px="5" py="22px" gap="3.5" onSubmit={onSubmit}>
      <Flex flexDir="column" gap="1">
        <Heading as="h2" fontFamily="heading" fontWeight="600" fontSize="24px" lineHeight="1.2">
          {title}
        </Heading>
        <Text fontSize="16px" color="fg.muted">
          {subtitle}
        </Text>
      </Flex>
      {children}
    </Card>
  );
}

const STEPS = [
  "Crie o grupo e invente uma senha fácil.",
  "Mande o convite pelo WhatsApp.",
  "Com todos dentro, quem organizou faz o sorteio.",
  "Cada um vê só quem tirou. Nem quem organizou sabe.",
];

const Home: NextPage = () => {
  const router = useRouter();

  const [groupName, setGroupName] = useState("");
  const [invite, setInvite] = useState("");

  const handleCreateNewGroup = (event: FormEvent) => {
    event.preventDefault();
    router.push({ pathname: "/grupo/new", query: { name: groupName.trim() } });
  };

  const handleInvite = (event: FormEvent) => {
    event.preventDefault();
    const code = invite.trim().toUpperCase();
    if (code) router.push(`/grupo/invite/${code}`);
  };

  return (
    <Page gap="4" pb="0">
      <Flex as="header" flexDir="column" align="center" textAlign="center" gap="2.5" pb="2">
        <HomeLogo />
        <Text fontSize="17px" color="fg.muted" maxW="310px">
          O sorteio do Natal da família, sem cadastro e sem senha complicada.
        </Text>
      </Flex>

      {/* Returning users mostly come back to see their groups */}
      <MyGroups />

      <EntryCard
        title="Recebeu um convite?"
        subtitle="Digite o código que chegou no WhatsApp."
        onSubmit={handleInvite}
      >
        <Flex flexDir="column" gap="2">
          <Text as="label" fontWeight="700" fontSize="15px">
            Código do convite
            <Input
              mt="2"
              h="60px"
              placeholder="Ex.: K7QF2"
              autoCapitalize="characters"
              autoComplete="off"
              fontFamily="mono"
              fontSize="26px"
              fontWeight="700"
              letterSpacing="6px"
              textTransform="uppercase"
              _placeholder={{ fontFamily: "body", fontSize: "18px", fontWeight: "400", letterSpacing: "0", textTransform: "none" }}
              value={invite}
              onChange={(event) => setInvite(event.target.value)}
            />
          </Text>
        </Flex>
        <Button type="submit">Entrar no grupo</Button>
      </EntryCard>

      <EntryCard
        title="Vai organizar?"
        subtitle="Crie o grupo e mande o convite para todo mundo."
        onSubmit={handleCreateNewGroup}
      >
        <Text as="label" fontWeight="700" fontSize="15px">
          Nome do grupo
          <Input
            mt="2"
            placeholder="Ex.: Natal da Família Silva"
            maxLength={60}
            value={groupName}
            onChange={(event) => setGroupName(event.target.value)}
          />
        </Text>
        <Button type="submit" colorPalette="berry">
          Criar grupo
        </Button>
      </EntryCard>

      <AccountBox />

      <Flex as="section" bg="bg.subtle" borderRadius="card" p="5" flexDir="column" gap="3.5" mt="2">
        <Heading as="h2" fontFamily="heading" fontWeight="600" fontSize="20px">
          Como funciona
        </Heading>
        <Flex as="ol" listStyleType="none" flexDir="column" gap="3" fontSize="16px">
          {STEPS.map((step, index) => (
            <Flex as="li" key={step} gap="3" align="flex-start">
              <Flex
                w="7"
                h="7"
                flexShrink={0}
                borderRadius="full"
                align="center"
                justify="center"
                bg={index === STEPS.length - 1 ? "berry.600" : "pine.600"}
                color="white"
                fontWeight="800"
                fontSize="15px"
              >
                {index + 1}
              </Flex>
              <Text pt="0.5">{step}</Text>
            </Flex>
          ))}
        </Flex>
      </Flex>

      <Flex as="footer" justify="center" gap="6" pt="5" pb="8" fontSize="15px">
        <Link asChild color="fg.muted" p="3">
          <NextLink href="/instructions">Como funciona</NextLink>
        </Link>
        <Link asChild color="fg.muted" p="3">
          <NextLink href="/privacidade">Privacidade</NextLink>
        </Link>
      </Flex>
    </Page>
  );
};

export default Home;
