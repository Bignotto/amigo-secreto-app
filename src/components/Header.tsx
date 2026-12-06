import { useRouter } from "next/router";
import { Text, Flex, Button } from "@chakra-ui/react";

export function Header() {
  const router = useRouter();

  return (
    <Flex w={["95vw", "25vw"]} flexDir="row" align="center" mt="3" mb="3">
      <Flex>
        <Button onClick={() => router.back()} variant="plain" color="pine.600" fontWeight="700">
          Voltar
        </Button>
      </Flex>
      <Flex w="100%" justify="center">
        <Text fontFamily="heading" fontWeight="700" fontSize="xl" color="pine.600" whiteSpace="nowrap">
          Amigo Secreto
        </Text>
      </Flex>
      <Flex>
        <Button onClick={() => router.push("/instructions")} variant="plain" color="pine.600" fontWeight="700">
          Ajuda
        </Button>
      </Flex>
    </Flex>
  );
}
