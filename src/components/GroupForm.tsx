import { FormEvent, useState } from "react";
import { Text, Flex, Input, Button } from "@chakra-ui/react";

export interface GroupFormValues {
  name: string;
  ownerName: string;
  date: string;
  time: string;
  where: string;
  value: string;
  password: string;
}

interface GroupFormProps {
  initial: Partial<GroupFormValues>;
  // Creating asks for the organizer's name; editing doesn't
  askOwnerName: boolean;
  passwordLabel: string;
  submitLabel: string;
  onSubmit: (values: GroupFormValues) => Promise<void>;
}

// Shared by "criar grupo" and "editar grupo". onSubmit should throw an Error
// with a user-facing message on failure.
export function GroupForm({
  initial,
  askOwnerName,
  passwordLabel,
  submitLabel,
  onSubmit,
}: GroupFormProps) {
  const [values, setValues] = useState<GroupFormValues>({
    name: "",
    ownerName: "",
    date: "",
    time: "",
    where: "",
    value: "",
    password: "",
    ...initial,
  });
  const [saving, setSaving] = useState(false);

  const field = (key: keyof GroupFormValues) => ({
    value: values[key],
    onChange: (event: { target: { value: string } }) =>
      setValues((current) => ({ ...current, [key]: event.target.value })),
  });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await onSubmit(values);
    } catch (e) {
      alert((e as Error).message);
      setSaving(false);
    }
  };

  return (
    <Flex width="100%" as="form" flexDir="column" onSubmit={handleSubmit}>
      <Text mt="5" fontFamily="Roboto">
        Nome do grupo
      </Text>
      <Input placeholder="Nome do grupo" maxLength={60} {...field("name")} />
      {askOwnerName && (
        <>
          <Text mt="5" fontFamily="Roboto">
            Como você se chama?
          </Text>
          <Input
            placeholder="Como seus amigos te conhecem?"
            maxLength={40}
            {...field("ownerName")}
          />
        </>
      )}
      <Text mt="5" fontFamily="Roboto">
        Quando vai ser a revelação?
      </Text>
      <Input placeholder="24/12/2026" maxLength={20} {...field("date")} />
      <Text mt="5" fontFamily="Roboto">
        Em qual horário?
      </Text>
      <Input placeholder="20hs" maxLength={20} {...field("time")} />
      <Text mt="5" fontFamily="Roboto">
        Onde vai ser a revelação?
      </Text>
      <Input placeholder="Onde?" maxLength={100} {...field("where")} />
      <Text mt="5" fontFamily="Roboto">
        Qual vai ser o valor médio dos presentes?
      </Text>
      <Input placeholder="Valor?" maxLength={20} {...field("value")} />
      <Text mt="5" fontFamily="Roboto">
        {passwordLabel}
      </Text>
      <Input placeholder="Senha fácil" maxLength={40} {...field("password")} />
      <Button type="submit" bg="blue.600" mt="4" loading={saving}>
        {submitLabel}
      </Button>
    </Flex>
  );
}
