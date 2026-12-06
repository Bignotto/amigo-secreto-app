import { useEffect, useState } from "react";
import { NextPage } from "next";
import { useRouter } from "next/router";
import { Button, Flex, Text } from "@chakra-ui/react";

import { Header } from "../../../components/Header";
import { GroupForm, GroupFormValues } from "../../../components/GroupForm";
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
    <Flex align="center" justify="center" flexDir="column" mb="56">
      <Header />
      <Flex w={["95vw", "25vw"]} flexDir="column" mt="8">
        <Text>Editar o grupo</Text>
        {!group || !isOwner || password === undefined ? (
          <Text mt="4">Carregando...</Text>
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
              submitLabel="Salvar alterações"
              onSubmit={handleSave}
            />

            <Flex
              mt="12"
              p="4"
              flexDir="column"
              gap="2"
              borderWidth="1px"
              borderColor="berry.200"
              bg="berry.50"
              borderRadius="card"
            >
              <Text fontWeight="bold" color="berry.700">
                Excluir grupo
              </Text>
              <Text fontSize="sm" color="fg.muted">
                Apaga o grupo, os participantes e o sorteio para todos. Não dá
                para desfazer.
              </Text>
              <Button
                colorPalette="berry"
                loading={deleting}
                onClick={handleDelete}
              >
                Excluir grupo
              </Button>
            </Flex>
          </>
        )}
      </Flex>
    </Flex>
  );
};

export default EditGroup;
