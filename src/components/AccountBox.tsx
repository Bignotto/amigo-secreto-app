import { useState } from "react";
import { Button, Flex, Icon, Link, Text } from "@chakra-ui/react";
import { FcGoogle } from "react-icons/fc";
import { FiCloud } from "react-icons/fi";

import { useAuth } from "../contexts/AuthContext";

export function AccountBox() {
  const { user, isAnonymous, email, signInWithGoogle, signOut } = useAuth();
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  const handleGoogle = async () => {
    setBusy(true);
    await signInWithGoogle();
    setBusy(false);
  };

  if (!isAnonymous) {
    return (
      <Flex align="center" justify="space-between" gap="3" fontSize="15px" px="1">
        <Text color="fg.muted" truncate>
          Grupos salvos na conta {email}
        </Text>
        <Button
          variant="outline"
          size="md"
          h="11"
          borderColor="border.input"
          color="fg"
          flexShrink={0}
          onClick={signOut}
        >
          Sair da conta
        </Button>
      </Flex>
    );
  }

  return (
    <Flex
      as="section"
      bg="bg.card"
      borderWidth="1px"
      borderColor="border"
      borderRadius="card"
      px="5"
      py="18px"
      flexDir="column"
      gap="3"
    >
      <Flex gap="3" align="flex-start">
        <Icon boxSize="5" color="pine.600" flexShrink={0} mt="0.5">
          <FiCloud />
        </Icon>
        <Text fontSize="15px" color="fg.subtle">
          Seus grupos ficam salvos só neste celular. Entre com o Google para não
          perder e ver em outros aparelhos.
        </Text>
      </Flex>
      <Button
        variant="outline"
        borderColor="border.input"
        bg="bg.card"
        color="fg"
        h="52px"
        loading={busy}
        onClick={handleGoogle}
      >
        <Icon boxSize="5">
          <FcGoogle />
        </Icon>
        Entrar com Google
      </Button>
      <Link href="/privacidade" fontSize="14px" color="fg.muted" alignSelf="center" p="1.5">
        Como usamos seus dados
      </Link>
    </Flex>
  );
}
