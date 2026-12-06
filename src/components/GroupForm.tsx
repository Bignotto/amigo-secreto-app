import { FormEvent, ReactNode, useState } from "react";
import { Button, chakra, Flex, Grid, Input, Text } from "@chakra-ui/react";

import { Field } from "./ui";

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
  passwordHint: string;
  submitLabel: string;
  submitPalette?: "pine" | "berry";
  onSubmit: (values: GroupFormValues) => Promise<void>;
}

// A titled white block of fields ("O grupo", "A revelação", "Senha do grupo")
function Section({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <chakra.fieldset
      m="0"
      borderWidth="1px"
      borderColor="border"
      borderRadius="card"
      bg="bg.card"
      px="18px"
      pt="18px"
      pb="5"
      display="flex"
      flexDirection="column"
      gap="4"
    >
      <chakra.legend
        px="1.5"
        fontWeight="800"
        fontSize="14px"
        color="berry.700"
        textTransform="uppercase"
        letterSpacing="1px"
      >
        {legend}
      </chakra.legend>
      {children}
    </chakra.fieldset>
  );
}

// The form shows "R$" itself, so drop it from values typed with it before
function withoutCurrency(value?: string) {
  return (value ?? "").replace(/^\s*r\$\s*/i, "");
}

// Shared by "criar grupo" and "editar grupo". onSubmit should throw an Error
// with a user-facing message on failure.
export function GroupForm({
  initial,
  askOwnerName,
  passwordLabel,
  passwordHint,
  submitLabel,
  submitPalette = "pine",
  onSubmit,
}: GroupFormProps) {
  const [values, setValues] = useState<GroupFormValues>({
    name: "",
    ownerName: "",
    date: "",
    time: "",
    where: "",
    password: "",
    ...initial,
    value: withoutCurrency(initial.value),
  });
  const [saving, setSaving] = useState(false);

  const field = (key: keyof GroupFormValues) => ({
    id: `group-${key}`,
    value: values[key],
    onChange: (event: { target: { value: string } }) =>
      setValues((current) => ({ ...current, [key]: event.target.value })),
  });

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await onSubmit({ ...values, value: values.value.trim() });
    } catch (e) {
      alert((e as Error).message);
      setSaving(false);
    }
  };

  return (
    <Flex as="form" w="100%" flexDir="column" gap="22px" onSubmit={handleSubmit}>
      <Section legend="O grupo">
        <Field label="Nome do grupo" htmlFor="group-name">
          <Input placeholder="Ex.: Natal da Família Silva" maxLength={60} {...field("name")} />
        </Field>
        {askOwnerName && (
          <Field label="Como você se chama?" htmlFor="group-ownerName" hint="É assim que a família vai te ver no grupo.">
            <Input
              placeholder="Ex.: Mãe, Vô Zé, Carla"
              maxLength={40}
              autoComplete="given-name"
              {...field("ownerName")}
            />
          </Field>
        )}
      </Section>

      <Section legend="A revelação">
        <Grid templateColumns="repeat(2, minmax(0, 1fr))" gap="3">
          <Field label="Dia" htmlFor="group-date">
            <Input placeholder="24/12" maxLength={20} {...field("date")} />
          </Field>
          <Field label="Horário" htmlFor="group-time">
            <Input placeholder="20h" maxLength={20} {...field("time")} />
          </Field>
        </Grid>
        <Field label="Onde?" htmlFor="group-where">
          <Input placeholder="Ex.: Casa da Vó" maxLength={100} {...field("where")} />
        </Field>
        <Field label="Valor do presente" htmlFor="group-value">
          <Flex
            h="14"
            align="center"
            gap="2"
            pl="4"
            borderWidth="2px"
            borderColor="border.input"
            borderRadius="control"
            bg="bg.input"
            _focusWithin={{ borderColor: "pine.500" }}
          >
            <Text fontWeight="800" fontSize="17px" color="fg.muted" aria-hidden="true">
              R$
            </Text>
            <Input
              placeholder="100"
              inputMode="numeric"
              maxLength={20}
              border="0"
              h="100%"
              pl="0"
              bg="transparent"
              _focusVisible={{ outline: "none" }}
              aria-describedby="group-value-currency"
              {...field("value")}
            />
            <chakra.span id="group-value-currency" srOnly>
              em reais
            </chakra.span>
          </Flex>
        </Field>
      </Section>

      <Section legend="Senha do grupo">
        <Field label={passwordLabel} htmlFor="group-password" hint={passwordHint}>
          <Input
            placeholder="Ex.: panetone"
            maxLength={40}
            autoCapitalize="none"
            autoComplete="off"
            {...field("password")}
          />
        </Field>
      </Section>

      <Button type="submit" colorPalette={submitPalette} h="58px" fontSize="19px" loading={saving}>
        {submitLabel}
      </Button>
    </Flex>
  );
}
