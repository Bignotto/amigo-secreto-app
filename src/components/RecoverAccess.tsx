import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/router";
import { onValue, ref } from "firebase/database";
import { Button, Flex, Grid, Heading, Input, Text } from "@chakra-ui/react";

import { database } from "../services/firebase";
import { callApi } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { RecoveryRequest } from "../hooks/IGroup";
import { Card, Field, Notice } from "./ui";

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
      <Card align="center" textAlign="center" gap="2.5" borderRadius="22px" py="6">
        <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true">
          <circle cx="28" cy="28" r="27" fill="#E6EFE9" />
          <path d="M18 29l7 7 13-15" stroke="#1F4D3A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Heading as="h2" fontFamily="heading" fontWeight="600" fontSize="22px">
          Pedido enviado
        </Heading>
        <Text color="fg.subtle">
          Você pediu para voltar como <strong>{request.memberName}</strong>.
          Avise {organizer} para abrir o grupo e aprovar. Esta tela abre o grupo
          sozinha quando o pedido for aprovado.
        </Text>
        <Button variant="plain" size="md" textDecoration="underline" onClick={() => setOpen(true)}>
          Escolhi o nome errado
        </Button>
      </Card>
    );
  }

  if (!open) {
    return (
      <Flex flexDir="column" gap="2.5" mt="3" pt="5" borderTopWidth="1px" borderColor="border">
        {request?.status === "rejected" && (
          <Notice>
            <Text>
              Seu pedido para voltar como {request.memberName} foi recusado.
              Fale com quem organizou o grupo.
            </Text>
          </Notice>
        )}
        <Text fontSize="15px" color="fg.muted">
          Já tinha entrado neste grupo e ele sumiu do celular? Não entre de
          novo: recupere seu lugar.
        </Text>
        <Button variant="outline" borderColor="border.input" color="fg" onClick={() => setOpen(true)}>
          Já participo deste grupo
        </Button>
      </Flex>
    );
  }

  const step = candidates ? 2 : 1;

  return (
    <Card as="section" gap="4" borderRadius="22px">
      <Flex flexDir="column" gap="2.5">
        <Grid templateColumns="repeat(3, minmax(0, 1fr))" gap="1.5" aria-hidden="true">
          {[1, 2, 3].map((i) => (
            <Flex key={i} h="1.5" borderRadius="full" bg={i <= step ? "pine.600" : "sand.300"} />
          ))}
        </Grid>
        <Text fontSize="14px" fontWeight="800" color="fg.muted">
          Passo {step} de 3
        </Text>
        <Heading as="h2" fontFamily="heading" fontWeight="700" fontSize="26px" color="pine.600">
          Recuperar meu lugar
        </Heading>
      </Flex>
      {!candidates ? (
        <Flex as="form" flexDir="column" gap="3" onSubmit={handlePassword}>
          <Field
            label="Senha do grupo"
            htmlFor="recover-password"
            hint="Com a senha, você vê a lista de participantes e escolhe o seu nome."
          >
            <Input
              id="recover-password"
              placeholder="A mesma do convite"
              autoCapitalize="none"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
          <Button type="submit" loading={busy}>
            Continuar
          </Button>
        </Flex>
      ) : (
        <Flex flexDir="column" gap="2.5">
          <Text fontWeight="800" fontSize="17px">
            Qual destes é você?
          </Text>
          {candidates.length === 0 && (
            <Text color="fg.muted">Não há participantes para recuperar.</Text>
          )}
          <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="2.5">
            {candidates.map((candidate) => (
              <Button
                key={candidate.uid}
                variant="outline"
                borderColor="border"
                color="fg"
                fontWeight="700"
                justifyContent="flex-start"
                px="4"
                disabled={busy}
                onClick={() => handleChoose(candidate)}
              >
                <Text truncate>{candidate.name}</Text>
              </Button>
            ))}
          </Grid>
          <Text fontSize="14px" color="fg.muted">
            {organizer} recebe o pedido e precisa aprovar. Você organizou o
            grupo e perdeu o acesso? Abra o seu link de acesso pessoal, se o
            guardou, ou escreva para o suporte pelo e-mail da página de
            privacidade.
          </Text>
        </Flex>
      )}
      <Button variant="plain" size="md" color="fg.muted" onClick={() => setOpen(false)}>
        Cancelar
      </Button>
    </Card>
  );
}
