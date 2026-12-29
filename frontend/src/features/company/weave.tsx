export function Weave() {
  return (
    <div aria-hidden className="co-weave">
      {Array.from({ length: 26 }, (_, i) => (
        <i
          key={i}
          style={{
            transform:
              "rotate(" + i * 5 + "deg) scale(" + (1 - i * 0.022) + ")",
          }}
        />
      ))}
    </div>
  );
}
