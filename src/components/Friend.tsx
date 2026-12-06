import { useState } from "react";
import { Button, Flex, Heading, Text } from "@chakra-ui/react";

import { Member } from "../hooks/IGroup";
import { Card } from "./ui";

interface RevealProps {
  // Who this person drew. Undefined while the draw result is still loading.
  member?: Member;
}

function WrappedGift() {
  return (
    <svg width="168" height="168" viewBox="0 0 120 120" fill="none" role="img" aria-label="Presente embrulhado">
      <circle cx="60" cy="62" r="54" fill="#F3ECE0" />
      <rect x="24" y="52" width="72" height="50" rx="6" fill="#1F4D3A" />
      <rect x="18" y="38" width="84" height="18" rx="5" fill="#2A6A50" />
      <rect x="53" y="38" width="14" height="64" fill="#A8322D" />
      <path d="M60 38c-8-16-26-16-24-4 1 6 14 5 24 4zM60 38c8-16 26-16 24-4-1 6-14 5-24 4z" fill="#C2403A" />
      <circle cx="60" cy="38" r="5" fill="#8E2A26" />
      <path d="M100 18l2 4 4 1-4 2-2 4-2-4-4-2 4-1z" fill="#C99A3B" />
      <path d="M18 24l1.4 2.8 2.8.6-2.8 1.4-1.4 2.8-1.4-2.8-2.8-1.4 2.8-.6z" fill="#C99A3B" />
    </svg>
  );
}

function Ornament() {
  return (
    <svg width="64" height="10" viewBox="0 0 64 10" aria-hidden="true">
      <path d="M2 5h22M40 5h22" stroke="#C99A3B" strokeWidth="2" strokeLinecap="round" />
      <path d="M32 0l2 3 3 2-3 2-2 3-2-3-3-2 3-2z" fill="#C99A3B" />
    </svg>
  );
}

function SizeTile({ label, value }: { label: string; value: string }) {
  return (
    <Card p="4" gap="0.5" borderRadius="18px" flex="1" minW="0">
      <Text fontSize="14px" fontWeight="700" color="fg.muted">
        {label}
      </Text>
      <Text fontFamily="heading" fontWeight="700" fontSize="30px" lineHeight="1.2" truncate>
        {value}
      </Text>
    </Card>
  );
}

// The drawn person stays wrapped until this person taps, so nobody nearby sees
// it by accident; it can be wrapped again after.
export function SecretFriendReveal({ member }: RevealProps) {
  const [open, setOpen] = useState(false);

  if (!open || !member) {
    return (
      <Flex flexDir="column" gap="5">
        <Flex flexDir="column" align="center" gap="4" textAlign="center" pt="2">
          <WrappedGift />
          <Heading as="h2" fontFamily="heading" fontWeight="700" fontSize="34px" lineHeight="1.1" color="pine.600">
            O sorteio foi feito!
          </Heading>
          <Text fontSize="17px" color="fg.muted" maxW="300px">
            Só você vai ver quem tirou. Confira se ninguém está espiando a tela.
          </Text>
        </Flex>
        <Button
          colorPalette="berry"
          h="62px"
          borderRadius="16px"
          fontSize="20px"
          loading={!member}
          loadingText="Abrindo..."
          onClick={() => setOpen(true)}
        >
          Abrir meu presente
        </Button>
      </Flex>
    );
  }

  const { shoeSize, size, like, dontLike } = member.profile ?? {};
  const hasTips = !!(shoeSize || size || like || dontLike);

  return (
    <Flex flexDir="column" gap="4" aria-live="polite">
      <Flex
        bg="pine.600"
        color="white"
        borderRadius="24px"
        px="22px"
        pt="7"
        pb="26px"
        flexDir="column"
        align="center"
        gap="1.5"
        textAlign="center"
      >
        <Text fontSize="16px" fontWeight="700" color="pine.200">
          Seu amigo secreto é
        </Text>
        <Heading as="h2" fontFamily="heading" fontWeight="700" fontSize="52px" lineHeight="1.05" wordBreak="break-word">
          {member.name}
        </Heading>
        <Flex mt="2">
          <Ornament />
        </Flex>
      </Flex>

      {(shoeSize || size) && (
        <Flex gap="3">
          {shoeSize && <SizeTile label="Calça" value={shoeSize} />}
          {size && <SizeTile label="Veste" value={size} />}
        </Flex>
      )}

      {(like || dontLike) && (
        <Card gap="3.5" borderRadius="18px">
          {like && (
            <Flex flexDir="column" gap="1">
              <Text fontSize="14px" fontWeight="800" color="pine.600">
                Gosta de
              </Text>
              <Text fontSize="17px" whiteSpace="pre-line">
                {like}
              </Text>
            </Flex>
          )}
          {like && dontLike && <Flex h="1px" bg="sand.200" />}
          {dontLike && (
            <Flex flexDir="column" gap="1">
              <Text fontSize="14px" fontWeight="800" color="berry.700">
                Não gosta de
              </Text>
              <Text fontSize="17px" whiteSpace="pre-line">
                {dontLike}
              </Text>
            </Flex>
          )}
        </Card>
      )}

      {!hasTips && (
        <Card bg="bg.subtle" borderWidth="0">
          <Text fontSize="16px" color="fg.subtle">
            {member.name} ainda não contou do que gosta. Volte aqui mais perto
            da data: as dicas aparecem assim que a pessoa preencher.
          </Text>
        </Card>
      )}

      <Button
        variant="outline"
        borderColor="border.input"
        color="fg"
        h="52px"
        onClick={() => setOpen(false)}
      >
        Esconder de novo
      </Button>
    </Flex>
  );
}
