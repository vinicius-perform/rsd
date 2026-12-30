"use client";

import { memo } from "react";
import Link from "next/link";
import { usePlatform } from "@/lib/store/PlatformProvider";
import { RsdHorizontalSvg } from "@/components/brand/RsdWordmarkSvg";
import styles from "./Header.module.css";

export const Header = memo(function Header() {
  const { state } = usePlatform();

  return (
    <header className={styles.top}>
      <Link
        href="/inicio"
        className={styles.mobileBrand}
        aria-label="RSD — Rico Sem Diploma"
      >
        <span className={styles.mobileBrandSlot} data-logo-destino="true">
          <RsdHorizontalSvg className={styles.mobileBrandSvg} />
        </span>
      </Link>

      <Link
        href="/conta"
        className={styles.avatarBtn}
        aria-label={`Minha conta (${state.profile.name})`}
      >
        <span className={styles.avatarCircle} aria-hidden="true">
          {state.profile.avatarUrl ? (
            <img
              src={state.profile.avatarUrl}
              alt=""
              className={styles.avatarImg}
            />
          ) : (
            state.profile.initials
          )}
        </span>
      </Link>
    </header>
  );
});
