import { FormEvent, useState } from "react";
import { NextPage } from "next";
import { useRouter } from "next/router";
import { Text, Flex, Input, Button } from "@chakra-ui/react";

import { database } from "../../../services/firebase";
import { randomId } from "../../../utils/randomId";
import { ref, set } from "firebase/database";

import { useGroup } from "../../../hooks/useGroup";
import { Friend } from "../../../hooks/IFriend";
import { Header } from "../../../components/Header";

import { Group as GroupInfo } from "../../../components/Group";

const Invite: NextPage = () => {
  const router = useRouter();
  const { invite_code } = router.query;

  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const code = invite_code ? invite_code.toString().toUpperCase() : "AAAAAA";

  const { group, friends } = useGroup(code);

  const handleJoinWithPassword = async (event: FormEvent) => {
    event.preventDefault();

    if (password === group.password) {
      const id = randomId();
      localStorage.setItem("ams_app_user", id);

      const friend: Friend = {
        id,
        name: name,
      };

      const newFriends: Friend[] = [...friends, friend];
      try {
        //TODO: fix multiple requests to firebase
        await set(ref(database, `groups/${code}`), {
          ...group,
          friends: newFriends,
        });
        await set(ref(database, `users/${id}`), {
          id,
          name,
        });
        router.push(`/grupo/${code}`);
      } catch (e) {
        console.error("Error adding document: ", e);
      }
    }
  };

  return (
    <Flex align="center" justify="center" flexDir="column">
      <Header />
      <Flex w={["95vw", "25vw"]} flexDir="column">
        <Text>Você vai entrar no grupo:</Text>
        <GroupInfo
          name={group.name}
          value={group.value}
          date={group.date}
          time={group.time}
          place={group.where}
        />
        <Flex
          width="100%"
          as="form"
          flexDir="column"
          onSubmit={handleJoinWithPassword}
        >
          <Text mt="5" fontFamily="Roboto">
            Como você se chama?
          </Text>
          <Input
            placeholder="Seu nome"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <Text mt="5" fontFamily="Roboto">
            Qual é a senha do grupo?
          </Text>
          <Input
            placeholder="Senha"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <Button type="submit" bg="orange.600" mt="3">
            Entrar no grupo
          </Button>
        </Flex>
      </Flex>
    </Flex>
  );
};

export default Invite;
