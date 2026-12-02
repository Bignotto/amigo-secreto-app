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

//PÁGINA DO GRUPO
const Group: NextPage = () => {
  const router = useRouter();
  const [showFriend, setShowFriend] = useState(false);
  const [drawing, setDrawing] = useState(false);

  const id = router.query.group_id?.toString().toUpperCase();
  const { group, members, password, me, drawnMember, isOwner, isDrawn } =
    useGroup(id);

  // Not a member (or was removed): send to the invite page
  useEffect(() => {
    if (group && members === null) router.replace(`/grupo/invite/${id}`);
  }, [group, members, id, router]);

  const handleDrawGroup = async () => {
    if (!confirm("Sortear o grupo? Depois disso ninguém mais pode entrar."))
      return;
    setDrawing(true);
    try {
      await callApi(`/api/groups/${id}/draw`, "POST");
    } catch (e) {
      alert((e as Error).message);
    }
    setDrawing(false);
  };

  if (group === null) {
    return (
      <Flex align="center" justify="center" flexDir="column">
        <Header />
        <Flex w={["95vw", "25vw"]} flexDir="column" gap="3">
          <Text>Grupo {id} não encontrado.</Text>
          <Link asChild color="blue.300">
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
            {!isDrawn && <Invite code={id ?? ""} pass={password ?? ""} />}
            <GroupInfo
              name={group.name}
              value={group.value}
              date={group.date}
              time={group.time}
              place={group.where}
            />
            {isDrawn && (
              <Flex flexDir="column" mb="3">
                <Text>O sorteio foi realizado!</Text>
                <Button bg="red.600" onClick={() => setShowFriend(!showFriend)}>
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

            <Button
              bg="orange.300"
              color="gray.800"
              onClick={() => router.push(`/grupo/${id}/perfil`)}
            >
              {me.name}, conte mais sobre você!
            </Button>

            {isOwner && !isDrawn && (
              <Button
                width="100%"
                bg="red.600"
                mt="3"
                loading={drawing}
                onClick={handleDrawGroup}
              >
                SORTEAR GRUPO
              </Button>
            )}

            <FriendsList
              groupId={id ?? ""}
              groupName={group.name}
              members={members}
              ownerUid={group.ownerUid}
              canRemove={isOwner && !isDrawn}
            />
          </>
        )}
      </Flex>
    </Flex>
  );
};

export default Group;
