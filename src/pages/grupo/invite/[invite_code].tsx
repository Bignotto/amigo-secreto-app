import { FormEvent, useEffect, useState } from "react";
import { NextPage } from "next";
import { useRouter } from "next/router";
import { Text, Flex, Input, Button } from "@chakra-ui/react";

import { useGroup } from "../../../hooks/useGroup";
import { Header } from "../../../components/Header";
import { HelpBox } from "../../../components/HelpBox";
import { Group as GroupInfo } from "../../../components/Group";
import { callApi } from "../../../services/api";
import {
  RecoverAccess,
  useMyRecoveryRequest,
} from "../../../components/RecoverAccess";

const Invite: NextPage = () => {
  const router = useRouter();
  const { invite_code } = router.query;
  const code = invite_code?.toString().toUpperCase();

  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [joining, setJoining] = useState(false);

  const { group, me, isDrawn } = useGroup(code);
  const recoveryRequest = useMyRecoveryRequest(code);
  const waitingRecovery = recoveryRequest?.status === "pending";

  // Already a member: go straight to the group
  useEffect(() => {
    if (me) router.replace(`/grupo/${code}`);
  }, [me, code, router]);

  const handleJoinWithPassword = async (event: FormEvent) => {
    event.preventDefault();
    setJoining(true);
    try {
      await callApi(`/api/groups/${code}/join`, "POST", { name, password });
      router.replace(`/grupo/${code}`);
    } catch (e) {
      alert((e as Error).message);
      setJoining(false);
    }
  };

  return (
    <Flex align="center" justify="center" flexDir="column">
      <Header />
      <Flex w={["95vw", "25vw"]} flexDir="column">
        {group === undefined && <Text>Carregando...</Text>}
        {group === null && <Text>Grupo {code} não encontrado.</Text>}
        {group && (
          <>
            <Text>Você vai entrar no grupo:</Text>
            <GroupInfo
              name={group.name}
              value={group.value}
              date={group.date}
              time={group.time}
              place={group.where}
            />
            {waitingRecovery ? null : isDrawn ? (
              <Text>
                Este grupo já foi sorteado e não aceita novos participantes.
              </Text>
            ) : (
              <Flex
                width="100%"
                as="form"
                flexDir="column"
                onSubmit={handleJoinWithPassword}
              >
                <HelpBox id="invite" title="Entrando no grupo">
                  <Text>
                    Use o nome pelo qual seus amigos te conhecem. É ele que
                    aparece para quem te tirar no sorteio.
                  </Text>
                  <Text>
                    A senha foi enviada por quem organizou o grupo, junto com o
                    código do convite.
                  </Text>
                </HelpBox>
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

                <Button type="submit" bg="orange.600" mt="3" loading={joining}>
                  Entrar no grupo
                </Button>
              </Flex>
            )}
            <RecoverAccess groupId={code ?? ""} request={recoveryRequest} />
          </>
        )}
      </Flex>
    </Flex>
  );
};

export default Invite;
