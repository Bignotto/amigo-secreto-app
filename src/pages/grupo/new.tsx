import { NextPage } from "next";
import { useRouter } from "next/router";
import { Flex, Heading, Text } from "@chakra-ui/react";

import { Header } from "../../components/Header";
import { GroupForm, GroupFormValues } from "../../components/GroupForm";
import { Page } from "../../components/ui";
import { callApi } from "../../services/api";

//PÁGINA CRIAÇÃO GRUPO
const NewGroup: NextPage = () => {
  const router = useRouter();

  const handleCreateGroup = async (values: GroupFormValues) => {
    const { id } = await callApi<{ id: string }>("/api/groups", "POST", values);
    router.replace(`/grupo/${id}`);
  };

  return (
    <Flex flexDir="column">
      <Header backHref="/" />
      <Page gap="22px" pt="2">
        <Flex as="header" flexDir="column" gap="1.5">
          <Heading as="h1" fontFamily="heading" fontWeight="700" fontSize="32px" lineHeight="1.1" color="pine.600">
            Novo grupo
          </Heading>
          <Text color="fg.muted" fontSize="16px">
            Só o nome do grupo, o seu nome e a senha são obrigatórios. Você
            entra como organizador: é quem faz o sorteio.
          </Text>
        </Flex>
        {router.isReady && (
          <GroupForm
            initial={{ name: String(router.query.name ?? "") }}
            askOwnerName
            passwordLabel="Invente uma senha fácil"
            passwordHint="Ela vai junto no convite, só para a família entrar. Pense numa palavra que até a vó consiga digitar."
            submitLabel="Criar grupo"
            submitPalette="berry"
            onSubmit={handleCreateGroup}
          />
        )}
      </Page>
    </Flex>
  );
};

export default NewGroup;
