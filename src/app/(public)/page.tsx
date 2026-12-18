import { About } from "@/components/sections/About";
import { Activities } from "@/components/sections/Activities";
import { Community } from "@/components/sections/Community";
import { Hero } from "@/components/sections/Hero";
import { Join } from "@/components/sections/Join";
import { Values } from "@/components/sections/Values";

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Activities />
      <Community />
      <Values />
      <Join />
    </>
  );
}
