import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { onValue, ref } from "firebase/database";
import { Button, Flex, Input, Text } from "@chakra-ui/react";

import { database } from "../services/firebase";
import { callApi } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { RecoveryRequest } from "../hooks/IGroup";

interface Candidate {
  uid: string;
  name: string;
}

// This browser's recovery request for the group: undefined while loading,
// null when there is none.
export function useMyRecoveryRequest(groupId: string | undefined) {
  const { user } = useAuth();
  const uid = user?.uid;
  const [request, setRequest] = useState<RecoveryRequest | null>();

  useEffect(() => {
    if (!groupId || !uid) return;
    return onValue(
      ref(database, `recoveryRequests/${groupId}/${uid}`),
      (snapshot) =>
        setRequest(snapshot.exists() ? { requester: uid, ...snapshot.val() } : null),
      () => setRequest(null)
    );
  }, [groupId, uid]);

  // Approved: the organizer moved the participant to this uid
  const router = useRouter();
  useEffect(() => {
    if (!groupId || !uid) return;
    return onValue(ref(database, `userGroups/${uid}/${groupId}`), (snapshot) => {
      if (snapshot.exists()) router.replace(`/grupo/${groupId}`);
    });
  }, [groupId, uid, router]);

  return request;
}

interface RecoverAccessProps {
  groupId: string;
  request: RecoveryRequest | null | undefined;
}

// For people who already joined the group but lost access (another browser,
// cleared data, link opened inside WhatsApp...). They prove they know the
// group password, say which participant they are, and the organizer approves.
export function RecoverAccess({ groupId, request }: RecoverAccessProps) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [candidates, setCandidates] = useState<Candidate[]>();
  const [busy, setBusy] = useState(false);

  const organizer = ownerName || "quem organizou o grupo";

  const handlePassword = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      const data = await callApi<{ ownerName: string; members: Candidate[] }>(
        `/api/groups/${groupId}/recovery`,
        "POST",
        { password }
      );
      setOwnerName(data.ownerName);
      setCandidates(data.members);
    } catch (e) {
      alert((e as Error).message);
    }
    setBusy(false);
  };

  const handleChoose = async (candidate: Candidate) => {
    if (!confirm(`Pedir para voltar ao grupo como ${candidate.name}?`)) return;
    setBusy(true);
    try {
      await callApi(`/api/groups/${groupId}/recovery`, "POST", {
        password,
        memberUid: candidate.uid,
      });
      setOpen(false);
      setCandidates(undefined);
    } catch (e) {
      alert((e as Error).message);
    }
    setBusy(false);
  };

  if (request === undefined) return null;

  if (request?.status === "pending" && !open) {
    return (
      <Flex mt="5" p="3" flexDir="column" gap="2" bg="bg.card" borderWidth="1px" borderColor="border" borderRadius="control">
        <Text fontWeight="bold">Pedido enviado</Text>
        <Text fontSize="sm" color="fg.muted">
          Você pediu para voltar ao grupo como {request.memberName}. Avise{" "}
          {organizer} para abrir o grupo no app e aprovar. Esta página abre o
          grupo sozinha assim que o pedido for aprovado.
        </Text>
        <Button size="sm" variant="plain" color="fg.muted" onClick={() => setOpen(true)}>
          Escolhi o nome errado
        </Button>
      </Flex>
    );
  }

  if (!open) {
    return (
      <Flex mt="8" flexDir="column" gap="2">
        {request?.status === "rejected" && (
          <Text fontSize="sm" color="berry.700">
            Seu pedido para voltar como {request.memberName} foi recusado. Fale
            com quem organizou o grupo.
          </Text>
        )}
        <Text fontSize="sm" color="fg.muted">
          Já tinha entrado neste grupo e ele sumiu do app? Não entre de novo:
          recupere seu lugar.
        </Text>
        <Button variant="outline" borderColor="border.input" onClick={() => setOpen(true)}>
          Já participo deste grupo
        </Button>
      </Flex>
    );
  }

  return (
    <Flex mt="8" p="3" flexDir="column" gap="2" bg="bg.card" borderWidth="1px" borderColor="border" borderRadius="control">
      <Text fontWeight="bold">Recuperar meu lugar no grupo</Text>
      {!candidates ? (
        <Flex as="form" flexDir="column" gap="2" onSubmit={handlePassword}>
          <Text fontSize="sm" color="fg.muted">
            Digite a senha do grupo para ver a lista de participantes e escolher
            o seu nome.
          </Text>
          <Input
            placeholder="Senha do grupo"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <Button type="submit" colorPalette="pine" loading={busy}>
            Continuar
          </Button>
        </Flex>
      ) : (
        <>
          <Text fontSize="sm" color="fg.muted">
            Qual destes é você? {organizer} vai receber o pedido e precisa
            aprovar.
          </Text>
          {candidates.length === 0 && (
            <Text fontSize="sm">Não há participantes para recuperar.</Text>
          )}
          {candidates.map((candidate) => (
            <Button
              key={candidate.uid}
              variant="outline"
              borderColor="border.input"
              color="fg"
              justifyContent="flex-start"
              disabled={busy}
              onClick={() => handleChoose(candidate)}
            >
              {candidate.name}
            </Button>
          ))}
          <Text fontSize="xs" color="fg.muted">
            Você organizou o grupo e perdeu o acesso? Abra o seu link de acesso
            pessoal, se você o guardou, ou escreva para o suporte pelo e-mail
            na página de privacidade.
          </Text>
        </>
      )}
      <Button size="sm" variant="plain" color="fg.muted" onClick={() => setOpen(false)}>
        Cancelar
      </Button>
    </Flex>
  );
}
