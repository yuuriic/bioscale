import { createElement, type ComponentProps, type ReactElement } from "react";
import { jsx } from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button, IconButton } from "./action/button";
import buttonStyles from "./action/button.module.css";
import { ButtonGroup, SegmentedControl, ToggleButton } from "./action/group";
import { TextLink } from "./action/link";
import { BioWave } from "./biowave/bio-wave";
import { Brand, BrandSymbol } from "./brand/brand";
import { SMALL_SYMBOL_PATH, SYMBOL_PATH } from "./brand/symbol";
import { classNames } from "./class-names";
import { Checkbox, Radio, RadioGroup, Switch } from "./form/choice";
import { Field, type ControlProps } from "./form/field";
import { Input, SearchInput, Select } from "./form/input";
import { Slider } from "./form/slider";
import { Icon } from "./icon/icon";
import * as icons from "./icon/icons";
import { Badge, Callout, EmptyState, ErrorState, LoadingState, ProgressIndicator, SectionHeader, StatusIndicator } from "./info/info";
import { TONE_ICONS, TONE_LABELS } from "./info/status";
import { Tooltip } from "./info/tooltip";
import { Accordion, Disclosure, Panel, ScrollArea } from "./layout/layout";
import { Tabs } from "./layout/tabs";

// Semântica, nomes e estados do HTML produzido. Teclado, foco e aparência são
// ensaiados em navegadores reais (docs/design/COMPONENTS.md).
const render = (element: ReactElement) => renderToStaticMarkup(element);
const ids = (markup: string) => [...markup.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]!);
const attribute = (markup: string, name: string) => new RegExp(` ${name}="([^"]*)"`).exec(markup)?.[1];

describe("actions", () => {
  it("never submits a form by accident", () => {
    expect(render(createElement(Button, null, "Ok"))).toContain('type="button"');
    expect(render(createElement(Button, { type: "submit" }, "Ok"))).toContain('type="submit"');
    expect(render(createElement(IconButton, { icon: icons.closeIcon, label: "Fechar" }))).toContain('type="button"');
  });

  it("has one class per variant and size", () => {
    for (const variant of ["primary", "secondary", "ghost", "danger"] as const) {
      expect(render(createElement(Button, { variant }, "Ok"))).toContain(buttonStyles[variant]);
    }
    expect(render(createElement(Button, { size: "large" }, "Ok"))).toContain(buttonStyles.large);
  });

  it("stays focusable while loading, and does not repeat the action", () => {
    const onClick = () => {};
    const markup = render(createElement(Button, { loading: true, onClick }, "Salvar"));
    expect(markup).toMatch(/aria-busy="true"/);
    expect(markup).toMatch(/aria-disabled="true"/);
    expect(markup).not.toMatch(/ disabled=/);
    expect(markup).toContain("Salvar");
    const props = (Button({ loading: true, onClick, children: "Salvar" }) as ReactElement<ComponentProps<"button">>).props;
    expect(props.onClick).toBeUndefined();
  });

  it("passes native attributes through", () => {
    expect(render(createElement(Button, { disabled: true, "aria-label": "Isolar ossos" }, "Isolar"))).toMatch(
      /<button type="button"[^>]*disabled=""[^>]*aria-label="Isolar ossos"[^>]*>Isolar<\/button>/,
    );
  });

  it("names a button that has only an icon", () => {
    const markup = render(createElement(IconButton, { icon: icons.closeIcon, label: "Fechar" }));
    expect(attribute(markup, "aria-label")).toBe("Fechar");
    expect(markup).toContain('aria-hidden="true"');
  });

  it("announces both states of a toggle, and the partial one", () => {
    expect(render(createElement(ToggleButton, { pressed: true }, "Ossos"))).toContain('aria-pressed="true"');
    expect(render(createElement(ToggleButton, { pressed: false }, "Ossos"))).toContain('aria-pressed="false"');
    expect(render(createElement(ToggleButton, { pressed: "mixed" }, "Ossos"))).toContain('aria-pressed="mixed"');
  });

  it("names groups of actions", () => {
    expect(render(jsx(ButtonGroup, { label: "Câmera", children: "…" }))).toContain('role="group" aria-label="Câmera"');
  });

  it("builds a segmented control from native radios", () => {
    const markup = render(
      createElement(SegmentedControl<"a" | "b">, {
        label: "Tema",
        name: "tema",
        value: "b",
        options: [
          { value: "a", label: "Claro" },
          { value: "b", label: "Escuro" },
        ],
        onChange: () => {},
      }),
    );
    expect(markup).toMatch(/^<fieldset[^>]*><legend[^>]*>Tema<\/legend>/);
    expect(markup.match(/type="radio" name="tema"/g)).toHaveLength(2);
    expect(markup).toMatch(/checked="" value="b"|value="b"[^>]*checked=""/);
  });

  it("announces a link that opens in another tab, and hides where it came from", () => {
    const external = render(jsx(TextLink, { href: "https://example.org", external: true, children: "Fonte" }));
    expect(external).toContain('target="_blank" rel="noreferrer"');
    expect(external).toContain("(abre em outra aba)");
    expect(render(jsx(TextLink, { href: "/explore/human", children: "Corpo" }))).not.toContain("target=");
  });
});

describe("form controls", () => {
  it("ties the control to its label, hint and error", () => {
    let control: ControlProps | undefined;
    const markup = render(
      jsx(Field, {
        label: "Nome",
        hint: "Como aparece no atlas.",
        error: "Informe um nome.",
        required: true,
        children: (props: ControlProps) => {
          control = props;
          return createElement(Input, props);
        },
      }),
    );
    expect(markup).toContain(`<label for="${control!.id}"`);
    for (const id of control!["aria-describedby"]!.split(" ")) {
      expect(ids(markup)).toContain(id);
    }
    expect(control).toMatchObject({ required: true, "aria-invalid": true });
    expect(markup).toContain("(obrigatório)");
    expect(markup).toContain('aria-label="Erro:"');
  });

  it("declares neither error nor description when there is none", () => {
    const markup = render(jsx(Field, { label: "Nome", children: (props: ControlProps) => createElement(Input, props) }));
    expect(markup).not.toMatch(/aria-invalid|aria-describedby|required/);
  });

  it("uses native controls", () => {
    expect(render(createElement(Checkbox, null, "Rótulos"))).toMatch(/<label[^>]*><input type="checkbox"/);
    expect(render(jsx(Radio, { name: "x", children: "Um" }))).toMatch(/<label[^>]*><input type="radio"/);
    expect(render(jsx(RadioGroup, { label: "Nomes", children: "…" }))).toMatch(/^<fieldset[^>]*><legend/);
    expect(render(createElement(Switch, null, "Linhas"))).toMatch(/<input type="checkbox" role="switch"/);
    expect(render(createElement(SearchInput, { label: "Buscar" }))).toMatch(/<input type="search"[^>]*aria-label="Buscar"/);
    expect(render(jsx(Select, { children: createElement("option", null, "Fêmur") }))).toMatch(/<select[^>]*><option>Fêmur<\/option><\/select>/);
  });

  it("announces the value of a slider with its unit", () => {
    const markup = render(
      createElement(Slider, { label: "Raio", value: 130, min: 60, max: 200, format: (value) => `${value} px`, onValue: () => {} }),
    );
    expect(markup).toContain('aria-valuetext="130 px"');
    expect(markup).toMatch(/<output[^>]*>130 px<\/output>/);
    expect(ids(markup)).toContain(attribute(markup, "for"));
  });
});

describe("information", () => {
  it("never relies on color alone: each tone has its icon and word", () => {
    expect(new Set(Object.values(TONE_ICONS)).size).toBe(4);
    expect(new Set(Object.values(TONE_LABELS)).size).toBe(4);
    for (const tone of ["info", "success", "warning", "danger"] as const) {
      expect(render(jsx(StatusIndicator, { tone, children: "Estado" }))).toMatch(/<svg[\s\S]*<span>Estado<\/span>/);
      expect(render(jsx(Callout, { tone, children: "Texto" }))).toContain(`aria-label="${TONE_LABELS[tone]}"`);
    }
    expect(render(jsx(Badge, { children: "Órgão" }))).toContain("Órgão");
  });

  it("announces errors at once and progress politely", () => {
    expect(render(createElement(ErrorState, { title: "Falhou" }))).toContain('role="alert"');
    expect(render(jsx(LoadingState, { children: "Carregando" }))).toContain('role="status"');
    expect(render(createElement(EmptyState, { title: "Nada selecionado" }))).not.toContain("role=");
  });

  it("says how far it is, or that it does not know", () => {
    const known = render(createElement(ProgressIndicator, { label: "Etapas", value: 3, total: 11 }));
    expect(known).toContain("3 de 11");
    expect(known).toMatch(/<progress[^>]*aria-label="Etapas"[^>]*>/);
    expect(known).toMatch(/value="3"/);
    const unknown = render(createElement(ProgressIndicator, { label: "Etapas", total: 11 }));
    expect(unknown).toContain("em andamento");
    expect(unknown).not.toMatch(/ value=/);
  });

  it("uses the heading level that the page needs", () => {
    for (const level of [2, 3, 4] as const) {
      expect(render(createElement(SectionHeader, { title: "Cores", level }))).toMatch(new RegExp(`<h${level}[^>]*>Cores</h${level}>`));
    }
  });

  it("describes a control with its tooltip, without replacing its name", () => {
    const markup = render(
      jsx(Tooltip, { text: "Volta à vista inicial", children: (description: { "aria-describedby": string }) => createElement("button", description, "Restaurar") }),
    );
    const id = attribute(markup, "aria-describedby");
    expect(markup).toMatch(/>Restaurar<\/button>/);
    expect(markup).toContain(`id="${id}" role="tooltip"`);
  });
});

describe("layout", () => {
  it("discloses with native details", () => {
    expect(render(jsx(Disclosure, { summary: "Fontes", children: "…" }))).toMatch(/^<details[^>]*><summary>Fontes<\/summary>/);
    const items = ["a", "b"].map((id) => ({ id, summary: id, content: id }));
    expect(render(createElement(Accordion, { name: "grupo", items })).match(/<details[^>]*name="grupo"/g)).toHaveLength(2);
  });

  it("names regions, and lets the keyboard scroll the ones that scroll", () => {
    expect(render(jsx(Panel, { label: "Camadas", children: "…" }))).toContain('aria-label="Camadas"');
    expect(render(jsx(ScrollArea, { label: "Lista", maxHeight: "10rem", children: "…" }))).toMatch(/role="region" aria-label="Lista" tabindex="0"/);
  });

  it("ties each tab to its panel, with a single stop of Tab", () => {
    const tabs = ["camadas", "fontes", "sobre"].map((id) => ({ id, label: id, content: id }));
    const markup = render(createElement(Tabs, { label: "Painel", tabs }));
    expect(markup).toContain('role="tablist" aria-label="Painel"');
    expect(markup.match(/role="tab"[^>]*tabindex="0"/g)).toHaveLength(1);
    expect(markup.match(/aria-selected="true"/g)).toHaveLength(1);
    expect(markup.match(/role="tabpanel"[^>]*hidden=""/g)).toHaveLength(2);
    for (const [, id] of markup.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g)) {
      expect(ids(markup)).toContain(id);
    }
  });
});

describe("identity", () => {
  it("writes the name as text and hides the decorative symbol", () => {
    const markup = render(createElement(Brand, null));
    expect(markup).toMatch(/<svg[^>]*aria-hidden="true"[^>]*>[\s\S]*<\/svg>BioScale<\/span>$/);
  });

  it("simplifies the symbol in small sizes", () => {
    expect(render(createElement(BrandSymbol, { size: 24 }))).toContain(SMALL_SYMBOL_PATH);
    expect(render(createElement(BrandSymbol, { size: 32 }))).toContain(SYMBOL_PATH);
  });

  it("draws every icon inside the 24 px grid, without repeating one", () => {
    const paths = Object.values(icons);
    expect(new Set(paths).size).toBe(paths.length);
    for (const [name, path] of Object.entries(icons)) {
      expect(name).toMatch(/Icon$/);
      expect(path, name).toMatch(/^M[\d\sMmLlHhVvAaCcSsQqZz.-]+$/);
      // As coordenadas absolutas cabem na grade.
      for (const [, command, rest] of path.matchAll(/([MLHV])([^A-Za-z]*)/g)) {
        for (const value of rest!.trim().split(/[\s,]+|(?=-)/).map(Number)) {
          expect(value >= 0 && value <= 24, `${name}: ${command}${rest}`).toBe(true);
        }
      }
    }
  });

  it("is decorative unless it is named", () => {
    expect(render(createElement(Icon, { icon: icons.searchIcon }))).toContain('aria-hidden="true"');
    expect(render(createElement(Icon, { icon: icons.searchIcon, label: "Buscar" }))).toMatch(/role="img" aria-label="Buscar"/);
  });

  it("keeps BioWave out of the accessibility tree", () => {
    expect(render(createElement(BioWave, null))).toMatch(/^<div class="[^"]+" aria-hidden="true"><canvas class="[^"]+"><\/canvas><\/div>$/);
  });

  it("joins class names", () => {
    expect(classNames("a", false, undefined, "b")).toBe("a b");
  });
});
