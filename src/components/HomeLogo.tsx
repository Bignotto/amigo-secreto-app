import { Center, Text } from "@chakra-ui/react";

// Small star-over-tree mark plus the serif wordmark
function TreeMark() {
  return (
    <svg
      width="46"
      height="46"
      viewBox="0 0 48 48"
      fill="none"
      stroke="#1F4D3A"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        d="M24 4l2.6 5.4 5.9.8-4.3 4.1 1 5.9L24 17.4l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"
        stroke="#C99A3B"
        fill="#F3E3BF"
      />
      <path d="M24 22l-9 11h5l-7 9h22l-7-9h5z" />
      <path d="M24 42v3" />
    </svg>
  );
}

export default function HomeLogo() {
  return (
    <Center flexDir="column" gap="2.5" mt="9" mb="2">
      <TreeMark />
      <Text
        as="h1"
        fontFamily="heading"
        fontWeight="700"
        fontSize="44px"
        lineHeight="1"
        letterSpacing="-0.5px"
        color="pine.600"
      >
        Amigo Secreto
      </Text>
    </Center>
  );
}
