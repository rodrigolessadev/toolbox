import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SystemCommandList } from "./SystemCommandList";

describe("SystemCommandList (#212)", () => {
  const sample = [
    {
      name: "ncpa.cpl",
      path: "ncpa.cpl",
      description: "Conexões de Rede",
      is_elevated_required: false,
    },
    {
      name: "services.msc",
      path: "services.msc",
      description: "Serviços do Windows",
      is_elevated_required: true,
    },
  ];

  it("renderiza lista somente leitura sem cabeçalho nem botões de ação", () => {
    const onSelect = vi.fn();
    render(
      <SystemCommandList
        items={sample}
        activeIndex={1}
        onSelect={onSelect}
      />
    );

    expect(screen.queryByRole("columnheader")).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(2);
    expect(options[0]).toHaveAttribute("aria-selected", "false");
    expect(options[1]).toHaveAttribute("aria-selected", "true");

    expect(screen.getByText("ncpa.cpl")).toBeInTheDocument();
    expect(screen.getByText("Conexões de Rede")).toBeInTheDocument();
    expect(screen.getByText("services.msc")).toBeInTheDocument();
    expect(screen.getByText("Serviços do Windows")).toBeInTheDocument();

    fireEvent.click(options[0]);
    expect(onSelect).toHaveBeenCalledWith("ncpa.cpl");
  });

  it("exibe mensagem amigável quando lista está vazia", () => {
    render(
      <SystemCommandList
        items={[]}
        activeIndex={0}
        onSelect={vi.fn()}
        emptyMessage='Nenhum utilitário encontrado para "xyz".'
      />
    );

    expect(screen.getByText('Nenhum utilitário encontrado para "xyz".')).toBeInTheDocument();
  });
});
