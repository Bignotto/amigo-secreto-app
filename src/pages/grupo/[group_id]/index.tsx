import { useEffect, useState } from "react";
import { NextPage } from "next";
import NextLink from "next/link";
import { Text, Flex, Button, Link } from "@chakra-ui/react";
import { useRouter } from "next/router";

import { useGroup } from "../../../hooks/useGroup";
import { callApi } from "../../../services/api";
import { Header } from "../../../components/Header";
import { Invite } from "../../../components/Invite";
import { Group as GroupInfo } from "../../../components/Group";
import { FriendsList } from "../../../components/FriendsList";
import { FriendInfo } from "../../../components/Friend";
import { HelpBox } from "../../../components/HelpBox";
import { RecoveryRequests } from "../../../components/RecoveryRequests";
import { AccessLink } from "../../../components/AccessLink";
import { useAuth } from "../../../contexts/AuthContext";
import { similarNameGroups } from "../../../services/duplicates";

//PÁGINA DO GRUPO
const Group: NextPage = () => {
  const router = useRouter();
  const [showFriend, setShowFriend] = useState(false);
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

  if (group === null) {
    return (
      <Flex align="center" justify="center" flexDir="column">
        <Header />
        <Flex w={["95vw", "25vw"]} flexDir="column" gap="3">
          <Text>Grupo {id} não encontrado.</Text>
          <Link asChild color="pine.600">
            <NextLink href="/">Voltar para o início</NextLink>
          </Link>
        </Flex>
      </Flex>
    );
  }

  return (
    <Flex align="center" justify="center" flexDir="column" mb="56">
      <Header />

      <Flex w={["95vw", "25vw"]} flexDir="column">
        {!group || !members || !me ? (
          <Text>Carregando...</Text>
        ) : (
          <>
            {isOwner && <RecoveryRequests groupId={id ?? ""} isDrawn={isDrawn} />}
            {!isDrawn && (
              <Invite
                code={id ?? ""}
                pass={password ?? ""}
                groupName={group.name}
              />
            )}
            <GroupInfo
              name={group.name}
              value={group.value}
              date={group.date}
              time={group.time}
              place={group.where}
            />
            {isDrawn ? (
              <HelpBox id="group-drawn" title="O sorteio foi feito">
                <Text>
                  Só você vê quem tirou. Ninguém mais sabe, nem quem organizou o
                  grupo.
                </Text>
                <Text>
                  Toque em &quot;Ver meu Amigo Secreto&quot; para ver o nome e o
                  que a pessoa contou que gosta. O grupo fica salvo em
                  &quot;Meus grupos&quot;, na tela inicial.
                </Text>
              </HelpBox>
            ) : isOwner ? (
              <HelpBox id="group-owner" title="Você organiza este grupo">
                <Text>
                  Toque em &quot;Enviar convite&quot; para mandar o link, o
                  código e a senha para seus amigos pelo WhatsApp ou outro app.
                </Text>
                <Text>
                  Quando todos tiverem entrado, toque em &quot;Sortear
                  grupo&quot;. São precisos pelo menos 3 participantes, e
                  depois do sorteio ninguém mais pode entrar.
                </Text>
                <Text>
                  Alguém entrou por engano? Use o X ao lado do nome para
                  remover a pessoa antes do sorteio. Em &quot;Editar
                  grupo&quot; você muda a data, o local, a senha ou exclui o
                  grupo.
                </Text>
              </HelpBox>
            ) : (
              <HelpBox id="group-member" title="Aguardando o sorteio">
                <Text>
                  Quem organizou o grupo vai fazer o sorteio quando todos
                  tiverem entrado. Volte aqui depois para ver quem você tirou.
                </Text>
                <Text>
                  Enquanto isso, conte do que você gosta para ajudar quem te
                  tirar a escolher o presente.
                </Text>
              </HelpBox>
            )}
            {isDrawn && (
              <Flex flexDir="column" mb="3">
                <Text>O sorteio foi realizado!</Text>
                <Button colorPalette="berry" onClick={() => setShowFriend(!showFriend)}>
                  Ver meu Amigo Secreto!
                </Button>
                {showFriend && drawnMember && (
                  <>
                    <FriendInfo member={drawnMember} />
                    <Text>
                      Você pode voltar aqui quando quiser: o grupo fica salvo em
                      &quot;Meus grupos&quot;, na tela inicial.
                    </Text>
                  </>
                )}
              </Flex>
            )}

            {isAnonymous && (
              <AccessLink groupId={id ?? ""} groupName={group.name} />
            )}

            <Button
              colorPalette="pine"
              variant="subtle"
              onClick={() => router.push(`/grupo/${id}/perfil`)}
            >
              {me.name}, conte mais sobre você!
            </Button>

            {duplicates.length > 0 && (
              <Flex mt="3" p="3" flexDir="column" gap="1" bg="gold.100" borderWidth="1px" borderColor="gold.300" color="gold.900" borderRadius="control">
                <Text fontWeight="bold">Alguém entrou duas vezes?</Text>
                <Text fontSize="sm" color="fg.muted">
                  {duplicateList}: nomes parecidos. Pode ser a mesma pessoa que
                  entrou de novo por outro navegador. Confirme com ela e remova
                  o nome que sobrou (no X da lista) antes de sortear. Senão,
                  alguém vai tirar uma pessoa que não existe.
                </Text>
              </Flex>
            )}

            {isOwner && !isDrawn && (
              <Button
                width="100%"
                colorPalette="berry"
                mt="3"
                loading={drawing}
                onClick={handleDrawGroup}
              >
                SORTEAR GRUPO
              </Button>
            )}

            {isOwner && (
              <Button
                width="100%"
                mt="3"
                variant="outline"
                borderColor="border.input"
                onClick={() => router.push(`/grupo/${id}/editar`)}
              >
                Editar grupo
              </Button>
            )}

            <FriendsList
              groupId={id ?? ""}
              groupName={group.name}
              members={members}
              ownerUid={group.ownerUid}
              canRemove={isOwner && !isDrawn}
              flagged={flagged}
            />

            {!isOwner && !isDrawn && (
              <Button
                mt="8"
                variant="plain"
                color="berry.700"
                loading={leaving}
                onClick={handleLeaveGroup}
              >
                Sair do grupo
              </Button>
            )}
          </>
        )}
      </Flex>
    </Flex>
  );
};

export default Group;
