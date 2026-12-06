import { ReactNode, useState } from "react";
import { NextPage } from "next";
import NextLink from "next/link";
import { Button, chakra, Flex, Grid, Heading, Link, Text } from "@chakra-ui/react";

import { Header } from "../components/Header";
import { resetHelp } from "../components/HelpBox";
import { Page } from "../components/ui";

const STEPS = {
  organizer: [
    'Na tela inicial, dê um nome ao grupo e toque em "Criar grupo".',
    "Diga seu nome e invente uma senha fácil. Data, horário, local e valor dos presentes são opcionais.",
    'Na página do grupo, toque em "Enviar convite" para mandar o link, o código e a senha pelo WhatsApp.',
    'Com todos dentro, toque em "Fazer o sorteio". São precisas pelo menos 3 pessoas, e depois ninguém mais entra.',
  ],
  guest: [
    'Abra o link do convite ou digite o código em "Recebeu um convite?", na tela inicial.',
    "Diga como a família te chama e a senha que veio junto no convite.",
    'Toque em "conte do que você gosta" e diga seu tamanho, o número que calça e do que gosta ou não gosta.',
    'Depois do sorteio, volte ao grupo e toque em "Abrir meu presente".',
  ],
};

const WHO_SEES = [
  ["Quem você tirou", "Só você. Nem quem organizou o grupo consegue ver o resultado dos outros."],
  ["Seu nome e suas dicas de presente", "Todos os participantes do grupo."],
  ["Senha do grupo", "Só quem já está no grupo, para poder convidar outras pessoas."],
  ["Nome, data e local do grupo", "Quem tiver o código do convite."],
];

const FAQ = [
  [
    "Alguém entrou com o nome errado ou por engano.",
    "Antes do sorteio, quem organizou toca no X ao lado do nome. A pessoa pode entrar de novo com o nome certo.",
  ],
  [
    "Preciso mudar a data, o local ou a senha.",
    'Quem organizou toca em "Editar grupo" na página do grupo, a qualquer momento. Lá também dá para excluir o grupo.',
  ],
  [
    "Quero sair de um grupo.",
    'Antes do sorteio, toque em "Sair do grupo" no fim da página do grupo. Depois do sorteio não dá mais, porque alguém já tirou você.',
  ],
  [
    "Errei a senha várias vezes e não consigo entrar.",
    "Por segurança, depois de 5 tentativas erradas é preciso esperar 15 minutos. Confira a senha com quem organizou.",
  ],
  [
    "Alguém ainda não entrou e o sorteio já foi feito.",
    "Depois do sorteio o grupo fica fechado. Será preciso criar um grupo novo com todos.",
  ],
  [
    "Troquei de celular e meus grupos sumiram.",
    'Se você tinha entrado com o Google, entre com a mesma conta e eles voltam. Se guardou o seu link de acesso, é só abri-lo. Senão, abra o convite do grupo e toque em "Já participo deste grupo".',
  ],
  [
    "Perdi o código ou a senha do grupo.",
    "Peça a quem organizou ou a qualquer participante: o código e a senha aparecem na página do grupo até o sorteio.",
  ],
];

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <Heading as="h2" fontFamily="heading" fontWeight="600" fontSize="22px" px="1">
      {children}
    </Heading>
  );
}

const cardStyle = {
  bg: "bg.card",
  borderWidth: "1px",
  borderColor: "border",
  borderRadius: "card",
  overflow: "hidden",
} as const;

const Instructions: NextPage = () => {
  const [helpReset, setHelpReset] = useState(false);
  const [tab, setTab] = useState<"organizer" | "guest">("organizer");
  const accent = tab === "organizer" ? "berry.600" : "pine.600";

  return (
    <Flex flexDir="column">
      <Header />
      <Page gap="6" pt="2">
        <Flex as="header" flexDir="column" gap="2">
          <Heading as="h1" fontFamily="heading" fontWeight="700" fontSize="34px" lineHeight="1.1" color="pine.600">
            Como funciona
          </Heading>
          <Text fontSize="17px" color="fg.muted">
            O sorteio é feito pela internet. Ninguém instala aplicativo, cria
            conta ou confirma e-mail, e cada pessoa vê só quem tirou.
          </Text>
        </Flex>

        <Flex as="section" flexDir="column" gap="3.5">
          <Grid
            role="tablist"
            aria-label="Passo a passo"
            templateColumns="repeat(2, minmax(0, 1fr))"
            gap="1"
            bg="sand.200"
            borderRadius="2xl"
            p="1"
          >
            {(
              [
                ["organizer", "Vou organizar"],
                ["guest", "Fui convidado"],
              ] as const
            ).map(([id, label]) => {
              const selected = tab === id;
              return (
                <Button
                  key={id}
                  role="tab"
                  id={`tab-${id}`}
                  aria-selected={selected}
                  aria-controls="steps-panel"
                  size="md"
                  borderRadius="xl"
                  bg={selected ? "bg.card" : "transparent"}
                  color={selected ? "pine.600" : "fg.muted"}
                  boxShadow={selected ? "0 1px 3px rgba(42,33,28,0.15)" : "none"}
                  _hover={{ bg: selected ? "bg.card" : "sand.300" }}
                  onClick={() => setTab(id)}
                >
                  {label}
                </Button>
              );
            })}
          </Grid>
          <Flex
            as="ol"
            id="steps-panel"
            role="tabpanel"
            aria-labelledby={`tab-${tab}`}
            listStyleType="none"
            flexDir="column"
            gap="4"
            p="18px"
            {...cardStyle}
          >
            {STEPS[tab].map((step, index) => (
              <Flex as="li" key={step} gap="3.5" align="flex-start">
                <Flex
                  w="8"
                  h="8"
                  flexShrink={0}
                  borderRadius="full"
                  bg={accent}
                  color="white"
                  fontWeight="800"
                  align="center"
                  justify="center"
                >
                  {index + 1}
                </Flex>
                <Text fontSize="16px" pt="1">
                  {step}
                </Text>
              </Flex>
            ))}
          </Flex>
        </Flex>

        <Flex as="section" flexDir="column" gap="2.5">
          <SectionTitle>Quem vê o quê</SectionTitle>
          <chakra.dl m="0" {...cardStyle}>
            {WHO_SEES.map(([what, who], index) => (
              <Flex
                key={what}
                flexDir="column"
                gap="0.5"
                px="18px"
                py="3.5"
                borderTopWidth={index ? "1px" : "0"}
                borderColor="sand.200"
              >
                <chakra.dt fontWeight="800" fontSize="16px">
                  {what}
                </chakra.dt>
                <chakra.dd m="0" fontSize="15px" color="fg.muted">
                  {who}
                </chakra.dd>
              </Flex>
            ))}
          </chakra.dl>
          <Link asChild color="pine.600" fontSize="15px" px="1" py="1">
            <NextLink href="/privacidade">Leia a política de privacidade completa</NextLink>
          </Link>
        </Flex>

        <Flex as="section" bg="bg.subtle" borderRadius="card" p="18px" flexDir="column" gap="1.5">
          <Heading as="h2" fontFamily="body" fontWeight="800" fontSize="17px">
            Seus grupos ficam salvos
          </Heading>
          <Text fontSize="15px" color="fg.subtle">
            Os grupos que você cria ou dos quais participa aparecem em
            &quot;Meus grupos&quot;, na tela inicial. Sem login, eles ficam só
            neste navegador: se limpar os dados ou trocar de aparelho, eles se
            perdem. Toque em &quot;Entrar com Google&quot; para guardá-los na
            sua conta e vê-los em qualquer aparelho.
          </Text>
        </Flex>

        <Flex as="section" flexDir="column" gap="2.5">
          <SectionTitle>Dúvidas frequentes</SectionTitle>
          <Flex flexDir="column" {...cardStyle}>
            {FAQ.map(([question, answer], index) => (
              <chakra.details
                key={question}
                borderTopWidth={index ? "1px" : "0"}
                borderColor="sand.200"
                css={{
                  "& > summary::-webkit-details-marker": { display: "none" },
                  "&[open] .faq-sign": { transform: "rotate(45deg)" },
                }}
              >
                <chakra.summary
                  listStyleType="none"
                  minH="14"
                  px="18px"
                  py="3.5"
                  display="flex"
                  alignItems="center"
                  gap="3"
                  fontWeight="800"
                  fontSize="16px"
                  cursor="pointer"
                  _hover={{ bg: "sand.50" }}
                >
                  <Text as="span" flex="1">
                    {question}
                  </Text>
                  <Text
                    as="span"
                    className="faq-sign"
                    fontSize="24px"
                    fontWeight="700"
                    color="pine.600"
                    lineHeight="1"
                    transition="transform 0.15s"
                    aria-hidden="true"
                  >
                    +
                  </Text>
                </chakra.summary>
                <Text px="18px" pb="4" fontSize="15px" color="fg.subtle">
                  {answer}
                </Text>
              </chakra.details>
            ))}
          </Flex>
        </Flex>

        <Flex flexDir="column" gap="1.5" align="center">
          <Button
            w="100%"
            variant="outline"
            borderColor="border.input"
            color="fg"
            h="52px"
            onClick={() => {
              resetHelp();
              setHelpReset(true);
            }}
          >
            {helpReset ? "Pronto! As dicas vão aparecer de novo." : "Mostrar as dicas de novo"}
          </Button>
          <Link asChild color="pine.600" p="3">
            <NextLink href="/">Voltar para o início</NextLink>
          </Link>
        </Flex>
      </Page>
    </Flex>
  );
};

export default Instructions;
