import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";
import { Button, Flex, Grid, Heading, Text } from "@chakra-ui/react";

import { database } from "../services/firebase";
import { callApi } from "../services/api";
import { RecoveryRequest } from "../hooks/IGroup";
import { Avatar } from "./ui";

interface RecoveryRequestsProps {
  groupId: string;
  isDrawn: boolean;
}

// Organizer only: pending requests from participants who lost access.
export function RecoveryRequests({ groupId, isDrawn }: RecoveryRequestsProps) {
  const [requests, setRequests] = useState<RecoveryRequest[]>([]);
  const [busy, setBusy] = useState<string>();

  useEffect(() => {
    return onValue(
      ref(database, `recoveryRequests/${groupId}`),
      (snapshot) => {
        const value: Record<string, Omit<RecoveryRequest, "requester">> =
          snapshot.val() ?? {};
        setRequests(
          Object.entries(value)
            .map(([requester, request]) => ({ requester, ...request }))
            .filter((request) => request.status === "pending")
            .sort((a, b) => a.requestedAt - b.requestedAt)
        );
      },
      () => setRequests([])
    );
  }, [groupId]);

  const answer = async (request: RecoveryRequest, approve: boolean) => {
    const question = approve
      ? `Aprovar? Quem fez o pedido passa a ser ${request.memberName} neste grupo` +
        (isDrawn ? " e vai ver o amigo secreto que essa pessoa tirou." : ".") +
        " Só aprove se tiver confirmado com a própria pessoa."
      : `Recusar o pedido para voltar como ${request.memberName}?`;
    if (!confirm(question)) return;

    setBusy(request.requester);
    try {
      await callApi(`/api/groups/${groupId}/recovery/${request.requester}`, "POST", {
        approve,
      });
    } catch (e) {
      alert((e as Error).message);
    }
    setBusy(undefined);
  };

  if (!requests.length) return null;

  const count = requests.length;

  return (
    <Flex
      as="section"
      bg="gold.100"
      borderWidth="1px"
      borderColor="gold.300"
      borderRadius="22px"
      px="18px"
      py="5"
      flexDir="column"
      gap="3.5"
    >
      <Flex gap="3" align="flex-start">
        <Flex
          minW="7"
          h="7"
          px="2"
          borderRadius="full"
          bg="berry.600"
          color="white"
          fontWeight="800"
          fontSize="15px"
          align="center"
          justify="center"
          flexShrink={0}
          aria-hidden="true"
        >
          {count}
        </Flex>
        <Flex flexDir="column" gap="1">
          <Heading as="h2" fontFamily="heading" fontWeight="600" fontSize="21px" lineHeight="1.2">
            {count === 1 ? "Pedido para voltar ao grupo" : "Pedidos para voltar ao grupo"}
          </Heading>
          <Text fontSize="15px" lineHeight="1.45" color="gold.900">
            Alguém trocou de celular ou perdeu o acesso e pediu para voltar com
            o mesmo nome.{" "}
            <Text as="strong">Confirme com a própria pessoa antes de aprovar.</Text>
          </Text>
        </Flex>
      </Flex>

      {requests.map((request, index) => (
        <Flex key={request.requester} bg="bg.card" borderRadius="2xl" p="3.5" flexDir="column" gap="3">
          <Flex align="center" gap="3" minW="0">
            <Avatar name={request.memberName} index={index + 1} size="42px" />
            <Flex flexDir="column" minW="0">
              <Text fontWeight="800" fontSize="17px" truncate>
                Quer voltar como {request.memberName}
              </Text>
              <Text fontSize="14px" color="fg.muted">
                {new Date(request.requestedAt).toLocaleString("pt-BR", {
                  dateStyle: "short",
                  timeStyle: "short",
                })}
              </Text>
            </Flex>
          </Flex>
          <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="2.5">
            <Button
              size="md"
              variant="outline"
              borderColor="border.input"
              color="fg"
              disabled={!!busy}
              onClick={() => answer(request, false)}
            >
              Recusar
            </Button>
            <Button
              size="md"
              loading={busy === request.requester}
              disabled={!!busy}
              onClick={() => answer(request, true)}
            >
              Aprovar
            </Button>
          </Grid>
        </Flex>
      ))}

      {isDrawn && (
        <Text fontSize="14px" color="gold.900">
          O sorteio já foi feito: quem você aprovar passa a ver o amigo secreto
          que essa pessoa tirou.
        </Text>
      )}
    </Flex>
  );
}
