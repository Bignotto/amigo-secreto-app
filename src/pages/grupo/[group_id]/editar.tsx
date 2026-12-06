import { useEffect, useState } from "react";
import { NextPage } from "next";
import { useRouter } from "next/router";
import { Button, Flex, Heading, Text } from "@chakra-ui/react";

import { Header } from "../../../components/Header";
import { GroupForm, GroupFormValues } from "../../../components/GroupForm";
import { Page } from "../../../components/ui";
import { useGroup } from "../../../hooks/useGroup";
import { callApi } from "../../../services/api";

const EditGroup: NextPage = () => {
  const router = useRouter();
  const id = router.query.group_id?.toString().toUpperCase();
  const { uid, group, password, isOwner } = useGroup(id);
  const [deleting, setDeleting] = useState(false);

  // Only the organizer edits; everyone else goes back to the group
  useEffect(() => {
    if (uid && group && !isOwner) router.replace(`/grupo/${id}`);
  }, [uid, group, isOwner, id, router]);

  const handleSave = async (values: GroupFormValues) => {
    await callApi(`/api/groups/${id}`, "PATCH", values);
    router.push(`/grupo/${id}`);
  };

  const handleDelete = async () => {
    if (
      !confirm(
        `Excluir o grupo "${group?.name}"? Todos os participantes perdem o acesso e o sorteio é apagado. Não dá para desfazer.`
      )
    )
      return;
    setDeleting(true);
    try {
      await callApi(`/api/groups/${id}`, "DELETE");
      router.replace("/");
    } catch (e) {
      alert((e as Error).message);
      setDeleting(false);
    }
  };

  return (
    <Flex flexDir="column">
      <Header backHref={`/grupo/${id ?? ""}`} backLabel="Grupo" />
      <Page gap="22px" pt="2">
        <Flex as="header" flexDir="column" gap="1.5">
          <Heading as="h1" fontFamily="heading" fontWeight="700" fontSize="32px" lineHeight="1.1" color="pine.600">
            Editar grupo
          </Heading>
          <Text color="fg.muted" fontSize="16px">
            As mudanças aparecem na hora para todos do grupo.
          </Text>
        </Flex>
        {!group || !isOwner || password === undefined ? (
          <Text color="fg.muted" textAlign="center" py="16">
            Carregando...
          </Text>
        ) : (
          <>
            <GroupForm
              initial={{
                name: group.name,
                date: group.date ?? "",
                time: group.time ?? "",
                where: group.where ?? "",
                value: group.value ?? "",
                password,
              }}
              askOwnerName={false}
              passwordLabel="Senha para entrar no grupo"
              passwordHint="Quem já está no grupo continua dentro. A senha nova vale para quem ainda vai entrar."
              submitLabel="Salvar alterações"
              onSubmit={handleSave}
            />

            <Flex
              as="section"
              mt="3"
              p="18px"
              flexDir="column"
              gap="2.5"
              borderWidth="2px"
              borderColor="berry.200"
              bg="berry.50"
              borderRadius="card"
            >
              <Heading as="h2" fontFamily="body" fontWeight="800" fontSize="17px" color="berry.700">
                Excluir grupo
              </Heading>
              <Text fontSize="15px" color="fg.subtle">
                Apaga o grupo, os participantes e o sorteio para todos. Não dá
                para desfazer.
              </Text>
              <Button
                variant="outline"
                borderColor="berry.600"
                color="berry.700"
                bg="bg.card"
                h="52px"
                _hover={{ bg: "berry.100" }}
                loading={deleting}
                onClick={handleDelete}
              >
                Excluir grupo
              </Button>
            </Flex>
          </>
        )}
      </Page>
    </Flex>
  );
};

export default EditGroup;
