import { useEffect, useRef, useState } from "react";
import { NextPage } from "next";
import NextLink from "next/link";
import { useRouter } from "next/router";
import { Flex, Link, Text } from "@chakra-ui/react";

import { Header } from "../../../components/Header";
import { useAuth } from "../../../contexts/AuthContext";
import { callApi } from "../../../services/api";

// Personal access link: /grupo/{id}/voltar#{token}. The token goes in the
// fragment so it never reaches server logs. Moves the participant to whoever
// is signed in on this browser, then opens the group.
const Voltar: NextPage = () => {
  const router = useRouter();
  const { user } = useAuth();
  const id = router.query.group_id?.toString().toUpperCase();
  const [error, setError] = useState<string>();
  const started = useRef(false);

  useEffect(() => {
    if (!id || !user || started.current) return;
    started.current = true;

    const token = window.location.hash.slice(1);
    callApi(`/api/groups/${id}/restore`, "POST", { token })
      .then(() => router.replace(`/grupo/${id}`))
      .catch((e: Error) => setError(e.message));
  }, [id, user, router]);

  return (
    <Flex align="center" justify="center" flexDir="column">
      <Header />
      <Flex w={["95vw", "25vw"]} flexDir="column" gap="3">
        {error ? (
          <>
            <Text>{error}</Text>
            <Link asChild color="pine.600">
              <NextLink href={`/grupo/invite/${id}`}>Ir para o convite do grupo</NextLink>
            </Link>
          </>
        ) : (
          <Text>Recuperando seu acesso ao grupo...</Text>
        )}
      </Flex>
    </Flex>
  );
};

export default Voltar;
