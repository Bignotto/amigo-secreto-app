import { useState } from "react";
import { Button, Flex, Icon, Text } from "@chakra-ui/react";
import { FiCopy, FiSend } from "react-icons/fi";

import { callApi } from "../services/api";

interface AccessLinkProps {
  groupId: string;
  groupName: string;
}

async function accessMessage(groupId: string, groupName: string) {
  const { token } = await callApi<{ token: string }>(
    `/api/groups/${groupId}/access-link`,
    "POST"
  );
  const link = `${window.location.origin}/grupo/${groupId}/voltar#${token}`;
  return (
    `Meu acesso ao Amigo Secreto "${groupName}". Não compartilhe!\n\n` +
    `Se o grupo sumir do app, abra este link:\n${link}`
  );
}

// For people without a Google account: their place in the group lives only in
// this browser, so offer a personal link that brings it back anywhere.
export function AccessLink({ groupId, groupName }: AccessLinkProps) {
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  // Native share sheet on phones (e.g. send to yourself on WhatsApp)
  const handleSend = async () => {
    setBusy(true);
    try {
      const text = await accessMessage(groupId, groupName);
      if (navigator.share) {
        await navigator.share({ text }).catch(() => {});
      } else {
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
      }
    } catch (e) {
      alert((e as Error).message);
    }
    setBusy(false);
  };

  const handleCopy = async () => {
    setBusy(true);
    try {
      await navigator.clipboard.writeText(await accessMessage(groupId, groupName));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      alert("Não foi possível copiar. Tente o botão Enviar para mim.");
    }
    setBusy(false);
  };

  return (
    <Flex mt="3" mb="3" p="3" flexDir="column" gap="2" bg="bg.card" borderWidth="1px" borderColor="border" borderRadius="control">
      <Text fontWeight="bold">Guarde seu link de acesso</Text>
      <Text fontSize="sm" color="fg.muted">
        Seu lugar no grupo fica salvo só neste navegador. Mande o link para você
        mesmo (no WhatsApp, por exemplo): se o grupo sumir do app, é só abrir o
        link para voltar. Não envie para ninguém: quem abrir entra no grupo como
        você.
      </Text>
      <Flex gap="2">
        <Button flex="1" colorPalette="pine" disabled={busy} onClick={handleSend}>
          <Icon boxSize="4">
            <FiSend />
          </Icon>
          Enviar para mim
        </Button>
        <Button variant="outline" borderColor="border.input" disabled={busy} onClick={handleCopy}>
          <Icon boxSize="4">
            <FiCopy />
          </Icon>
          {copied ? "Copiado!" : "Copiar"}
        </Button>
      </Flex>
    </Flex>
  );
}
