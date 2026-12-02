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
    <Flex mt="3" mb="3" borderRadius="8" bg="white" justify="center">
      <Flex justify="center" flexDir="column" w="100%" px="4">
        <Flex mt="3" justify="center">
          <Text
            fontFamily="Roboto"
            color="black"
            fontWeight="bold"
            fontSize="20px"
          >
            Código do Convite:
          </Text>
        </Flex>
        <Flex justify="center">
          <Text
            fontFamily="Roboto Mono"
            fontSize="52px"
            color="black"
            fontWeight="bold"
          >
            {code}
          </Text>
        </Flex>
        <Flex justify="center" mt="-4" mb="3">
          <Text
            fontFamily="Roboto Mono"
            fontWeight="bold"
            color="gray.900"
            fontSize="smaller"
          >
            Senha: {pass}
          </Text>
        </Flex>
        <Flex gap="2" mb="4">
          <Button
            flex="1"
            bg="green.600"
            color="white"
            _hover={{ bg: "green.700" }}
            onClick={handleShare}
          >
            <Icon boxSize="4">
              <FiShare2 />
            </Icon>
            Enviar convite
          </Button>
          <Button
            variant="outline"
            borderColor="gray.300"
            color="gray.800"
            _hover={{ bg: "gray.100" }}
            onClick={handleCopy}
          >
            <Icon boxSize="4">
              <FiCopy />
            </Icon>
            {copied ? "Copiado!" : "Copiar"}
          </Button>
        </Flex>
      </Flex>
    </Flex>
  );
}
