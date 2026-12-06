import { useState } from "react";
import { Text, Flex, Button, Icon } from "@chakra-ui/react";
import { FiCopy, FiShare2 } from "react-icons/fi";

interface InviteProps {
  code: string;
  pass: string;
  groupName: string;
}

function inviteMessage({ code, pass, groupName }: InviteProps) {
  const link = `${window.location.origin}/grupo/invite/${code}`;
  return (
    `Entre no nosso Amigo Secreto "${groupName}"!\n\n` +
    `${link}\n\n` +
    `Código: ${code}\nSenha: ${pass}`
  );
}

export function Invite(props: InviteProps) {
  const { code, pass } = props;
  const [copied, setCopied] = useState(false);

  // Native share sheet on phones; WhatsApp Web where it isn't available
  const handleShare = async () => {
    const text = inviteMessage(props);
    if (navigator.share) {
      try {
        await navigator.share({ text });
      } catch {
        // Share sheet closed: nothing to do
      }
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteMessage(props));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      alert("Não foi possível copiar. Envie o código e a senha manualmente.");
    }
  };

  return (
    <Flex
      as="section"
      bg="bg.card"
      borderWidth="2px"
      borderStyle="dashed"
      borderColor="gold.500"
      borderRadius="22px"
      px="5"
      py="22px"
      flexDir="column"
      align="center"
      gap="1"
      textAlign="center"
    >
      <Text as="h2" fontFamily="body" fontSize="16px" fontWeight="800" color="fg.muted" mb="1.5">
        Convite para a família
      </Text>
      <Text fontSize="14px" fontWeight="700" color="fg.muted">
        Código
      </Text>
      <Text fontFamily="mono" fontWeight="800" fontSize="46px" letterSpacing="8px" lineHeight="1.1">
        {code}
      </Text>
      <Text fontSize="16px" mt="1">
        Senha:{" "}
        <Text as="strong" fontFamily="mono">
          {pass}
        </Text>
      </Text>
      <Flex gap="2.5" w="100%" mt="4">
        <Button flex="1" onClick={handleShare}>
          <Icon boxSize="5">
            <FiShare2 />
          </Icon>
          Enviar convite
        </Button>
        <Button
          variant="outline"
          borderColor="border.input"
          color="fg"
          _hover={{ bg: "sand.200" }}
          onClick={handleCopy}
        >
          <Icon boxSize="4">
            <FiCopy />
          </Icon>
          {copied ? "Copiado!" : "Copiar"}
        </Button>
      </Flex>
    </Flex>
  );
}
