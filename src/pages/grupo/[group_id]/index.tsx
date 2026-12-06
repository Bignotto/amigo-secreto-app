import { useEffect, useState } from "react";
import { NextPage } from "next";
import NextLink from "next/link";
import { Text, Flex, Button, Heading, Link } from "@chakra-ui/react";
import { useRouter } from "next/router";

import { useGroup } from "../../../hooks/useGroup";
import { callApi } from "../../../services/api";
import { Header } from "../../../components/Header";
import { Invite } from "../../../components/Invite";
import { Group as GroupInfo } from "../../../components/Group";
import { FriendsList } from "../../../components/FriendsList";
import { SecretFriendReveal } from "../../../components/Friend";
import { Badge, Card, ChevronRight, GiftIcon, Notice, Page } from "../../../components/ui";
import { HelpBox } from "../../../components/HelpBox";
import { RecoveryRequests } from "../../../components/RecoveryRequests";
import { AccessLink } from "../../../components/AccessLink";
import { useAuth } from "../../../contexts/AuthContext";
import { similarNameGroups } from "../../../services/duplicates";

//PÁGINA DO GRUPO
const Group: NextPage = () => {
  const router = useRouter();
  const [drawing, setDrawing] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const id = router.query.group_id?.toString().toUpperCase();
  const { group, members, password, me, drawnMember, isOwner, isDrawn } =
    useGroup(id);
  const { isAnonymous } = useAuth();

  // Before the draw, warn the organizer about people who may have joined twice
  const duplicates = isOwner && !isDrawn && members ? similarNameGroups(members) : [];
  const flagged = new Set(duplicates.flat().map((member) => member.uid));
  const duplicateList = duplicates
    .map((group) => group.map((member) => member.name).join(" e "))
    .join("; ");

  // Not a member (or was removed): send to the invite page
  useEffect(() => {
    if (group && members === null) router.replace(`/grupo/invite/${id}`);
  }, [group, members, id, router]);

  const handleDrawGroup = async () => {
    const warning = duplicates.length
      ? `Atenção: ${duplicateList} podem ser a mesma pessoa. Se for, remova o nome que sobrou antes, senão alguém vai tirar uma pessoa que não existe.\n\n`
      : "";
    if (!confirm(`${warning}Sortear o grupo? Depois disso ninguém mais pode entrar.`))
      return;
    setDrawing(true);
    try {
      await callApi(`/api/groups/${id}/draw`, "POST");
    } catch (e) {
      alert((e as Error).message);
    }
    setDrawing(false);
  };

  const handleLeaveGroup = async () => {
    if (!confirm(`Sair do grupo "${group?.name}"? Para voltar, você vai precisar do código e da senha.`))
      return;
    setLeaving(true);
    try {
      await callApi(`/api/groups/${id}/leave`, "POST");
      router.replace("/");
    } catch (e) {
      alert((e as Error).message);
      setLeaving(false);
    }
  };

  const ownerName = members?.find((member) => member.uid === group?.ownerUid)?.name;

  if (group === null) {
    return (
      <Flex flexDir="column">
        <Header backHref="/" backLabel="Início" />
        <Page>
          <Card>
            <Text fontSize="18px" fontWeight="800">
              Grupo {id} não encontrado
            </Text>
            <Text color="fg.muted">
              Confira o código com quem te convidou. Ele pode ter sido digitado
              errado ou o grupo foi excluído.
            </Text>
            <Button asChild>
              <NextLink href="/">Voltar para o início</NextLink>
            </Button>
          </Card>
        </Page>
      </Flex>
    );
  }

  const ready = group && members && me;

  const badge = !group ? null : isDrawn ? (
    <Badge tone="pine">{isOwner ? "Você organiza · sorteado" : "Sorteado"}</Badge>
  ) : (
    <Badge tone="gold">
      {isOwner ? "Você organiza · aguardando sorteio" : "Aguardando o sorteio"}
    </Badge>
  );

  return (
    <Flex flexDir="column">
      <Header backHref="/" backLabel="Início" />
      <Page gap="18px">
        {!ready ? (
          <Text color="fg.muted" textAlign="center" py="16">
            Carregando...
          </Text>
        ) : (
          <>
            <GroupInfo
              name={group.name}
              value={group.value}
              date={group.date}
              time={group.time}
              place={group.where}
              badge={badge}
            />

            {isOwner && <RecoveryRequests groupId={id ?? ""} isDrawn={isDrawn} />}

            {isDrawn && <SecretFriendReveal member={drawnMember} />}

            {isOwner && !isDrawn && (
              <>
                <Invite code={id ?? ""} pass={password ?? ""} groupName={group.name} />
                <HelpBox id="group-owner" title="Você organiza este grupo">
                  <Text>
                    Toque em &quot;Enviar convite&quot; para mandar o link, o
                    código e a senha pelo WhatsApp.
                  </Text>
                  <Text>
                    Alguém entrou por engano? Toque no X ao lado do nome antes
                    do sorteio. Em &quot;Editar grupo&quot; você muda a data, o
                    local, a senha ou exclui o grupo.
                  </Text>
                </HelpBox>
              </>
            )}

            {!isOwner && !isDrawn && (
              <Card flexDir="row" align="center" gap="4" borderRadius="22px" px="5" py="22px">
                <Flex flexShrink={0} aria-hidden="true">
                  <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
                    <circle cx="28" cy="28" r="27" fill="#F6EAD0" />
                    <circle cx="28" cy="28" r="14" stroke="#8A5A12" strokeWidth="2.4" />
                    <path d="M28 20v8l5 4" stroke="#8A5A12" strokeWidth="2.4" strokeLinecap="round" />
                  </svg>
                </Flex>
                <Flex flexDir="column" gap="1">
                  <Heading as="h2" fontFamily="heading" fontWeight="600" fontSize="21px" lineHeight="1.2">
                    Ainda não foi sorteado
                  </Heading>
                  <Text fontSize="15px" color="fg.muted">
                    {ownerName ?? "Quem organizou"} faz o sorteio quando todos
                    entrarem. Volte aqui depois para ver quem você tirou.
                  </Text>
                </Flex>
              </Card>
            )}

            {!isOwner && !isDrawn && (
              <ProfileLink groupId={id ?? ""} name={me.name} solid />
            )}

            {isAnonymous && <AccessLink groupId={id ?? ""} groupName={group.name} />}

            {duplicates.length > 0 && (
              <Notice title="Alguém entrou duas vezes?">
                <Text>
                  <strong>{duplicateList}</strong> podem ser a mesma pessoa,
                  que entrou de novo por outro navegador. Confirme e remova o
                  nome que sobrou antes de sortear, senão alguém vai tirar uma
                  pessoa que não existe.
                </Text>
              </Notice>
            )}

            <FriendsList
              groupId={id ?? ""}
              members={members}
              ownerUid={group.ownerUid}
              meUid={me.uid}
              canRemove={isOwner && !isDrawn}
              flagged={flagged}
            />

            {isOwner && !isDrawn && (
              <Flex flexDir="column" gap="2.5" mt="1">
                <Button
                  colorPalette="berry"
                  h="60px"
                  borderRadius="16px"
                  fontSize="19px"
                  loading={drawing}
                  loadingText="Sorteando..."
                  onClick={handleDrawGroup}
                >
                  <GiftIcon />
                  Fazer o sorteio
                </Button>
                <Text textAlign="center" fontSize="14px" color="fg.muted">
                  Mínimo de 3 pessoas. Depois do sorteio ninguém mais entra.
                </Text>
              </Flex>
            )}

            {(isOwner || isDrawn) && (
              <ProfileLink groupId={id ?? ""} name={me.name} />
            )}

            {isOwner && (
              <Button asChild variant="outline" borderColor="border.input" color="fg" h="52px">
                <NextLink href={`/grupo/${id}/editar`}>Editar grupo</NextLink>
              </Button>
            )}

            {!isOwner && !isDrawn && (
              <Button
                alignSelf="center"
                variant="plain"
                color="berry.700"
                size="md"
                mt="2"
                loading={leaving}
                onClick={handleLeaveGroup}
              >
                Sair do grupo
              </Button>
            )}
          </>
        )}
      </Page>
    </Flex>
  );
};

// "Conte do que você gosta": solid while it's the main thing left to do
function ProfileLink({ groupId, name, solid }: { groupId: string; name: string; solid?: boolean }) {
  return (
    <Link
      asChild
      display="flex"
      alignItems="center"
      gap="3.5"
      p="18px"
      minH="14"
      borderRadius="18px"
      textDecoration="none"
      bg={solid ? "pine.600" : "pine.100"}
      color={solid ? "white" : "pine.600"}
      _hover={{ textDecoration: "none", bg: solid ? "pine.700" : "pine.200" }}
    >
      <NextLink href={`/grupo/${groupId}/perfil`}>
        <Flex flex="1" flexDir="column" gap="0.5" minW="0">
          <Text fontWeight="800" fontSize={solid ? "18px" : "17px"}>
            {name}, conte do que você gosta
          </Text>
          <Text fontSize="15px" color={solid ? "pine.200" : "pine.500"}>
            Tamanho, calçado e dicas de presente.
          </Text>
        </Flex>
        <ChevronRight />
      </NextLink>
    </Link>
  );
}

export default Group;
