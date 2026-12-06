import { ReactNode } from "react";
import { NextPage } from "next";
import NextLink from "next/link";
import { Flex, Heading, Link, Text } from "@chakra-ui/react";

import { Header } from "../components/Header";
import { Page } from "../components/ui";
import {
  CONTACT_EMAIL,
  PRIVACY_UPDATED_AT,
  RESPONSIBLE_NAME,
  SITE_URL,
} from "../config/site";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Flex as="section" flexDir="column" gap="2" mt="8">
      <Heading as="h2" fontFamily="heading" fontWeight="600" fontSize="21px" color="berry.700">
        {title}
      </Heading>
      {children}
    </Flex>
  );
}

function Item({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Text>
      <strong>{title}</strong> {children}
    </Text>
  );
}

const Privacy: NextPage = () => {
  const email = (
    <Link href={`mailto:${CONTACT_EMAIL}`} color="pine.600">
      {CONTACT_EMAIL}
    </Link>
  );

  return (
    <Flex flexDir="column">
      <Header />
      <Page gap="0" pt="2" fontSize="16px">
        <Heading as="h1" fontFamily="heading" fontWeight="700" fontSize="32px" lineHeight="1.1" color="pine.600">
          Política de privacidade
        </Heading>
        <Text mt="1" fontSize="sm" color="fg.muted">
          Atualizada em {PRIVACY_UPDATED_AT}
        </Text>
        <Text mt="4">
          O Amigo Secreto ({SITE_URL}) é mantido por {RESPONSIBLE_NAME}. Esta
          página explica quais dados o app guarda, para quê e como você pode
          pedir para apagá-los, de acordo com a Lei Geral de Proteção de Dados
          (LGPD).
        </Text>

        <Section title="Quais dados guardamos">
          <Item title="Identificador anônimo.">
            Na primeira visita, o app cria um código aleatório para este
            navegador. É ele que lembra quais são os seus grupos. Não contém
            nenhuma informação sobre você.
          </Item>
          <Item title="Conta Google (opcional).">
            Se você tocar em &quot;Entrar com Google&quot;, recebemos o nome, o
            e-mail e a foto da sua conta Google. Usamos só o e-mail, para mostrar
            em qual conta seus grupos estão salvos.
          </Item>
          <Item title="O que você informa.">
            O nome com que você entra em cada grupo, as dicas de presente
            (tamanho, número do calçado, do que gosta e do que não gosta) e, se
            você organiza um grupo, o nome, a data, o horário, o local, o valor
            e a senha dele.
          </Item>
          <Item title="O resultado do sorteio.">
            Quem cada pessoa tirou.
          </Item>
          <Item title="Dados técnicos.">
            Para impedir que alguém descubra a senha de um grupo por tentativa,
            guardamos por até 15 minutos um código derivado do seu endereço IP
            (não o IP em si). A empresa de hospedagem também registra acessos
            ao site, como qualquer servidor.
          </Item>
          <Text>
            Não usamos cookies de publicidade nem ferramentas de rastreamento.
            O navegador guarda apenas a sua sessão e quais dicas de ajuda você
            já dispensou.
          </Text>
        </Section>

        <Section title="Para que usamos">
          <Text>
            Só para o app funcionar: criar grupos, fazer o sorteio, mostrar a
            cada pessoa quem ela tirou e manter seus grupos salvos. Não vendemos,
            não alugamos e não usamos seus dados para publicidade.
          </Text>
          <Text>
            A base legal é a execução do serviço que você pediu ao usar o app
            e, para as medidas contra abuso, o legítimo interesse em mantê-lo
            seguro (art. 7º, V e IX, da LGPD).
          </Text>
        </Section>

        <Section title="Quem vê seus dados">
          <Item title="Quem você tirou:">
            só você. Nem quem organizou o grupo vê o resultado dos outros.
          </Item>
          <Item title="Seu nome e suas dicas de presente:">
            os participantes do mesmo grupo.
          </Item>
          <Item title="Nome, data e local do grupo:">
            quem tiver o código do convite.
          </Item>
          <Item title="Seu e-mail do Google:">
            ninguém além de você. Ele não aparece para os outros participantes.
          </Item>
        </Section>

        <Section title="Onde os dados ficam">
          <Text>
            Os dados são guardados no Firebase, serviço do Google, e o site é
            hospedado pela Vercel. Os servidores dessas empresas podem ficar
            fora do Brasil, inclusive nos Estados Unidos. Veja as políticas de
            privacidade do{" "}
            <Link href="https://firebase.google.com/support/privacy" color="pine.600">
              Firebase
            </Link>{" "}
            e da{" "}
            <Link href="https://vercel.com/legal/privacy-policy" color="pine.600">
              Vercel
            </Link>
            .
          </Text>
        </Section>

        <Section title="Por quanto tempo">
          <Text>
            Os dados de um grupo ficam guardados até quem organizou excluí-lo ou
            até você pedir a exclusão. Quando um grupo é excluído, os
            participantes, as dicas e o sorteio dele são apagados.
          </Text>
        </Section>

        <Section title="Seus direitos">
          <Text>
            Você pode pedir para ver, corrigir ou apagar seus dados, ou tirar
            dúvidas sobre eles, pelo e-mail {email}. Respondemos em até 15 dias.
          </Text>
          <Text>No próprio app, você também pode:</Text>
          <Text>• sair de um grupo antes do sorteio;</Text>
          <Text>• excluir um grupo que você organiza;</Text>
          <Text>• editar suas dicas de presente a qualquer momento.</Text>
        </Section>

        <Section title="Mudanças nesta política">
          <Text>
            Se esta política mudar, a data no topo da página será atualizada.
          </Text>
        </Section>

        <Link asChild color="pine.600" alignSelf="center" mt="10">
          <NextLink href="/">Voltar para o início</NextLink>
        </Link>
      </Page>
    </Flex>
  );
};

export default Privacy;
