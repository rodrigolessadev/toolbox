import { useEffect, useRef } from "react";
import { SystemCommandItem } from "../lib/api";

interface Props {
  items: SystemCommandItem[];
  activeIndex: number;
  onSelect: (name: string) => void;
  emptyMessage?: string;
}

export function SystemCommandList({
  items,
  activeIndex,
  onSelect,
  emptyMessage,
}: Props) {
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = listRef.current?.children[activeIndex] as HTMLElement | undefined;
    el?.scrollIntoView?.({ block: "nearest" });
  }, [activeIndex, items.length]);

  if (items.length === 0) {
    return (
      <div className="command-list command-list--empty">
        <p>{emptyMessage ?? "Nenhum utilitário do sistema encontrado."}</p>
      </div>
    );
  }

  return (
    <ul ref={listRef} className="command-list" role="listbox">
      {items.map((item, idx) => (
        <li
          key={item.name}
          className={`command-item${idx === activeIndex ? " command-item--active" : ""}`}
          onClick={() => onSelect(item.name)}
          role="option"
          aria-selected={idx === activeIndex}
        >
          <div className="command-item__main">
            <span className="command-item__title">{item.name}</span>
            {item.description && (
              <span className="command-item__subtitle">{item.description}</span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
