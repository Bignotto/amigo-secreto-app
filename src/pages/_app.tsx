import type { AppProps } from "next/app";
import Head from "next/head";
import { ChakraProvider } from "@chakra-ui/react";

import { system } from "../styles/theme";
import { AuthProvider } from "../contexts/AuthContext";
import { InAppBrowserBanner } from "../components/InAppBrowserBanner";

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <ChakraProvider value={system}>
      <AuthProvider>
        <Head>
          <title>Amigo Secreto</title>
        </Head>
        <InAppBrowserBanner />
        <Component {...pageProps} />
      </AuthProvider>
    </ChakraProvider>
  );
}
export default MyApp;
