import { useState, useSyncExternalStore } from "react";
import { Button, Flex, Grid, Text } from "@chakra-ui/react";

import {
  detectInAppBrowser,
  InAppBrowser,
  openInChromeUrl,
} from "../services/inAppBrowser";

const DISMISS_KEY = "ams_inapp_dismissed";
const noSubscribe = () => () => {};

let cached: { value: InAppBrowser | null } | undefined;
function readInAppBrowser() {
  if (!cached) {
    const standalone =
      (navigator as Navigator & { standalone?: boolean }).standalone === true ||
      window.matchMedia?.("(display-mode: standalone)").matches;
    let dismissed = false;
    try {
      dismissed = sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      // Storage blocked: show the banner
    }
    cached = {
      value: dismissed ? null : detectInAppBrowser(navigator.userAgent, standalone),
    };
  }
  return cached.value;
}

// Warns people who opened the site inside Instagram, Facebook, TikTok... that
// their groups would stay only in that app's browser, and helps them move to
// the real one. Client-only: the server render shows nothing.
export function InAppBrowserBanner() {
  const detected = useSyncExternalStore(noSubscribe, readInAppBrowser, () => null);
  const [hidden, setHidden] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!detected || hidden) return null;

  const { app, platform } = detected;
  const where = app ? `no navegador do ${app}` : "no navegador de outro aplicativo";
  const browser = platform === "ios" ? "Safari" : "Chrome";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      alert(`Não foi possível copiar. Abra o ${browser} e digite o endereço do site.`);
    }
  };

  const handleDismiss = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Storage blocked: it just comes back on the next page load
    }
    setHidden(true);
  };

  return (
    <Flex
      as="aside"
      aria-label="Aviso sobre o navegador"
      w="100%"
      bg="gold.100"
      borderBottomWidth="1px"
      borderColor="gold.300"
      color="gold.900"
    >
      <Flex w="100%" maxW="440px" mx="auto" px="5" pt="5" pb="18px" flexDir="column" gap="2.5">
        <Flex gap="3" align="flex-start">
          <Flex flexShrink={0} mt="0.5" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8A5A12" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3l10 18H2z" />
              <path d="M12 10v5M12 18v.5" />
            </svg>
          </Flex>
          <Flex flexDir="column" gap="1.5" fontSize="15px" lineHeight="1.45">
            <Text as="h2" fontFamily="body" fontWeight="800" fontSize="18px" lineHeight="1.3">
              Abra no {browser} para não perder seus grupos
            </Text>
            <Text>
              Você está {where}. O que fizer aqui fica salvo só dentro dele e
              pode sumir quando você voltar ao site por outro caminho.
            </Text>
            {platform === "ios" ? (
              <Text>
                Toque no menu (⋯ ou o ícone de compartilhar) e escolha
                &quot;Abrir no Safari&quot;, ou copie o link e cole no Safari.
              </Text>
            ) : platform === "android" ? (
              <Text>
                Se o botão não funcionar, use o menu ⋮ e escolha &quot;Abrir no
                navegador&quot;.
              </Text>
            ) : null}
          </Flex>
        </Flex>
        {platform === "android" && (
          <Button
            h="54px"
            mt="1"
            onClick={() => {
              window.location.href = openInChromeUrl(window.location.href);
            }}
          >
            Abrir no Chrome
          </Button>
        )}
        <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="2.5">
          <Button size="md" variant="outline" borderColor="gold.400" color="gold.900" _hover={{ bg: "gold.200" }} onClick={handleCopy}>
            {copied ? "Link copiado!" : "Copiar link"}
          </Button>
          <Button size="md" variant="plain" color="gold.900" textDecoration="underline" onClick={handleDismiss}>
            Continuar aqui
          </Button>
        </Grid>
      </Flex>
    </Flex>
  );
}
