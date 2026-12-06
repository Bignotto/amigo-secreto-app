import { useEffect, useRef, useState } from "react";
import { NextPage } from "next";
import NextLink from "next/link";
import { useRouter } from "next/router";
import { Button, Flex, Heading, Spinner, Text } from "@chakra-ui/react";

import { Header } from "../../../components/Header";
import { Page } from "../../../components/ui";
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
    <Flex flexDir="column" minH="100dvh">
      <Header backHref="/" backLabel="Início" />
      <Page flex="1" justify="center" align="center" textAlign="center" gap="4" px="7" pb="20">
        {error ? (
          <>
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <circle cx="32" cy="32" r="31" fill="#FBE9E6" />
              <path d="M27 37a7 7 0 009.9 0l5-5a7 7 0 00-9.9-9.9l-1.5 1.5M37 27a7 7 0 00-9.9 0l-5 5a7 7 0 009.9 9.9l1.5-1.5" stroke="#A8322D" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
            <Heading as="h1" fontFamily="heading" fontWeight="700" fontSize="28px" lineHeight="1.15">
              Este link não funcionou
            </Heading>
            <Text color="fg.muted">{error}</Text>
            <Text color="fg.muted">
              Peça ajuda a quem organizou ou recupere seu lugar pelo convite.
            </Text>
            <Button asChild w="100%" mt="2">
              <NextLink href={`/grupo/invite/${id}`}>Ir para o convite do grupo</NextLink>
            </Button>
          </>
        ) : (
          <>
            <Spinner size="xl" color="pine.600" borderWidth="5px" />
            <Heading as="h1" fontFamily="heading" fontWeight="700" fontSize="28px" lineHeight="1.15" color="pine.600">
              Recuperando seu lugar no grupo…
            </Heading>
            <Text color="fg.muted">Só um instante. O grupo abre sozinho.</Text>
          </>
        )}
      </Page>
    </Flex>
  );
};

export default Voltar;
