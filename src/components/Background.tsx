import { FloatingEmojis } from "@/components/scrapbook/Doodles";

export function Background() {
  return (
    <>
      {/* Plain, crisp stripes, exactly like the intro cover. On big screens the
          home screen is shown 20% bigger, and the intro cover with it, so the
          stripes are 20% wider there too. */}
      <div
        className="striped-bg fixed inset-0 -z-10 [--stripe-w:48px] [@media(min-width:1200px)_and_(min-height:760px)]:[--stripe-w:57.6px]"
        aria-hidden
        style={{ background: "repeating-linear-gradient(90deg, #b8d4ea 0px, #a8c8e2 calc(var(--stripe-w) / 2), #b8d4ea var(--stripe-w), #f7f2e8 var(--stripe-w), #efe9dc calc(var(--stripe-w) * 1.5), #f7f2e8 calc(var(--stripe-w) * 2))" }}
      />
      <FloatingEmojis />
    </>
  );
}
