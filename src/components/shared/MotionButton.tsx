interface Props {
  t: { motionOn: string; motionOff: string };
}

/** Activa o quita las animaciones. Lo atiende el script de `Layout.astro`, y el CSS elige el texto. */
export default function MotionButton({ t }: Props) {
  return (
    <button type="button" class="site-link motion-button" data-motion-set="toggle">
      <span class="to-still">{t.motionOff}</span>
      <span class="to-motion">{t.motionOn}</span>
    </button>
  );
}
