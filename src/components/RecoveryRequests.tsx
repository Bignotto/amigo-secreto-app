import { useEffect, useState } from "react";
import { onValue, ref } from "firebase/database";
import { Button, Flex, Text } from "@chakra-ui/react";

import { database } from "../services/firebase";
import { callApi } from "../services/api";
import { RecoveryRequest } from "../hooks/IGroup";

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

  return (
    <Flex mb="3" p="3" flexDir="column" gap="2" bg="gold.100" borderWidth="1px" borderColor="gold.300" color="gold.900" borderRadius="control">
      <Text fontWeight="bold">Pedidos para voltar ao grupo</Text>
      <Text fontSize="sm" color="fg.muted">
        Alguém perdeu o acesso (trocou de navegador ou os dados foram apagados) e
        pediu para voltar com o mesmo nome. Confirme com a pessoa antes de
        aprovar.
      </Text>
      {requests.map((request) => (
        <Flex
          key={request.requester}
          align="center"
          justify="space-between"
          gap="2"
          p="2"
          bg="bg.card" borderWidth="1px" borderColor="border"
          borderRadius="control"
        >
          <Flex flexDir="column" minW="0">
            <Text truncate>{request.memberName}</Text>
            <Text fontSize="xs" color="fg.muted">
              {new Date(request.requestedAt).toLocaleString("pt-BR", {
                dateStyle: "short",
                timeStyle: "short",
              })}
            </Text>
          </Flex>
          <Flex gap="2" flexShrink={0}>
            <Button
              size="sm"
              variant="outline"
              borderColor="border.input"
              disabled={!!busy}
              onClick={() => answer(request, false)}
            >
              Recusar
            </Button>
            <Button
              size="sm"
              colorPalette="pine"
              loading={busy === request.requester}
              disabled={!!busy}
              onClick={() => answer(request, true)}
            >
              Aprovar
            </Button>
          </Flex>
        </Flex>
      ))}
    </Flex>
  );
}
