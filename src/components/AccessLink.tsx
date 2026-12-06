import { useState } from "react";
import { Button, Flex, Icon, Text } from "@chakra-ui/react";
import { FiCopy, FiLink, FiSend } from "react-icons/fi";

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
    <Flex as="section" bg="bg.subtle" borderRadius="card" p="18px" flexDir="column" gap="3">
      <Flex gap="3" align="flex-start">
        <Icon boxSize="5" color="pine.600" flexShrink={0} mt="0.5">
          <FiLink />
        </Icon>
        <Flex flexDir="column" gap="1" fontSize="15px" lineHeight="1.45">
          <Text as="h2" fontFamily="body" fontSize="17px" fontWeight="800">
            Guarde seu link de acesso
          </Text>
          <Text color="fg.subtle">
            Seu lugar fica salvo só neste celular. Mande o link para você mesmo
            (no WhatsApp, por exemplo). Se o grupo sumir, é só abrir.
          </Text>
          <Text color="berry.700" fontWeight="700">
            Não envie para ninguém: quem abrir entra como você.
          </Text>
        </Flex>
      </Flex>
      <Flex gap="2.5">
        <Button flex="1" variant="outline" borderColor="pine.600" bg="bg.card" disabled={busy} onClick={handleSend}>
          <Icon boxSize="4">
            <FiSend />
          </Icon>
          Enviar para mim
        </Button>
        <Button variant="outline" borderColor="border.input" color="fg" disabled={busy} onClick={handleCopy}>
          <Icon boxSize="4">
            <FiCopy />
          </Icon>
          {copied ? "Copiado!" : "Copiar"}
        </Button>
      </Flex>
    </Flex>
  );
}
