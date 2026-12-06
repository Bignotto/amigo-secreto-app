import Document, { Html, Head, Main, NextScript } from "next/document";

export default class MyDocument extends Document {
  render() {
    return (
      <Html lang="pt-BR" style={{ colorScheme: "light" }}>
        <Head>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" />
          <link
            href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Nunito:wght@400;600;700;800&display=swap"
            rel="stylesheet"
          />
          <meta name="theme-color" content="#FBF6EE" />
          <meta
            name="description"
            content="Faça o sorteio do seu Amigo Secreto on-line! Não precisa instalar aplicativo, criar uma conta e decorar uma senha. O AmigoSecreto faz o sorteio pra você. Crie um grupo e veja como é fácil!"
          />
          <meta
            property="og:title"
            content="Sorteio de um grupo de Amigo Secreto"
          />
          <meta
            property="og:description"
            content="Faça o sorteio do seu Amigo Secreto on-line! Não precisa instalar aplicativo, criar uma conta e decorar uma senha. O AmigoSecreto faz o sorteio pra você. Crie um grupo e veja como é fácil!"
          />
          <meta
            property="og:url"
            content="https://amigo-secreto-app.vercel.app/"
          />
          <meta property="og:type" content="website" />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
