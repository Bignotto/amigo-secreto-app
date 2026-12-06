import { FormEvent, useEffect, useState } from "react";
import { NextPage } from "next";
import { useRouter } from "next/router";
import { Text, Flex, Input, Button, Icon } from "@chakra-ui/react";
import { FiLock } from "react-icons/fi";

import { useGroup } from "../../../hooks/useGroup";
import { Header } from "../../../components/Header";
import { Card, Field, Page } from "../../../components/ui";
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
    <Flex flexDir="column">
      <Header backHref="/" backLabel="Início" />
      <Page gap="5" pt="3">
        {group === undefined && (
          <Text color="fg.muted" textAlign="center" py="16">
            Carregando...
          </Text>
        )}
        {group === null && (
          <Card>
            <Text fontSize="18px" fontWeight="800">
              Grupo {code} não encontrado
            </Text>
            <Text color="fg.muted">
              Confira o código com quem te convidou. Ele pode ter sido digitado
              errado ou o grupo foi excluído.
            </Text>
          </Card>
        )}
        {group && (
          <>
            <GroupInfo
              variant="hero"
              name={group.name}
              value={group.value}
              date={group.date}
              time={group.time}
              place={group.where}
            />
            {waitingRecovery ? null : isDrawn ? (
              <Card>
                <Text fontSize="18px" fontWeight="800">
                  O sorteio já foi feito
                </Text>
                <Text color="fg.muted">
                  Este grupo não aceita mais participantes. Se você já estava
                  nele, recupere seu lugar abaixo.
                </Text>
              </Card>
            ) : (
              <Flex as="form" flexDir="column" gap="18px" onSubmit={handleJoinWithPassword}>
                <Field
                  label="Como a família te chama?"
                  htmlFor="join-name"
                  hint="É esse nome que vai aparecer no sorteio."
                >
                  <Input
                    id="join-name"
                    placeholder="Ex.: Tia Lu"
                    autoComplete="given-name"
                    maxLength={40}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </Field>
                <Field label="Senha do grupo" htmlFor="join-password">
                  <Input
                    id="join-password"
                    placeholder="Veio junto com o convite"
                    autoComplete="off"
                    autoCapitalize="none"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </Field>
                <Button
                  type="submit"
                  colorPalette="berry"
                  h="58px"
                  fontSize="19px"
                  mt="1"
                  loading={joining}
                  loadingText="Entrando..."
                >
                  Entrar no grupo
                </Button>
              </Flex>
            )}
            {!waitingRecovery && !isDrawn && (
              <Flex gap="3" align="flex-start" bg="bg.subtle" borderRadius="2xl" p="4">
                <Icon boxSize="5" color="pine.600" flexShrink={0} mt="0.5">
                  <FiLock />
                </Icon>
                <Text fontSize="15px" color="fg.subtle">
                  Não precisa criar conta. Este celular lembra de você e o grupo
                  fica salvo em &quot;Meus grupos&quot;.
                </Text>
              </Flex>
            )}
            <RecoverAccess groupId={code ?? ""} request={recoveryRequest} />
          </>
        )}
      </Page>
    </Flex>
  );
};

export default Invite;
