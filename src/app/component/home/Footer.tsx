import Image from "next/image";
import Contact from "../../public/Contact";
import LightBg from "../../assets/background/light-theme-footer2.webp";
import DarkBg from "../../assets/background/dark-theme-footer.webp";

export default function Component() {
  return (
    <div className="relative h-5/6 w-full items-stretch overflow-hidden bg-custom-blue bg-cover pt-80 dark:bg-slate-800">
      <Image
        src={DarkBg}
        alt="Background Footer Dark Theme"
        fill
        sizes="100vw"
        loading="lazy"
        className="hidden h-full w-full object-cover dark:block"
      />
      <Image
        src={LightBg}
        alt="Background Footer Light Theme"
        fill
        sizes="100vw"
        loading="lazy"
        placeholder="blur"
        className="block h-full w-full object-cover dark:hidden"
      />
      <Contact />
    </div>
  );
}
