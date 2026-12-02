import { FormEvent, useState } from "react";
import { NextPage } from "next";
import { useRouter } from "next/router";
import { Text, Flex, Input, Button } from "@chakra-ui/react";

import { Header } from "../../components/Header";
import { HelpBox } from "../../components/HelpBox";
import { callApi } from "../../services/api";

function NewGroupForm({ initialName }: { initialName: string }) {
  const router = useRouter();

  const [name, setName] = useState(initialName);
  const [ownerName, setOwnerName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [where, setWhere] = useState("");
  const [value, setValue] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const handleCreateGroup = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const { id } = await callApi<{ id: string }>("/api/groups", "POST", {
        name,
        ownerName,
        date,
        time,
        where,
        value,
        password,
      });
      router.replace(`/grupo/${id}`);
    } catch (e) {
      alert((e as Error).message);
      setSaving(false);
    }
  };

  return (
    <Flex width="100%" as="form" flexDir="column" onSubmit={handleCreateGroup}>
      <Text mt="5" fontFamily="Roboto">
        Nome do grupo
      </Text>
      <Input
        placeholder="Nome do grupo"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <Text mt="5" fontFamily="Roboto">
        Como você se chama?
      </Text>
      <Input
        placeholder="Como seus amigos te conhecem?"
        value={ownerName}
        onChange={(event) => setOwnerName(event.target.value)}
      />
      <Text mt="5" fontFamily="Roboto">
        Quando vai ser a revelação?
      </Text>
      <Input
        placeholder="24/12/2026"
        value={date}
        onChange={(event) => setDate(event.target.value)}
      />
      <Text mt="5" fontFamily="Roboto">
        Em qual horário?
      </Text>
      <Input
        placeholder="20hs"
        value={time}
        onChange={(event) => setTime(event.target.value)}
      />
      <Text mt="5" fontFamily="Roboto">
        Onde vai ser a revelação?
      </Text>
      <Input
        placeholder="Onde?"
        value={where}
        onChange={(event) => setWhere(event.target.value)}
      />
      <Text mt="5" fontFamily="Roboto">
        Qual vai ser o valor médio dos presentes?
      </Text>
      <Input
        placeholder="Valor?"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <Text mt="5" fontFamily="Roboto">
        Crie uma senha para seus amigos entrarem no grupo
      </Text>
      <Input
        placeholder="Senha fácil"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <Button type="submit" bg="blue.600" mt="4" loading={saving}>
        Criar Grupo
      </Button>
    </Flex>
  );
}

//PÁGINA CRIAÇÃO GRUPO
const NewGroup: NextPage = () => {
  const router = useRouter();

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
          <NewGroupForm initialName={String(router.query.name ?? "")} />
        )}
      </Flex>
    </Flex>
  );
};

export default NewGroup;
