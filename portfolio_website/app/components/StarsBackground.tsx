export default function StarsBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,#d9ecff_0%,#f5f6fa_55%,#fff1e6_100%)] dark:bg-[radial-gradient(ellipse_at_top_right,#1b2735_0%,#0a0c12_62%,#06070b_100%)]">
      <div className="absolute inset-0 hidden bg-[radial-gradient(circle,#afc6df_1px,transparent_1.5px)] bg-[size:43px_43px] opacity-20 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_72%)] dark:block" />
    </div>
  );
}
