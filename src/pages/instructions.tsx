import { ReactNode, useState } from "react";
import { NextPage } from "next";
import NextLink from "next/link";
import { Button, Flex, Heading, Link, Text } from "@chakra-ui/react";

import { Header } from "../components/Header";
import { resetHelp } from "../components/HelpBox";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Flex as="section" flexDir="column" gap="2" mt="8">
      <Heading as="h2" size="md" color="berry.700">
        {title}
      </Heading>
      {children}
    </Flex>
  );
}

function Step({ n, children }: { n: number; children: ReactNode }) {
  return (
    <Flex gap="3" align="flex-start">
      <Flex
        flexShrink={0}
        boxSize="6"
        align="center"
        justify="center"
        borderRadius="full"
        bg="pine.600"
        color="white"
        fontSize="sm"
        fontWeight="bold"
      >
        {n}
      </Flex>
      <Text>{children}</Text>
    </Flex>
  );
}

function Question({ q, children }: { q: string; children: ReactNode }) {
  return (
    <Flex flexDir="column" gap="1" mt="2">
      <Text fontWeight="bold">{q}</Text>
      <Text color="fg.muted">{children}</Text>
    </Flex>
  );
}

const Instructions: NextPage = () => {
  const [helpReset, setHelpReset] = useState(false);

  return (
    <Flex align="center" justify="center" flexDir="column" mb="20">
      <Header />
      <Flex w={["95vw", "25vw"]} flexDir="column">
        <Heading as="h1" size="xl" mt="4">
          Como funciona
        </Heading>
        <Text mt="2">
          O Amigo Secreto faz o sorteio do seu grupo pela internet. Ninguém
          precisa instalar aplicativo, criar conta ou confirmar e-mail, e cada
          pessoa vê só quem ela tirou.
        </Text>

        <Section title="Para quem organiza">
          <Step n={1}>
            Na tela inicial, dê um nome ao grupo e toque em &quot;Criar
            Grupo&quot;.
          </Step>
          <Step n={2}>
            Diga seu nome e invente uma senha simples. Se quiser, informe a
            data, o horário, o local da revelação e o valor dos presentes.
          </Step>
          <Step n={3}>
            Na página do grupo, toque em &quot;Enviar convite&quot; para mandar
            o link, o código e a senha para seus amigos pelo WhatsApp ou outro
            app.
          </Step>
          <Step n={4}>
            Quando todos tiverem entrado, toque em &quot;Sortear grupo&quot;. São
            precisos pelo menos 3 participantes, e depois do sorteio ninguém
            mais pode entrar.
          </Step>
        </Section>

        <Section title="Para quem foi convidado">
          <Step n={1}>
            Na tela inicial, digite o código do convite em &quot;Entrar no
            grupo&quot;.
          </Step>
          <Step n={2}>
            Informe seu nome e a senha que você recebeu de quem organizou.
          </Step>
          <Step n={3}>
            Toque em &quot;conte mais sobre você&quot; e diga seu tamanho, o
            número que calça e do que gosta ou não gosta. Isso ajuda quem te
            tirar a escolher o presente.
          </Step>
          <Step n={4}>
            Depois do sorteio, volte ao grupo e toque em &quot;Ver meu Amigo
            Secreto&quot;.
          </Step>
        </Section>

        <Section title="Seus grupos ficam salvos">
          <Text>
            Os grupos que você cria ou dos quais participa aparecem em
            &quot;Meus grupos&quot;, na tela inicial. Você pode participar de
            vários ao mesmo tempo e voltar quando quiser para ver quem tirou.
          </Text>
          <Text>
            Sem login, eles ficam guardados neste navegador. Se você limpar os
            dados do navegador ou trocar de aparelho, eles se perdem. Para
            evitar isso, toque em &quot;Entrar com Google&quot;: seus grupos
            passam a ficar na sua conta, e você os vê em qualquer aparelho em que
            entrar com ela.
          </Text>
        </Section>

        <Section title="Quem vê o quê">
          <Text>
            <strong>Quem você tirou:</strong> só você. Nem quem organizou o
            grupo consegue ver o resultado dos outros.
          </Text>
          <Text>
            <strong>Nome, participantes e suas dicas de presente:</strong> todos
            os participantes do grupo.
          </Text>
          <Text>
            <strong>Senha do grupo:</strong> só quem já está no grupo, para
            poder convidar outras pessoas.
          </Text>
          <Text>
            <strong>Nome, data e local do grupo:</strong> quem tiver o código do
            convite.
          </Text>
          <Link asChild color="pine.600">
            <NextLink href="/privacidade">
              Leia a política de privacidade completa
            </NextLink>
          </Link>
        </Section>

        <Section title="Dúvidas frequentes">
          <Question q="Alguém entrou com o nome errado ou por engano.">
            Antes do sorteio, quem organizou pode remover a pessoa tocando no X
            ao lado do nome. Ela pode entrar de novo com o nome certo.
          </Question>
          <Question q="Preciso mudar a data, o local ou a senha.">
            Quem organizou pode tocar em &quot;Editar grupo&quot; na página do
            grupo, a qualquer momento. Lá também dá para excluir o grupo.
          </Question>
          <Question q="Quero sair de um grupo.">
            Antes do sorteio, toque em &quot;Sair do grupo&quot; no fim da página
            do grupo. Depois do sorteio não dá mais para sair, porque alguém já
            tirou você.
          </Question>
          <Question q="Errei a senha várias vezes e não consigo entrar.">
            Por segurança, depois de 5 tentativas erradas é preciso esperar 15
            minutos. Confira a senha com quem organizou o grupo.
          </Question>
          <Question q="Alguém ainda não entrou e o sorteio já foi feito.">
            Depois do sorteio o grupo fica fechado. Será preciso criar um grupo
            novo com todos.
          </Question>
          <Question q="Troquei de celular e meus grupos sumiram.">
            Se você tinha entrado com o Google, entre com a mesma conta no
            celular novo e eles voltam. Sem login, os grupos ficam presos ao
            navegador antigo.
          </Question>
          <Question q="Perdi o código ou a senha do grupo.">
            Peça a quem organizou ou a qualquer participante: o código e a senha
            aparecem na página do grupo até o sorteio.
          </Question>
        </Section>

        <Flex mt="10" gap="3" flexDir="column">
          <Button
            variant="outline"
            borderColor="pine.600"
            color="pine.600"
            onClick={() => {
              resetHelp();
              setHelpReset(true);
            }}
          >
            {helpReset ? "Pronto! As dicas vão aparecer de novo." : "Mostrar as dicas de novo"}
          </Button>
          <Link asChild color="pine.600" alignSelf="center">
            <NextLink href="/">Voltar para o início</NextLink>
          </Link>
        </Flex>
      </Flex>
    </Flex>
  );
};

export default Instructions;
