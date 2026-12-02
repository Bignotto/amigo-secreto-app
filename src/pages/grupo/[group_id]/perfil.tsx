import { FormEvent, useState } from "react";
import { NextPage } from "next";
import { useRouter } from "next/router";
import { Text, Flex, Input, Button } from "@chakra-ui/react";
import { ref, set } from "firebase/database";

import { Header } from "../../../components/Header";
import { HelpBox } from "../../../components/HelpBox";
import { database } from "../../../services/firebase";
import { useGroup } from "../../../hooks/useGroup";
import { Member } from "../../../hooks/IGroup";

function ProfileForm({ groupId, me }: { groupId: string; me: Member }) {
  const router = useRouter();
  const [shoeSize, setShoeSize] = useState(me.profile?.shoeSize ?? "");
  const [size, setSize] = useState(me.profile?.size ?? "");
  const [like, setLike] = useState(me.profile?.like ?? "");
  const [dontLike, setDontLike] = useState(me.profile?.dontLike ?? "");
  const [saving, setSaving] = useState(false);

  const handleSaveUserInfo = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await set(ref(database, `members/${groupId}/${me.uid}/profile`), {
        shoeSize: shoeSize.trim(),
        size: size.trim(),
        like: like.trim(),
        dontLike: dontLike.trim(),
      });
      router.push(`/grupo/${groupId}`);
    } catch (e) {
      console.error("Error saving profile: ", e);
      alert("Não foi possível salvar. Verifique se os textos não estão longos demais.");
      setSaving(false);
    }
  };

  return (
    <Flex width="100%" as="form" flexDir="column" onSubmit={handleSaveUserInfo}>
      <Text>{me.name}, conte mais sobre você.</Text>
      <HelpBox id="profile" title="Para que serve">
        <Text>
          Estas dicas ajudam quem te tirar a escolher o presente. Todos os
          participantes deste grupo podem vê-las.
        </Text>
        <Text>
          Elas valem só para este grupo. Se você participa de outros, pode
          preencher dicas diferentes em cada um.
        </Text>
      </HelpBox>
      <Text mt="15" fontFamily="Roboto">
        Que número você calça?
      </Text>
      <Input
        placeholder="Número"
        maxLength={20}
        value={shoeSize}
        onChange={(event) => setShoeSize(event.target.value)}
      />
      <Text mt="15" fontFamily="Roboto">
        Que tamanho você usa?
      </Text>
      <Input
        placeholder="P, M, G ou GG"
        maxLength={20}
        value={size}
        onChange={(event) => setSize(event.target.value)}
      />
      <Text fontSize="small" mt="15">
        Fale sobre o que você gosta ou não gosta, assim seu amigo secreto vai
        saber o que seria um bom presente pra você. Pode ser uma cor ou um livro
        que você queira ganhar, um hobby ou do que gosta de fazer.
      </Text>
      <Text mt="15" fontFamily="Roboto">
        Coisas que você gosta
      </Text>
      <Input
        placeholder="Azul, livros de ficção e chocolate"
        maxLength={200}
        value={like}
        onChange={(event) => setLike(event.target.value)}
      />
      <Text mt="15" fontFamily="Roboto">
        Coisas que você não gosta
      </Text>
      <Input
        placeholder="Verde, ganhar roupas e sertanejo"
        maxLength={200}
        value={dontLike}
        onChange={(event) => setDontLike(event.target.value)}
      />
      <Button type="submit" bg="blue.600" mt="2" loading={saving}>
        Salvar informações
      </Button>
    </Flex>
  );
}

const Profile: NextPage = () => {
  const router = useRouter();
  const id = router.query.group_id?.toString().toUpperCase();
  const { me } = useGroup(id);

  return (
    <Flex align="center" justify="center" flexDir="column" mb="56">
      <Header />
      <Flex
        w={["90vw", "25vw"]}
        align="center"
        justify="center"
        flexDir="column"
      >
        {id && me ? (
          <ProfileForm groupId={id} me={me} />
        ) : (
          <Text>Carregando...</Text>
        )}
      </Flex>
    </Flex>
  );
};

export default Profile;
