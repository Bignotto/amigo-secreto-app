import { FormEvent, useState } from "react";
import type { NextPage } from "next";
import { useRouter } from "next/router";
import { Flex, Button, Input, Text, Link } from "@chakra-ui/react";

import HomeLogo from "../components/HomeLogo";
import { MyGroups } from "../components/MyGroups";
import { AccountBox } from "../components/AccountBox";
import { HelpBox } from "../components/HelpBox";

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
    <Flex align="center" justify="center" mb="20">
      <Flex
        w={["95vw", "25vw"]}
        align="center"
        justify="center"
        flexDir="column"
      >
        <Flex width="100%" flexDir="column">
          <HomeLogo />
          <Text>Faça o sorteio do seu grupo de Amigo Secreto!</Text>
          <br />
          <Text>
            Não precisa criar uma conta, confirmar e-mail nem decorar
            senha!&nbsp;
            <Link href="/instructions" color="blue.300">
              Veja como funciona.
            </Link>
          </Text>
        </Flex>
        <Flex width="100%" flexDir="column">
          <HelpBox id="home" title="Como funciona">
            <Text>1. Crie um grupo e invente uma senha simples.</Text>
            <Text>2. Envie o código do convite e a senha para seus amigos.</Text>
            <Text>
              3. Quando todos tiverem entrado, quem criou o grupo faz o sorteio.
            </Text>
            <Text>
              4. Cada pessoa vê só quem ela tirou. Ninguém mais sabe, nem quem
              organizou.
            </Text>
          </HelpBox>
          <MyGroups />
          <AccountBox />
        </Flex>
        <Flex
          width="100%"
          as="form"
          flexDir="column"
          onSubmit={handleCreateNewGroup}
        >
          <Text mt="10" fontFamily="Roboto">
            Qual vai ser o nome do seu grupo?
          </Text>
          <Input
            placeholder="Nome do grupo"
            value={groupName}
            onChange={(event) => setGroupName(event.target.value)}
          />
          <Button type="submit" bg="blue.600" mt="2">
            Criar Grupo
          </Button>
        </Flex>
        <Flex width="100%" as="form" flexDir="column" onSubmit={handleInvite}>
          <Text mt="20" fontFamily="Roboto">
            Para entrar com um convite insira o código que você recebeu abaixo:
          </Text>
          <Input
            width="100%"
            placeholder="Código do convite"
            value={invite}
            onChange={(event) => setInvite(event.target.value)}
          />
          <Button width="100%" type="submit" bg="blue.600" mt="2">
            Entrar no grupo
          </Button>
        </Flex>
        <Flex mt="16" gap="4" fontSize="sm">
          <Link href="/instructions" color="gray.400">
            Como funciona
          </Link>
          <Link href="/privacidade" color="gray.400">
            Política de privacidade
          </Link>
        </Flex>
      </Flex>
    </Flex>
  );
};

export default Home;
