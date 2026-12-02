import { NextPage } from "next";
import { useRouter } from "next/router";
import { Text, Flex } from "@chakra-ui/react";

import { Header } from "../../components/Header";
import { HelpBox } from "../../components/HelpBox";
import { GroupForm, GroupFormValues } from "../../components/GroupForm";
import { callApi } from "../../services/api";

//PÁGINA CRIAÇÃO GRUPO
const NewGroup: NextPage = () => {
  const router = useRouter();

  const handleCreateGroup = async (values: GroupFormValues) => {
    const { id } = await callApi<{ id: string }>("/api/groups", "POST", values);
    router.replace(`/grupo/${id}`);
  };

  return (
    <Flex align="center" justify="center" flexDir="column" mb="56">
      <Header />
      <Flex w={["95vw", "25vw"]} flexDir="column" mt="8">
        <Text fontFamily="Roboto">Ótimo! Vamos criar o seu grupo.</Text>
        <HelpBox id="new-group" title="Criando o grupo">
          <Text>
            Só o nome do grupo, o seu nome e a senha são obrigatórios. Data,
            horário, local e valor aparecem para todos os participantes.
          </Text>
          <Text>
            A senha serve só para seus amigos entrarem no grupo. Use algo
            simples, porque você vai enviá-la junto com o código do convite.
          </Text>
          <Text>
            Você entra no grupo como organizador: é quem faz o sorteio e pode
            remover participantes antes dele.
          </Text>
        </HelpBox>
        {router.isReady && (
          <GroupForm
            initial={{ name: String(router.query.name ?? "") }}
            askOwnerName
            passwordLabel="Crie uma senha para seus amigos entrarem no grupo"
            submitLabel="Criar Grupo"
            onSubmit={handleCreateGroup}
          />
        )}
      </Flex>
    </Flex>
  );
};

export default NewGroup;
