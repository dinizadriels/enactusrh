export function RhWordmark({ withIcon = false }: { withIcon?: boolean }) {
  return (
    <span className="rh-wordmark">
      {withIcon && <img src="/logo-enactus-brasil.svg" alt="" width={34} height={36} />}
      rh enactus<span>.</span>
    </span>
  );
}
