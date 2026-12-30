import Link from "next/link";
import React from "react";
import styles from "./Botao.module.css";

export type BotaoVariant = "lime" | "blk" | "out" | "icon" | "link";

interface BotaoBaseProps {
  variant?: BotaoVariant;
  compact?: boolean;
  fullWidth?: boolean;
  className?: string;
  children: React.ReactNode;
}

type BotaoAsLink = BotaoBaseProps & {
  href: string;
  external?: boolean;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children">;

type BotaoAsButton = BotaoBaseProps & {
  href?: undefined;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">;

export type BotaoProps = BotaoAsLink | BotaoAsButton;

export function Botao(props: BotaoProps) {
  const {
    variant = "blk",
    compact = false,
    fullWidth = false,
    className,
    children,
    ...rest
  } = props;

  const classes = [
    variant === "link" ? styles.link : styles.bt,
    styles[variant],
    compact ? styles.compact : "",
    fullWidth ? styles.full : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  if ("href" in props && props.href) {
    const { href, external, ...anchorRest } = rest as Omit<
      BotaoAsLink,
      keyof BotaoBaseProps
    >;
    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={classes}
          {...anchorRest}
        >
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes} {...anchorRest}>
        {children}
      </Link>
    );
  }

  const buttonRest = rest as Omit<BotaoAsButton, keyof BotaoBaseProps>;
  return (
    <button type={buttonRest.type ?? "button"} className={classes} {...buttonRest}>
      {children}
    </button>
  );
}
