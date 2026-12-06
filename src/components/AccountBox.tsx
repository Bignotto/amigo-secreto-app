import { useState } from "react";
import { Button, Flex, Icon, Link, Text } from "@chakra-ui/react";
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
        <Text color="fg.muted" truncate>
          Grupos salvos na conta {email}
        </Text>
        <Button
          variant="outline"
          size="xs"
          borderColor="border.input"
          color="fg.muted"
          flexShrink={0}
          onClick={signOut}
        >
          Sair da conta
        </Button>
      </Flex>
    );
  }

  return (
    <Flex mt="4" p="3" flexDir="column" bg="bg.card" borderWidth="1px" borderColor="border" borderRadius="control" gap="2">
      <Text fontSize="sm" color="fg.muted">
        Seus grupos ficam salvos neste navegador. Entre com o Google para não
        perdê-los e acessá-los em outros aparelhos.
      </Text>
      <Button variant="outline" borderColor="border.input" bg="bg.card" color="fg" loading={busy} onClick={handleGoogle}>
        <Icon boxSize="5">
          <FcGoogle />
        </Icon>
        Entrar com Google
      </Button>
      <Link href="/privacidade" fontSize="xs" color="fg.muted" alignSelf="center">
        Como usamos seus dados
      </Link>
    </Flex>
  );
}
