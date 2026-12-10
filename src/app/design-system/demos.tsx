"use client";

import { useState } from "react";
import { Button } from "@/components/ui/action/button";
import { SegmentedControl, ToggleButton } from "@/components/ui/action/group";
import { Checkbox, Radio, RadioGroup, Switch } from "@/components/ui/form/choice";
import { Field } from "@/components/ui/form/field";
import { Input, SearchInput, Select } from "@/components/ui/form/input";
import { Slider } from "@/components/ui/form/slider";
import { eyeIcon, isolateIcon, transparencyIcon } from "@/components/ui/icon/icons";
import { Tooltip } from "@/components/ui/info/tooltip";
import { Inline, Stack } from "@/components/ui/layout/layout";

/** Exemplos com estado. Nenhum controla o produto. */
export function ToggleDemo() {
  const [visible, setVisible] = useState(true);
  const [isolated, setIsolated] = useState(false);
  return (
    <Inline>
      <ToggleButton icon={eyeIcon} pressed={visible} onClick={() => setVisible(!visible)}>
        Visível
      </ToggleButton>
      <ToggleButton icon={transparencyIcon} pressed="mixed">
        Transparente
      </ToggleButton>
      <ToggleButton icon={isolateIcon} pressed={isolated} onClick={() => setIsolated(!isolated)}>
        Isolar
      </ToggleButton>
    </Inline>
  );
}

export function SegmentedDemo() {
  const [view, setView] = useState<"systems" | "layers" | "regions">("systems");
  return (
    <SegmentedControl
      label="Organizar por"
      name="organize"
      value={view}
      onChange={setView}
      options={[
        { value: "systems", label: "Sistemas" },
        { value: "layers", label: "Camadas" },
        { value: "regions", label: "Regiões" },
      ]}
    />
  );
}

export function LoadingButtonDemo() {
  const [loading, setLoading] = useState(false);
  return (
    <Inline>
      <Button loading={loading} onClick={() => setLoading(true)}>
        {loading ? "Carregando" : "Carregar modelo"}
      </Button>
      {loading ? (
        <Button variant="ghost" onClick={() => setLoading(false)}>
          Cancelar
        </Button>
      ) : null}
    </Inline>
  );
}

export function TooltipDemo() {
  return (
    <Tooltip text="Mostra só esta estrutura">
      {(description) => (
        <Button icon={isolateIcon} {...description}>
          Isolar
        </Button>
      )}
    </Tooltip>
  );
}

export function FormDemo() {
  const [name, setName] = useState("");
  const [opacity, setOpacity] = useState(60);
  const [touched, setTouched] = useState(false);
  return (
    <Stack space={6}>
      <Field
        label="Nome da vista"
        hint="Aparece na lista de vistas salvas."
        required
        error={touched && name.trim() === "" ? "Digite um nome para salvar a vista." : undefined}
      >
        {(control) => (
          <Input {...control} value={name} onChange={(event) => setName(event.target.value)} onBlur={() => setTouched(true)} />
        )}
      </Field>
      <Field label="Estrutura">
        {(control) => (
          <Select {...control} defaultValue="">
            <option value="" disabled>
              Escolha uma estrutura
            </option>
            <option>Encéfalo</option>
            <option>Medula espinal</option>
            <option>Músculo esternocleidomastóideo</option>
          </Select>
        )}
      </Field>
      <SearchInput label="Buscar estrutura" placeholder="Buscar estrutura" />
      <Slider label="Opacidade do corpo" value={opacity} min={0} max={100} step={5} format={(value) => `${value}%`} onValue={setOpacity} />
      <RadioGroup label="Nomes das estruturas">
        <Radio name="names" defaultChecked>
          Em português
        </Radio>
        <Radio name="names">Em português e latim</Radio>
      </RadioGroup>
      <Inline space={6}>
        <Checkbox defaultChecked>Visível</Checkbox>
        <Checkbox>Transparente</Checkbox>
        <Checkbox disabled>Indisponível</Checkbox>
      </Inline>
      <Switch defaultChecked>Mostrar rótulos</Switch>
    </Stack>
  );
}
