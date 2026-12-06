import { FormEvent, useState } from "react";
import { NextPage } from "next";
import { useRouter } from "next/router";
import { Text, Flex, Input, Button, Grid, Heading, Textarea } from "@chakra-ui/react";
import { ref, set } from "firebase/database";

import { Header } from "../../../components/Header";
import { Card, Field, Page } from "../../../components/ui";
import { database } from "../../../services/firebase";
import { useGroup } from "../../../hooks/useGroup";
import { Member } from "../../../hooks/IGroup";

const SIZES = ["PP", "P", "M", "G", "GG", "XG"];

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

  // Common sizes as buttons; a size typed before (e.g. "G/GG") stays as an
  // extra option so it isn't lost
  const sizeOptions = SIZES.includes(size) || !size ? SIZES : [...SIZES, size];

  return (
    <Flex as="form" w="100%" flexDir="column" gap="5" onSubmit={handleSaveUserInfo}>
      <Flex as="header" flexDir="column" gap="1.5">
        <Heading as="h1" fontFamily="heading" fontWeight="700" fontSize="32px" lineHeight="1.1" color="pine.600">
          Conte sobre você, {me.name}
        </Heading>
        <Text color="fg.muted" fontSize="16px">
          Estas dicas ajudam quem te tirar a acertar o presente. Todos do grupo
          podem vê-las, e tudo é opcional.
        </Text>
      </Flex>

      <Card gap="18px" p="18px">
        <Flex flexDir="column" gap="2.5">
          <Text id="size-label" fontWeight="800" fontSize="17px">
            Tamanho de roupa
          </Text>
          <Grid
            role="group"
            aria-labelledby="size-label"
            templateColumns="repeat(auto-fill, minmax(52px, 1fr))"
            gap="1.5"
          >
            {sizeOptions.map((option) => {
              const selected = option === size;
              return (
                <Button
                  key={option}
                  type="button"
                  size="md"
                  px="0"
                  aria-pressed={selected}
                  variant={selected ? "solid" : "outline"}
                  borderWidth="2px"
                  borderColor={selected ? "pine.600" : "border.input"}
                  bg={selected ? "pine.600" : "bg.input"}
                  color={selected ? "white" : "fg"}
                  onClick={() => setSize(selected ? "" : option)}
                >
                  {option}
                </Button>
              );
            })}
          </Grid>
        </Flex>
        <Field label="Número do calçado" htmlFor="profile-shoe">
          <Input
            id="profile-shoe"
            inputMode="numeric"
            placeholder="Ex.: 37"
            maxLength={20}
            w="140px"
            value={shoeSize}
            onChange={(event) => setShoeSize(event.target.value)}
          />
        </Field>
      </Card>

      <Card gap="18px" p="18px">
        <Field label={<Text as="span" color="pine.600">Eu gosto de…</Text>} htmlFor="profile-like">
          <Textarea
            id="profile-like"
            rows={3}
            placeholder="Ex.: chocolate amargo, plantas, livros de receita"
            maxLength={200}
            value={like}
            onChange={(event) => setLike(event.target.value)}
          />
        </Field>
        <Field label={<Text as="span" color="berry.700">Eu não gosto de…</Text>} htmlFor="profile-dontlike">
          <Textarea
            id="profile-dontlike"
            rows={3}
            placeholder="Ex.: perfume forte, caneca (já tenho muitas!)"
            maxLength={200}
            value={dontLike}
            onChange={(event) => setDontLike(event.target.value)}
          />
        </Field>
      </Card>

      <Button type="submit" h="58px" fontSize="19px" loading={saving}>
        Salvar
      </Button>
    </Flex>
  );
}

const Profile: NextPage = () => {
  const router = useRouter();
  const id = router.query.group_id?.toString().toUpperCase();
  const { me } = useGroup(id);

  return (
    <Flex flexDir="column">
      <Header backHref={`/grupo/${id ?? ""}`} backLabel="Grupo" />
      <Page pt="2">
        {id && me ? (
          <ProfileForm groupId={id} me={me} />
        ) : (
          <Text color="fg.muted" textAlign="center" py="16">
            Carregando...
          </Text>
        )}
      </Page>
    </Flex>
  );
};

export default Profile;
