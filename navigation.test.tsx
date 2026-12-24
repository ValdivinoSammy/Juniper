// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  within,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { App } from "./src/App";
import { useSound } from "./src/hooks/useSound";
import { startMusic, type Scene } from "./src/hooks/music";
vi.mock("./src/hooks/music", () => ({ startMusic: vi.fn() }));
import { useReducedMotion } from "motion/react";
vi.mock("motion/react", async (original) => ({
  ...(await original<typeof import("motion/react")>()),
  useReducedMotion: vi.fn(() => false),
}));
beforeEach(() => {
  vi.useFakeTimers();
  vi.mocked(useReducedMotion).mockReturnValue(false);
  const gradient = { addColorStop: () => {} };
  const context = new Proxy(
    {
      createLinearGradient: () => gradient,
      createRadialGradient: () => gradient,
      getTransform: () => ({ a: 1, e: 0 }),
    },
    { get: (target, key) => Reflect.get(target, key) ?? (() => {}) },
  );
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
  vi.stubGlobal("Path2D", class {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});
function advance(ms: number) {
  act(() => vi.advanceTimersByTime(ms));
}
it("mantém a mesma faixa durante a viagem e troca só nos banners", () => {
  vi.stubGlobal(
    "AudioContext",
    class extends EventTarget {
      state = "running";
      close() {}
    },
  );
  const fade = vi.fn();
  vi.mocked(startMusic).mockReturnValueOnce(fade);
  const { rerender } = renderHook((scene: Scene) => useSound(scene), {
    initialProps: "home" as Scene,
  });
  expect(startMusic).toHaveBeenCalledWith(expect.anything(), "home");
  rerender("journey");
  expect(fade).not.toHaveBeenCalled();
  expect(startMusic).toHaveBeenCalledTimes(1);
  rerender("banners");
  expect(fade).toHaveBeenCalledTimes(1);
  expect(startMusic).toHaveBeenLastCalledWith(expect.anything(), "banners");
});
it("cancela um toque curto e completa a viagem sem botão de pular", () => {
  render(<App />);
  const enter = screen.getByText("ENTRAR");
  fireEvent.keyDown(enter, { key: "Enter" });
  advance(800);
  fireEvent.keyUp(enter, { key: "Enter" });
  advance(1200);
  expect(screen.getByLabelText("Ativar som")).toBeTruthy();
  fireEvent.keyDown(enter, { key: " " });
  advance(1900);
  expect(screen.queryByLabelText("Ativar som")).toBeNull();
  expect(screen.queryByText(/pular/i)).toBeNull();
  advance(6300);
  expect(screen.queryByText("F/F Lover")).toBeNull();
  advance(700);
  expect(screen.getByText("F/F Lover")).toBeTruthy();
  expect(screen.queryByRole("button", { name: /Voltar/i })).toBeNull();
});
it("respeita a preferência de movimento reduzido", () => {
  vi.mocked(useReducedMotion).mockReturnValue(true);
  render(<App />);
  fireEvent.keyDown(screen.getByText("ENTRAR"), { key: "Enter" });
  advance(1900);
  expect(screen.getByText("F/F Lover")).toBeTruthy();
});

it("troca de banner e preserva os tickets durante a prévia", () => {
  history.replaceState(null, "", "/#banners");
  render(<App />);
  expect(
    within(screen.getByRole("navigation")).getAllByRole("button", {
      pressed: false,
    }),
  ).toHaveLength(3);
  for (const [name, icon] of [
    ["F/F Lover", "severian"],
    ["Banshee", "vivian"],
    ["Emanador da inexistencia", "welt"],
    ["Delulu", "sparxie"],
  ]) {
    const button = screen.getByRole("button", { name });
    expect(button.textContent).toBe("");
    expect(button.querySelector("img")?.src).toContain(icon);
    fireEvent.click(button);
    expect(screen.getByRole("heading").textContent).toBe(name);
  }

  expect(screen.getByLabelText("120 tickets")).toBeTruthy();
  history.replaceState(null, "", "/");
});

import { Collection } from "./src/screens/Banners/Rewards";
import { pools, rares } from "./src/screens/Banners/cards";

it("organiza 22 cartas e revela apenas as obtidas", () => {
  const cards = [
    ...pools.flatMap((p) => [...p.legendary, ...p.epic]),
    ...rares,
  ];
  expect(new Set(cards.map((c) => c.id)).size).toBe(22);
  expect(cards.filter((c) => c.front)).toHaveLength(18);
  const { rerender } = render(<Collection />);
  const dialog = document.querySelector("dialog")!;
  dialog.showModal = () => {
    dialog.open = true;
  };
  fireEvent.click(screen.getByRole("button", { name: "Coleção" }));
  expect(screen.getAllByLabelText("Carta não obtida")).toHaveLength(22);
  expect(dialog.querySelectorAll("img")).toHaveLength(0);
  expect(
    [...dialog.querySelectorAll("section")].map(
      (group) => group.querySelectorAll('[role="img"]').length,
    ),
  ).toEqual([4, 8, 10]);
  rerender(<Collection owned={new Set(["Kafka"])} />);
  expect(screen.getAllByLabelText("Carta não obtida")).toHaveLength(21);
  expect(screen.getByAltText("Kafka").getAttribute("src")).toContain("Kafka");
  expect(screen.getByText("1 / 22")).toBeTruthy();
});
it("mantém o banner selecionado ao fechar a coleção", () => {
  history.replaceState(null, "", "/#banners");
  render(<App />);
  const dialog = document.querySelector("dialog")!;
  dialog.showModal = () => {
    dialog.open = true;
  };
  dialog.close = () => {
    dialog.open = false;
  };
  fireEvent.click(screen.getByRole("button", { name: "Delulu" }));
  fireEvent.click(screen.getByRole("button", { name: "Coleção" }));
  expect(dialog.open).toBe(true);
  fireEvent.click(screen.getByLabelText("Fechar coleção"));
  expect(dialog.open).toBe(false);
  expect(
    screen.getByRole("button", { name: "Delulu" }).getAttribute("aria-pressed"),
  ).toBe("true");
  history.replaceState(null, "", "/");
});
it("reabre cartas e mensagens da coleção sem expor as bloqueadas", () => {
  const owned = new Set(["hiroshi", "Kafka", "01"]);
  render(
    <Collection
      owned={owned}
      messages={{ hiroshi: "Linha 1\nLinha 2", diana: "Texto bloqueado" }}
    />,
  );
  const [album, reader] = document.querySelectorAll("dialog");
  for (const d of [album, reader]) {
    d.showModal = () => {
      d.open = true;
    };
    d.close = () => {
      d.open = false;
      fireEvent(d, new Event("close"));
    };
  }
  fireEvent.click(screen.getByRole("button", { name: "Coleção" }));
  expect(screen.getByText("3 / 22")).toBeTruthy();
  for (const title of ["F/F Lover", "Kafka", "Carta 01", "F/F Lover"]) {
    fireEvent.click(screen.getByLabelText("Abrir " + title));
    expect(reader.open).toBe(true);
    if (title === "F/F Lover")
      expect(reader.querySelector("article")?.textContent).toBe(
        "Linha 1\nLinha 2",
      );
    else expect(within(reader).getByAltText(title)).toBeTruthy();
    expect(screen.queryByText("Texto bloqueado")).toBeNull();
    fireEvent.click(screen.getByLabelText("Fechar carta"));
    expect(reader.open).toBe(false);
    expect(album.open).toBe(true);
  }
});

import { initial, storageKey, readProgress } from "./src/screens/Banners/gacha";
it("salva os pulls, reabre a coleção e mantém o saldo sem tickets suficientes", () => {
  history.replaceState(null, "", "/#banners");
  localStorage.setItem(
    storageKey,
    JSON.stringify({ ...initial, tickets: 10, legendary: 89 }),
  );
  try {
    const view = render(<App />);
    const dialog = screen.getByText("Cartas obtidas").closest("dialog")!;
    dialog.showModal = () => {
      dialog.open = true;
    };
    dialog.close = () => {
      dialog.open = false;
      fireEvent(dialog, new Event("close"));
    };
    fireEvent.click(screen.getByText("Pull ×10"));
    expect(dialog.open).toBe(true);
    const afterDraw = readProgress();
    expect(dialog.querySelectorAll("figure")).toHaveLength(0);
    fireEvent.click(within(dialog).getByRole("button", { name: "Pular" }));
    expect(readProgress()).toEqual(afterDraw);
    expect(dialog.querySelectorAll("figure")).toHaveLength(10);
    expect(readProgress().copies.hiroshi).toBeGreaterThan(0);
    expect(readProgress().tickets).toBe(0);
    fireEvent.click(screen.getByText("Continuar"));
    view.unmount();
    render(<App />);
    fireEvent.click(screen.getByText("Pull ×1"));
    expect(screen.getByRole("status").textContent).toContain("insuficientes");
    const album = document.querySelector("dialog")!;
    album.showModal = () => {
      album.open = true;
    };
    fireEvent.click(screen.getByRole("button", { name: "Coleção" }));
    expect(screen.getByLabelText("Abrir F/F Lover")).toBeTruthy();
  } finally {
    localStorage.removeItem(storageKey);
    history.replaceState(null, "", "/");
  }
});

it("simula compras gratuitas, cancela e limita o bônus a uma vez por pacote", () => {
  history.replaceState(null, "", "/#banners");
  const prior = {
    ...initial,
    tickets: 0,
    legendary: 58,
    epic: 3,
    copies: { Kafka: 2 },
  };
  localStorage.setItem(storageKey, JSON.stringify(prior));
  function openShop() {
    const view = render(<App />);
    const shop = screen.getByText("Loja de tickets").closest("dialog")!;
    shop.showModal = () => {
      shop.open = true;
    };
    shop.close = () => {
      shop.open = false;
      fireEvent(shop, new Event("close"));
    };
    fireEvent.click(screen.getByLabelText("Comprar tickets"));
    expect(shop.open).toBe(true);
    return view;
  }
  try {
    const view = openShop();
    const prices = screen.getAllByText("R$ 700,00", { selector: "s" });
    expect(prices).toHaveLength(6);
    for (const price of prices) {
      expect(price.parentElement?.textContent).toBe("R$ 700,00 Grátis");
    }
    fireEvent.click(screen.getByText("10 tickets"));
    fireEvent.click(screen.getByText("Cancelar"));
    expect(readProgress()).toEqual(prior);
    fireEvent.click(screen.getByText("10 tickets"));
    fireEvent.click(screen.getByText("Confirmar"));
    expect(screen.getByText("+20 tickets")).toBeTruthy();
    expect(readProgress()).toEqual({ ...prior, tickets: 20, claimed: [10] });
    fireEvent.click(screen.getByText("Ir aos banners"));
    expect(screen.getByLabelText("20 tickets")).toBeTruthy();
    view.unmount();
    openShop();
    fireEvent.click(screen.getByText("10 tickets"));
    fireEvent.click(screen.getByText("Confirmar"));
    expect(readProgress().tickets).toBe(30);
    fireEvent.click(screen.getByText("Ver pacotes"));
    fireEvent.click(screen.getByText("90 tickets"));
    fireEvent.click(screen.getByText("Confirmar"));
    expect(readProgress()).toEqual({
      ...prior,
      tickets: 210,
      claimed: [10, 90],
    });
  } finally {
    localStorage.removeItem(storageKey);
    history.replaceState(null, "", "/");
  }
});

it("avança uma carta por toque, exibe o mesmo lote e fecha o pull único sem resumo", () => {
  history.replaceState(null, "", "/#banners");
  localStorage.setItem(storageKey, JSON.stringify(initial));
  try {
    render(<App />);
    const dialog = screen.getByText("Cartas obtidas").closest("dialog")!;
    dialog.showModal = () => {
      dialog.open = true;
    };
    dialog.close = () => {
      dialog.open = false;
      fireEvent(dialog, new Event("close"));
    };
    fireEvent.click(screen.getByText("Pull ×10"));
    const saved = readProgress();
    expect(within(dialog).getByText("Sorteando cartas")).toBeTruthy();
    expect(dialog.querySelector("img")).toBeNull();
    advance(5500);
    const order: string[] = [];
    for (let i = 1; i <= 10; i++) {
      const img = dialog.querySelector("img");
      if (img) fireEvent.load(img);
      order.push(img?.alt ?? "lendária");
      expect(dialog.querySelector("h2")?.textContent).toBe("");
      fireEvent.animationEnd(dialog.querySelector("[data-ready=true]")!);
      expect(dialog.querySelector("h2")?.textContent).toMatch(
        /^(Rara|Épica|Lendária)$/,
      );
      expect(dialog.querySelectorAll("figure")).toHaveLength(0);
      fireEvent.click(
        within(dialog).getByRole("button", {
          name: i === 10 ? "Ver resumo" : "Próxima carta",
        }),
      );
    }
    expect(
      [...dialog.querySelectorAll("figure")].map(
        (f) => f.querySelector("img")?.alt ?? "lendária",
      ),
    ).toEqual(order);
    expect(saved.tickets).toBe(110);
    expect(readProgress()).toEqual(saved);
    fireEvent.click(within(dialog).getByText("Continuar"));
    fireEvent.click(screen.getByText("Pull ×1"));
    expect(within(dialog).getByText("Sorteando cartas")).toBeTruthy();
    advance(5500);
    expect(dialog.querySelector("h2")?.textContent).toBe("");
    const single = dialog.querySelector("img");
    if (single) fireEvent.load(single);
    fireEvent.animationEnd(dialog.querySelector("[data-ready=true]")!);
    expect(dialog.querySelector("h2")?.textContent).toMatch(
      /^(Rara|Épica|Lendária)$/,
    );
    expect(within(dialog).queryByText("Pular")).toBeNull();
    fireEvent.click(within(dialog).getByRole("button", { name: "Continuar" }));
    expect(dialog.open).toBe(false);
    expect(readProgress().tickets).toBe(109);
  } finally {
    localStorage.removeItem(storageKey);
    history.replaceState(null, "", "/");
  }
});

it("restaura os dois pitys e a coleção mesmo ao recarregar durante a animação", () => {
  history.replaceState(null, "", "/#banners");
  localStorage.setItem(
    storageKey,
    JSON.stringify({
      ...initial,
      legendary: 41,
      epic: 5,
      copies: { Kafka: 2, "01": 1 },
    }),
  );
  try {
    const view = render(<App />);
    const dialog = screen.getByText("Cartas obtidas").closest("dialog")!;
    dialog.showModal = () => {
      dialog.open = true;
    };
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    fireEvent.click(screen.getByText("Pull ×1"));
    expect(dialog.open).toBe(true);
    view.unmount();
    render(<App />);
    expect(
      screen.getByLabelText("Progresso da lendária").getAttribute("value"),
    ).toBe("42");
    expect(
      screen
        .getByLabelText("Progresso da épica ou superior")
        .getAttribute("value"),
    ).toBe("6");
    expect(screen.getByLabelText("119 tickets")).toBeTruthy();
    expect(readProgress().copies).toEqual({ Kafka: 2, "01": 1, "06": 1 });
    const album = document.querySelector("dialog")!;
    album.showModal = () => {
      album.open = true;
    };
    fireEvent.click(screen.getByRole("button", { name: "Coleção" }));
    for (const name of ["Kafka", "Carta 01", "Carta 06"]) {
      expect(screen.getByLabelText("Abrir " + name)).toBeTruthy();
    }
  } finally {
    localStorage.removeItem(storageKey);
    history.replaceState(null, "", "/");
  }
});

it.each([0, 5500])(
  "pula o pull individual após %i ms sem gastar outro ticket",
  (delay) => {
    history.replaceState(null, "", "/#banners");
    localStorage.setItem(storageKey, JSON.stringify(initial));
    try {
      render(<App />);
      const dialog = screen.getByText("Cartas obtidas").closest("dialog")!;
      dialog.showModal = () => {
        dialog.open = true;
      };
      fireEvent.click(screen.getByText("Pull ×1"));
      const saved = readProgress();
      if (delay) advance(delay);
      fireEvent.click(within(dialog).getByRole("button", { name: "Pular" }));
      expect(dialog.querySelector("h2")?.textContent).toMatch(
        /^(Rara|Épica|Lendária)$/,
      );
      expect(
        within(dialog).queryByRole("button", { name: "Pular" }),
      ).toBeNull();
      expect(readProgress()).toEqual(saved);
      expect(saved.tickets).toBe(119);
    } finally {
      localStorage.removeItem(storageKey);
      history.replaceState(null, "", "/");
    }
  },
);
