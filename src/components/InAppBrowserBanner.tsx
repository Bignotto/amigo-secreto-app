import { useState, useSyncExternalStore } from "react";
import { Button, Flex, Text } from "@chakra-ui/react";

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
    <Flex w="100%" justify="center" bg="gold.100" borderWidth="1px" borderColor="gold.300" color="gold.900">
      <Flex w={["95vw", "25vw"]} py="3" flexDir="column" gap="2">
        <Text fontWeight="bold">Abra no {browser} para não perder seus grupos</Text>
        <Text fontSize="sm" color="fg.muted">
          Você está {where}. O que você fizer aqui fica salvo só dentro dele e
          pode sumir quando você voltar ao site por outro caminho.
        </Text>
        {platform === "ios" ? (
          <Text fontSize="sm" color="fg.muted">
            Toque no menu (⋯ ou o ícone de compartilhar) e escolha &quot;Abrir
            no Safari&quot;, ou copie o link e cole no Safari.
          </Text>
        ) : platform === "android" ? (
          <Text fontSize="sm" color="fg.muted">
            Toque em &quot;Abrir no Chrome&quot;. Se não funcionar, use o menu
            (⋮) e escolha &quot;Abrir no navegador&quot;.
          </Text>
        ) : null}
        <Flex gap="2" wrap="wrap">
          {platform === "android" && (
            <Button
              size="sm"
              colorPalette="pine"
              onClick={() => {
                window.location.href = openInChromeUrl(window.location.href);
              }}
            >
              Abrir no Chrome
            </Button>
          )}
          <Button size="sm" variant="outline" borderColor="border.input" onClick={handleCopy}>
            {copied ? "Link copiado!" : "Copiar link"}
          </Button>
          <Button size="sm" variant="plain" color="fg.muted" onClick={handleDismiss}>
            Continuar aqui
          </Button>
        </Flex>
      </Flex>
    </Flex>
  );
}
