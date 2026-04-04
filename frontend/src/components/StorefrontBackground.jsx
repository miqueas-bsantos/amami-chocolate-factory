import backgroundVideo from "../../8247108-hd_1920_1080_25fps.mp4";


export default function StorefrontBackground({ children }) {
  return (
    <div className="storefront-shell">
      <video
        aria-hidden="true"
        autoPlay
        className="storefront-shell__video"
        loop
        muted
        playsInline
      >
        <source src={backgroundVideo} type="video/mp4" />
      </video>
      <div aria-hidden="true" className="storefront-shell__veil" />
      <div className="storefront-shell__content">{children}</div>
    </div>
  );
}