import { useState } from "react";
import { Button, Flex, Icon, Text } from "@chakra-ui/react";
import { FcGoogle } from "react-icons/fc";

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
      <Flex mt="4" align="center" justify="space-between" gap="2" fontSize="sm">
        <Text color="gray.300" truncate>
          Grupos salvos na conta {email}
        </Text>
        <Button variant="plain" size="sm" color="blue.300" onClick={signOut}>
          Sair
        </Button>
      </Flex>
    );
  }

  return (
    <Flex mt="4" p="3" flexDir="column" bg="gray.800" borderRadius="6" gap="2">
      <Text fontSize="sm" color="gray.300">
        Seus grupos ficam salvos neste navegador. Entre com o Google para não
        perdê-los e acessá-los em outros aparelhos.
      </Text>
      <Button bg="gray.50" color="gray.900" loading={busy} onClick={handleGoogle}>
        <Icon boxSize="5">
          <FcGoogle />
        </Icon>
        Entrar com Google
      </Button>
    </Flex>
  );
}
